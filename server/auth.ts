import { randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";
import type { Express } from "express";
import { getAuth } from "@clerk/express";
import { type User } from "@shared/schema";
import { storage } from "./storage";
import { sendToUser } from "./sse";
import { sendPushToUser } from "./push";

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

const scryptAsync = promisify(scrypt);
const resetAttempts = new Map<string, { count: number; lastAttempt: number }>();
const RESET_MAX_ATTEMPTS = 5;
const RESET_WINDOW_MS = 15 * 60 * 1000;

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string): Promise<boolean> {
  const [hashed, salt] = stored.split(".");
  if (!hashed || !salt) return false;

  const expected = Buffer.from(hashed, "hex");
  if (expected.length !== 64) return false;
  const actual = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(expected, actual);
}

function safeUser(user: User) {
  const { password: _password, clerkUserId: _clerkUserId, ...publicUser } = user;
  return publicUser;
}

function recordAttempt(key: string): boolean {
  const now = Date.now();
  const current = resetAttempts.get(key);
  if (current && now - current.lastAttempt < RESET_WINDOW_MS && current.count >= RESET_MAX_ATTEMPTS) {
    return false;
  }

  if (!current || now - current.lastAttempt >= RESET_WINDOW_MS) {
    resetAttempts.set(key, { count: 1, lastAttempt: now });
  } else {
    current.count += 1;
    current.lastAttempt = now;
  }
  return true;
}

export function setupAuth(app: Express) {
  app.set("trust proxy", 1);

  app.use("/api", async (req, _res, next) => {
    if ((req as any).user) return next();

    try {
      const { userId } = getAuth(req);
      if (!userId) return next();

      const user = await storage.getUserByClerkId(userId);
      if (user) {
        (req as any).user = user;
      }
      next();
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/auth/me", (req, res) => {
    const user = (req as any).user as User | undefined;
    if (user) return res.json(safeUser(user));

    const { userId } = getAuth(req);
    if (userId) return res.json(null);
    return res.status(401).json({ message: "Not authenticated" });
  });

  app.post("/api/auth/link-existing", async (req, res, next) => {
    try {
      const { userId: clerkUserId } = getAuth(req);
      if (!clerkUserId) {
        return res.status(401).json({ message: "Sign in to Clerk before linking an account." });
      }

      const { username, password } = req.body ?? {};
      if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
        return res.status(400).json({ message: "Username and password are required." });
      }

      const ip = req.ip || "unknown";
      if (!recordAttempt(`link:${ip}`)) {
        return res.status(429).json({ message: "Too many attempts. Please try again later." });
      }

      const alreadyLinked = await storage.getUserByClerkId(clerkUserId);
      if (alreadyLinked) return res.json(safeUser(alreadyLinked));

      const legacyUser = await storage.getUserByUsername(username.trim());
      const validCredentials = legacyUser && !legacyUser.clerkUserId
        ? await comparePasswords(password, legacyUser.password)
        : false;
      if (!legacyUser || !validCredentials) {
        return res.status(401).json({ message: "We couldn't verify that account. Check the username and password, then try again." });
      }

      const linkedUser = await storage.linkUserToClerk(
        legacyUser.id,
        clerkUserId,
        await hashPassword(randomBytes(48).toString("base64url")),
      );
      if (!linkedUser) {
        const existingLink = await storage.getUserByClerkId(clerkUserId);
        if (existingLink) return res.json(safeUser(existingLink));
        return res.status(409).json({ message: "That account has already been linked. Sign in with the Clerk account connected to it." });
      }

      return res.json(safeUser(linkedUser));
    } catch (error: any) {
      if (error?.code === "23505") {
        return res.status(409).json({ message: "That account has already been linked to another Clerk account." });
      }
      next(error);
    }
  });

  app.post("/api/auth/create-profile", async (req, res, next) => {
    try {
      const { userId: clerkUserId } = getAuth(req);
      if (!clerkUserId) {
        return res.status(401).json({ message: "Sign in to Clerk before creating a profile." });
      }

      const existingProfile = await storage.getUserByClerkId(clerkUserId);
      if (existingProfile) return res.json(safeUser(existingProfile));

      const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
      const role = req.body?.role;
      if (!username || username.length < 3 || username.length > 32) {
        return res.status(400).json({ message: "Choose a username between 3 and 32 characters." });
      }
      if (role !== "dom" && role !== "sub") {
        return res.status(400).json({ message: "Choose a profile role to continue." });
      }

      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(409).json({ message: "That username is already in use." });
      }

      const randomLocalPassword = randomBytes(48).toString("base64url");
      const createdUser = await storage.createUserWithClerkId({
        username,
        password: await hashPassword(randomLocalPassword),
        email: null,
        role,
        originalRole: role,
        profileType: role === "dom" ? "Master" : "Sub",
      }, clerkUserId);

      return res.status(201).json(safeUser(createdUser));
    } catch (error: any) {
      if (error?.code === "23505") {
        return res.status(409).json({ message: "That username is already in use." });
      }
      next(error);
    }
  });

  app.post("/api/auth/forgot-password", async (req, res, next) => {
    try {
      const { username } = req.body ?? {};
      if (!username) {
        return res.status(400).json({ message: "Username is required" });
      }

      const user = await storage.getUserByUsername(username);
      if (user && !user.clerkUserId) {
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

        const { pool: dbPool } = await import("./db");
        await dbPool.query(
          "INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)",
          [user.id, code, expiresAt]
        );

        if (user.partnerId) {
          const notifText = `Password reset code for ${username}: ${code} (expires in 15 min)`;
          await storage.createNotification({ userId: user.partnerId, text: notifText, type: "alert" });
          sendToUser(user.partnerId, "notification", { text: notifText, type: "alert" });
          sendPushToUser(user.partnerId, "BondedAscent Alert", notifText, "alert").catch(() => {});
        }
      }

      res.json({ message: "If an unlinked account exists with that username, a reset code has been sent to your partner." });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/auth/reset-password", async (req, res, next) => {
    try {
      const { token, code, newPassword } = req.body ?? {};
      const resetCode = code || token;
      if (!resetCode || !newPassword) {
        return res.status(400).json({ message: "Reset code and new password are required" });
      }
      if (typeof newPassword !== "string" || newPassword.length < 4) {
        return res.status(400).json({ message: "Password must be at least 4 characters" });
      }

      if (!recordAttempt(req.ip || "unknown")) {
        return res.status(429).json({ message: "Too many reset attempts. Please try again later." });
      }

      const { pool: dbPool } = await import("./db");
      const result = await dbPool.query(
        "SELECT * FROM password_reset_tokens WHERE token = $1 AND used = false AND expires_at > NOW()",
        [resetCode]
      );
      if (result.rows.length === 0) {
        return res.status(400).json({ message: "Invalid or expired reset code" });
      }

      const resetToken = result.rows[0];
      const user = await storage.getUser(resetToken.user_id);
      if (!user || user.clerkUserId) {
        return res.status(400).json({ message: "This account no longer uses a legacy password." });
      }

      const hashedPassword = await hashPassword(newPassword);
      await storage.updateUserPassword(resetToken.user_id, hashedPassword);
      await dbPool.query(
        "UPDATE password_reset_tokens SET used = true WHERE id = $1",
        [resetToken.id]
      );

      res.json({ message: "Password has been reset successfully. Use it once to link your existing profile after signing in to Clerk." });
    } catch (error) {
      next(error);
    }
  });
}
