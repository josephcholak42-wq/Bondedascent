import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, describe, it } from "node:test";
import type { z } from "zod";
import * as schema from "@shared/schema";
import { db, pool } from "./db";
import { DatabaseStorage, storage } from "./storage";

class TestRollbackError extends Error {
  constructor() {
    super("ROLLBACK_TEST_TRANSACTION");
  }
}

async function withRolledBackStorage(
  fn: (txStorage: DatabaseStorage) => Promise<void>,
): Promise<void> {
  try {
    await db.transaction(async (tx) => {
      const txStorage = new DatabaseStorage(tx);
      await fn(txStorage);
      throw new TestRollbackError();
    });
  } catch (err) {
    if (err instanceof TestRollbackError) {
      return;
    }
    throw err;
  }
}

function uniqueTag(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

async function createTestUser(
  txStorage: DatabaseStorage,
  role: "dom" | "sub",
  prefix = "user",
) {
  const username = uniqueTag(`test_${prefix}`);
  return txStorage.createUser({
    username,
    password: "hashed-test-password",
    email: `${username}@example.test`,
    role,
    originalRole: role,
    profileType: "standard",
  });
}

after(async () => {
  await pool.end();
});

describe("drizzle-zod insert schemas", () => {
  const uid = "11111111-1111-4111-8111-111111111111";
  const pid = "22222222-2222-4222-8222-222222222222";
  const refId = "33333333-3333-4333-8333-333333333333";
  const futureDate = new Date(Date.now() + 60 * 60 * 1000);

  interface SchemaFixture {
    schema: z.ZodTypeAny;
    valid: Record<string, unknown>;
    invalid: Record<string, unknown>;
    omittedKey?: string;
  }

  const schemaFixtures: Record<string, SchemaFixture> = {
    insertUserSchema: {
      schema: schema.insertUserSchema,
      valid: { username: "alice", password: "secret", email: "a@b.test", role: "sub", originalRole: "sub", profileType: "standard" },
      invalid: { username: 123 },
      omittedKey: "id",
    },
    insertPairPracticeFocusSchema: {
      schema: schema.insertPairPracticeFocusSchema,
      valid: { userOneId: uid, userTwoId: pid, focus: "command", updatedByUserId: uid },
      invalid: { userOneId: uid, userTwoId: pid },
      omittedKey: "updatedAt",
    },
    insertTaskSchema: {
      schema: schema.insertTaskSchema,
      valid: { userId: uid, text: "Complete daily check", assignedBy: pid, createdAsRole: "dom" },
      invalid: { userId: uid },
      omittedKey: "done",
    },
    insertCheckInSchema: {
      schema: schema.insertCheckInSchema,
      valid: { userId: uid, mood: 8, obedience: 9, notes: "Feeling focused", createdAsRole: "sub" },
      invalid: { userId: uid, mood: "high", obedience: 9 },
      omittedKey: "status",
    },
    insertJournalSchema: {
      schema: schema.insertJournalSchema,
      valid: { userId: uid, content: "Daily reflection", isShared: true, unlockCost: 25, createdAsRole: "sub" },
      invalid: { userId: uid, isShared: "yes" },
      omittedKey: "unlockedBy",
    },
    insertRewardSchema: {
      schema: schema.insertRewardSchema,
      valid: { userId: uid, assignedBy: pid, name: "Movie night", unlockLevel: 2, isVoucher: false, createdAsRole: "dom" },
      invalid: { userId: uid, unlockLevel: "two" },
      omittedKey: "unlocked",
    },
    insertPunishmentSchema: {
      schema: schema.insertPunishmentSchema,
      valid: { userId: uid, assignedBy: pid, name: "Early bedtime", status: "active", createdAsRole: "dom" },
      invalid: { userId: uid },
      omittedKey: "id",
    },
    insertNotificationSchema: {
      schema: schema.insertNotificationSchema,
      valid: { userId: uid, text: "New task assigned", type: "info", createdAsRole: "dom" },
      invalid: { userId: uid },
      omittedKey: "read",
    },
    insertRitualSchema: {
      schema: schema.insertRitualSchema,
      valid: { userId: uid, assignedBy: pid, title: "Morning greeting", frequency: "daily", createdAsRole: "dom" },
      invalid: { userId: uid },
      omittedKey: "active",
    },
    insertLimitSchema: {
      schema: schema.insertLimitSchema,
      valid: { userId: uid, name: "No surprises", category: "general", level: "hard", createdAsRole: "sub" },
      invalid: { userId: uid },
      omittedKey: "id",
    },
    insertSecretSchema: {
      schema: schema.insertSecretSchema,
      valid: { userId: uid, forUserId: pid, title: "Hidden note", content: "Secret text", tier: "rare", createdAsRole: "sub" },
      invalid: { userId: uid, title: "Missing content" },
      omittedKey: "revealed",
    },
    insertWagerSchema: {
      schema: schema.insertWagerSchema,
      valid: { userId: uid, partnerId: pid, title: "Weekend bet", stakes: "Dinner", createdAsRole: "dom" },
      invalid: { userId: uid },
      omittedKey: "status",
    },
    insertRatingSchema: {
      schema: schema.insertRatingSchema,
      valid: { userId: uid, ratedUserId: pid, overall: 5, communication: 5, obedience: 4, effort: 5, createdAsRole: "dom" },
      invalid: { userId: uid, ratedUserId: pid, overall: "five" },
      omittedKey: "id",
    },
    insertCountdownEventSchema: {
      schema: schema.insertCountdownEventSchema,
      valid: { userId: uid, title: "Anniversary", targetDate: futureDate, category: "special", createdAsRole: "dom" },
      invalid: { userId: uid, title: "Bad date", targetDate: "not-a-date" },
      omittedKey: "id",
    },
    insertStandingOrderSchema: {
      schema: schema.insertStandingOrderSchema,
      valid: { userId: uid, assignedBy: pid, title: "Hydrate hourly", priority: "high", createdAsRole: "dom" },
      invalid: { userId: uid },
      omittedKey: "active",
    },
    insertPermissionRequestSchema: {
      schema: schema.insertPermissionRequestSchema,
      valid: { userId: uid, title: "Stay up late", description: "Finish reading", createdAsRole: "sub" },
      invalid: { userId: uid },
      omittedKey: "status",
    },
    insertDevotionSchema: {
      schema: schema.insertDevotionSchema,
      valid: { userId: uid, type: "affirmation", content: "Grateful today", createdAsRole: "sub" },
      invalid: { userId: uid },
      omittedKey: "completed",
    },
    insertConflictSchema: {
      schema: schema.insertConflictSchema,
      valid: { userId: uid, partnerId: pid, title: "Schedule clash", description: "Need to align", createdAsRole: "sub" },
      invalid: { userId: uid },
      omittedKey: "status",
    },
    insertDesiredChangeSchema: {
      schema: schema.insertDesiredChangeSchema,
      valid: { userId: uid, targetUserId: pid, title: "More check-ins", category: "behavior", createdAsRole: "dom" },
      invalid: { userId: uid },
      omittedKey: "status",
    },
    insertAchievementSchema: {
      schema: schema.insertAchievementSchema,
      valid: { userId: uid, name: "First Week", tier: "gold", createdAsRole: "sub" },
      invalid: { userId: uid },
      omittedKey: "id",
    },
    insertPlaySessionSchema: {
      schema: schema.insertPlaySessionSchema,
      valid: { userId: uid, partnerId: pid, title: "Evening session", intensity: 4, activities: ["warmup", "cooldown"], status: "planned", scheduledFor: futureDate, isLive: false, createdAsRole: "dom" },
      invalid: { userId: uid, intensity: "high", activities: "not-an-array" },
      omittedKey: "completedAt",
    },
    insertAccusationSchema: {
      schema: schema.insertAccusationSchema,
      valid: { fromUserId: pid, toUserId: uid, accusation: "Missed morning greeting", createdAsRole: "dom" },
      invalid: { fromUserId: pid },
      omittedKey: "status",
    },
    insertDemandTimerSchema: {
      schema: schema.insertDemandTimerSchema,
      valid: { fromUserId: pid, toUserId: uid, message: "Report in", durationSeconds: 120, expiresAt: futureDate, createdAsRole: "dom" },
      invalid: { fromUserId: pid, toUserId: uid, message: "Bad duration", durationSeconds: "fast", expiresAt: futureDate },
      omittedKey: "responded",
    },
    insertQuickCommandSchema: {
      schema: schema.insertQuickCommandSchema,
      valid: { fromUserId: pid, toUserId: uid, message: "Check messages", createdAsRole: "dom" },
      invalid: { fromUserId: pid },
      omittedKey: "acknowledged",
    },
    insertPushSubscriptionSchema: {
      schema: schema.insertPushSubscriptionSchema,
      valid: { userId: uid, endpoint: "https://push.example.test/sub/1", p256dh: "key-p256dh", auth: "key-auth" },
      invalid: { userId: uid, endpoint: "https://push.example.test/sub/1" },
      omittedKey: "id",
    },
    insertIntensitySessionSchema: {
      schema: schema.insertIntensitySessionSchema,
      valid: { userId: uid, partnerId: pid, currentTier: 2, status: "active", createdAsRole: "dom" },
      invalid: { userId: uid, partnerId: pid, currentTier: "two" },
      omittedKey: "maxTierReached",
    },
    insertObedienceTrialSchema: {
      schema: schema.insertObedienceTrialSchema,
      valid: { userId: uid, partnerId: pid, title: "Focus Trial", timeLimitSeconds: 300, totalSteps: 3, createdAsRole: "dom" },
      invalid: { userId: uid, partnerId: pid },
      omittedKey: "score",
    },
    insertTrialStepSchema: {
      schema: schema.insertTrialStepSchema,
      valid: { trialId: refId, stepOrder: 1, instruction: "Step one" },
      invalid: { trialId: refId, stepOrder: "first", instruction: "Step one" },
      omittedKey: "completedAt",
    },
    insertSensationCardSchema: {
      schema: schema.insertSensationCardSchema,
      valid: { userId: uid, label: "Warmth", intensity: 3, cardType: "normal", createdAsRole: "dom" },
      invalid: { userId: uid, intensity: "medium" },
      omittedKey: "active",
    },
    insertSensationSpinSchema: {
      schema: schema.insertSensationSpinSchema,
      valid: { userId: uid, cardId: refId, result: "Warmth", cardType: "normal" },
      invalid: { userId: uid, cardId: refId },
      omittedKey: "completed",
    },
    insertSealedOrderSchema: {
      schema: schema.insertSealedOrderSchema,
      valid: { userId: pid, targetUserId: uid, title: "Sealed task", content: "Open at noon", unlockAt: futureDate, createdAsRole: "dom" },
      invalid: { userId: pid, targetUserId: uid, title: "Missing unlockAt", content: "Open" },
      omittedKey: "revealed",
    },
    insertEnduranceChallengeSchema: {
      schema: schema.insertEnduranceChallengeSchema,
      valid: { userId: pid, targetUserId: uid, title: "24h Focus", durationHours: 24, endsAt: futureDate, createdAsRole: "dom" },
      invalid: { userId: pid, targetUserId: uid, title: "Bad hours", durationHours: "24", endsAt: futureDate },
      omittedKey: "completedCheckins",
    },
    insertEnduranceCheckinSchema: {
      schema: schema.insertEnduranceCheckinSchema,
      valid: { challengeId: refId, userId: uid, gateNumber: 1, status: "completed" },
      invalid: { challengeId: refId, userId: uid, gateNumber: "one" },
      omittedKey: "xpAwarded",
    },
    insertMediaSchema: {
      schema: schema.insertMediaSchema,
      valid: { userId: uid, filename: "img.png", originalName: "img.png", mimeType: "image/png", size: 1024, url: "/uploads/img.png", isLocked: false },
      invalid: { userId: uid, filename: "img.png", size: "1kb" },
      omittedKey: "id",
    },
    insertStickerSchema: {
      schema: schema.insertStickerSchema,
      valid: { senderId: pid, recipientId: uid, stickerType: "star", message: "Well done", createdAsRole: "dom" },
      invalid: { senderId: pid },
      omittedKey: "id",
    },
    insertFeatureSettingSchema: {
      schema: schema.insertFeatureSettingSchema,
      valid: { pairOwnerId: pid, featureKey: "whispers", enabled: true },
      invalid: { pairOwnerId: pid, featureKey: "whispers", enabled: "true" },
      omittedKey: "updatedAt",
    },
    insertBodyMapZoneSchema: {
      schema: schema.insertBodyMapZoneSchema,
      valid: { userId: uid, partnerId: pid, zoneName: "shoulders", status: "desire", intensity: 70, createdAsRole: "sub" },
      invalid: { userId: uid, zoneName: "shoulders", intensity: "high" },
      omittedKey: "updatedAt",
    },
    insertContractSchema: {
      schema: schema.insertContractSchema,
      valid: { creatorId: pid, partnerId: uid, title: "Weekly Agreement", terms: "Check in daily" },
      invalid: { creatorId: pid },
      omittedKey: "signedByCreator",
    },
    insertConfessionSchema: {
      schema: schema.insertConfessionSchema,
      valid: { userId: uid, partnerId: pid, content: "Forgot to log water" },
      invalid: { userId: uid },
      omittedKey: "status",
    },
    insertTrainingProgramSchema: {
      schema: schema.insertTrainingProgramSchema,
      valid: { creatorId: pid, title: "7-Day Focus", durationDays: 7, category: "habits" },
      invalid: { creatorId: pid, title: "Bad duration", durationDays: "seven" },
      omittedKey: "status",
    },
    insertTrainingDaySchema: {
      schema: schema.insertTrainingDaySchema,
      valid: { programId: refId, dayNumber: 1, title: "Day 1", ritualIds: [refId], taskIds: [refId] },
      invalid: { programId: refId, dayNumber: "one", title: "Day 1" },
      omittedKey: "id",
    },
    insertTrainingEnrollmentSchema: {
      schema: schema.insertTrainingEnrollmentSchema,
      valid: { programId: refId, userId: uid },
      invalid: { programId: refId },
      omittedKey: "currentDay",
    },
    insertSceneScriptSchema: {
      schema: schema.insertSceneScriptSchema,
      valid: { creatorId: pid, title: "Evening Script", intensityLevel: 4, seriousnessLevel: 5 },
      invalid: { creatorId: pid, title: "Bad intensity", intensityLevel: "four" },
      omittedKey: "status",
    },
    insertScriptStepSchema: {
      schema: schema.insertScriptStepSchema,
      valid: { scriptId: refId, stepOrder: 1, instruction: "Begin", durationSeconds: 60, intensity: 3 },
      invalid: { scriptId: refId, stepOrder: "first", instruction: "Begin" },
      omittedKey: "id",
    },
    insertInterrogationSessionSchema: {
      schema: schema.insertInterrogationSessionSchema,
      valid: { inquisitorId: pid, subjectId: uid, title: "Weekly Review", totalQuestions: 3 },
      invalid: { inquisitorId: pid, subjectId: uid },
      omittedKey: "score",
    },
    insertInterrogationQuestionSchema: {
      schema: schema.insertInterrogationQuestionSchema,
      valid: { sessionId: refId, questionOrder: 1, question: "Did you complete all rituals?", expectedAnswer: "Yes" },
      invalid: { sessionId: refId, questionOrder: "one", question: "Test" },
      omittedKey: "correct",
    },
    insertAftercareItemSchema: {
      schema: schema.insertAftercareItemSchema,
      valid: { sessionId: refId, userId: uid, type: "hydration", label: "Drink water" },
      invalid: { sessionId: refId, userId: uid },
      omittedKey: "completed",
    },
    insertStreakSchema: {
      schema: schema.insertStreakSchema,
      valid: { userId: uid, streakType: "check_ins" },
      invalid: { userId: uid },
      omittedKey: "currentCount",
    },
    insertSimulationSchema: {
      schema: schema.insertSimulationSchema,
      valid: { userId: pid, partnerId: uid, level: 2, mode: "dom-sub", generatedItems: { tasks: ["t1"] } },
      invalid: { userId: pid, partnerId: uid, level: "two" },
      omittedKey: "active",
    },
    insertWhisperSchema: {
      schema: schema.insertWhisperSchema,
      valid: { senderId: pid, receiverId: uid, content: "Good job today", type: "whisper", expiresAt: futureDate },
      invalid: { senderId: pid, receiverId: uid },
      omittedKey: "readAt",
    },
    insertAltarOfferingSchema: {
      schema: schema.insertAltarOfferingSchema,
      valid: { userId: uid, cycleDay: 1, lastClaimedDate: "2026-12-20", currentCycleStart: "2026-12-20" },
      invalid: { userId: uid, cycleDay: "one" },
      omittedKey: "totalRelics",
    },
    insertNotificationPreferencesSchema: {
      schema: schema.insertNotificationPreferencesSchema,
      valid: { userId: uid, streakWarnings: true, silenceAlerts: false, ritualBells: true },
      invalid: { userId: uid, streakWarnings: "yes" },
      omittedKey: "id",
    },
    insertRitualCompletionSchema: {
      schema: schema.insertRitualCompletionSchema,
      valid: { ritualId: refId, userId: uid, withinGracePeriod: true, date: "2026-12-20" },
      invalid: { ritualId: refId, userId: uid },
      omittedKey: "completedAt",
    },
    insertTribunalSchema: {
      schema: schema.insertTribunalSchema,
      valid: { pairDomId: pid, pairSubId: uid, weekStartDate: "2026-12-14", weekEndDate: "2026-12-20", stats: { compliance: 95 } },
      invalid: { pairDomId: pid, pairSubId: uid },
      omittedKey: "verdict",
    },
    insertAdminStickerSchema: {
      schema: schema.insertAdminStickerSchema,
      valid: { name: "Gold Star", emoji: "⭐", category: "praise", rarity: "rare" },
      invalid: { name: "Missing emoji" },
      omittedKey: "id",
    },
    insertTrinketSchema: {
      schema: schema.insertTrinketSchema,
      valid: { name: "Silver Key", imageEmoji: "🔑", rarity: "epic" },
      invalid: { name: "Missing emoji" },
      omittedKey: "id",
    },
    insertUserTrinketSchema: {
      schema: schema.insertUserTrinketSchema,
      valid: { userId: uid, trinketId: refId, equipped: false },
      invalid: { userId: uid, trinketId: refId, equipped: "false" },
      omittedKey: "earnedAt",
    },
    insertApiKeySchema: {
      schema: schema.insertApiKeySchema,
      valid: { userId: uid, name: "CLI Key", keyHash: "sha256hash", keyPrefix: "obd_1234", scopes: ["tasks:read", "tasks:write"], revoked: false },
      invalid: { userId: uid, name: "Bad scopes", keyHash: "h", keyPrefix: "p", scopes: "tasks:read" },
      omittedKey: "lastUsedAt",
    },
  };

  it("covers every insert*Schema exported from shared/schema.ts", () => {
    const exportedInsertSchemas = Object.keys(schema)
      .filter((key) => /^insert[A-Z].*Schema$/.test(key))
      .sort();
    const testedSchemas = Object.keys(schemaFixtures).sort();

    assert.deepEqual(
      testedSchemas,
      exportedInsertSchemas,
      "All exported insert*Schema definitions must be covered by regression fixtures",
    );
  });

  it("accepts valid payloads, rejects invalid payloads, and omits server-managed fields", () => {
    for (const [name, fixture] of Object.entries(schemaFixtures)) {
      const validResult = fixture.schema.safeParse(fixture.valid);
      assert.equal(
        validResult.success,
        true,
        `${name} should accept a valid payload, got: ${!validResult.success ? validResult.error.message : ""}`,
      );

      const invalidResult = fixture.schema.safeParse(fixture.invalid);
      assert.equal(
        invalidResult.success,
        false,
        `${name} should reject an invalid payload`,
      );

      if (fixture.omittedKey) {
        const withOmitted = fixture.schema.safeParse({
          ...fixture.valid,
          [fixture.omittedKey]: "injected-value",
        });
        assert.equal(withOmitted.success, true, `${name} should parse while stripping unknown/omitted key ${fixture.omittedKey}`);
        if (withOmitted.success) {
          assert.equal(
            Object.prototype.hasOwnProperty.call(withOmitted.data as object, fixture.omittedKey),
            false,
            `${name} should strip omitted/unpicked key ${fixture.omittedKey}`,
          );
        }
      }
    }
  });

  it("accepts only a supported practice focus or null", () => {
    assert.equal(schema.pairPracticeFocusUpdateSchema.safeParse({ focus: "rituals" }).success, true);
    assert.equal(schema.pairPracticeFocusUpdateSchema.safeParse({ focus: null }).success, true);
    assert.equal(schema.pairPracticeFocusUpdateSchema.safeParse({ focus: "unknown" }).success, false);
  });
});

describe("DatabaseStorage transaction rollback isolation", () => {
  it("rolls back all writes after a passing test block", async () => {
    let createdUsername = "";
    let createdUserId = "";

    await withRolledBackStorage(async (txStorage) => {
      const user = await createTestUser(txStorage, "sub", "rollback");
      createdUsername = user.username;
      createdUserId = user.id;

      const inside = await txStorage.getUserByUsername(createdUsername);
      assert.ok(inside);
      assert.equal(inside.id, createdUserId);
    });

    const outsideByName = await storage.getUserByUsername(createdUsername);
    const outsideById = await storage.getUser(createdUserId);
    assert.equal(outsideByName, undefined);
    assert.equal(outsideById, undefined);
  });

  it("rolls back writes when a test block throws an error", async () => {
    let createdUsername = "";

    await assert.rejects(
      withRolledBackStorage(async (txStorage) => {
        const user = await createTestUser(txStorage, "dom", "rollback_err");
        createdUsername = user.username;
        throw new Error("Simulated assertion failure");
      }),
      /Simulated assertion failure/,
    );

    const outside = await storage.getUserByUsername(createdUsername);
    assert.equal(outside, undefined);
  });
});

describe("DatabaseStorage core CRUD queries", () => {
  it("manages users, profile updates, pair codes, and partner linking", async () => {
    await withRolledBackStorage(async (txStorage) => {
      const dom = await createTestUser(txStorage, "dom", "dom");
      const sub = await createTestUser(txStorage, "sub", "sub");

      assert.equal((await txStorage.getUser(dom.id))?.username, dom.username);
      assert.equal((await txStorage.getUserByUsername(sub.username))?.id, sub.id);

      const updatedXp = await txStorage.updateUserXp(sub.id, 150);
      assert.equal(updatedXp?.xp, 150);
      assert.equal((await txStorage.updateUserLevel(sub.id, 3))?.level, 3);
      assert.equal((await txStorage.updateUserRole(sub.id, "switch"))?.role, "switch");
      assert.equal((await txStorage.updateUserRole(sub.id, "sub"))?.role, "sub");
      assert.equal((await txStorage.updateUserLockdown(sub.id, true))?.lockedDown, true);
      assert.equal((await txStorage.updateUserEnforcementLevel(sub.id, 4))?.enforcementLevel, 4);
      assert.equal((await txStorage.updateUserStickerBalance(sub.id, 12))?.stickerBalance, 12);
      assert.equal((await txStorage.completeTutorial(sub.id))?.tutorialCompleted, true);

      const codeValue = uniqueTag("PAIR").toUpperCase();
      const pairCode = await txStorage.createPairCode(dom.id, codeValue, new Date(Date.now() + 3600_000));
      assert.equal(pairCode.code, codeValue);
      assert.equal((await txStorage.getPairCodeByCode(codeValue))?.id, pairCode.id);

      const used = await txStorage.usePairCode(pairCode.id, sub.id);
      assert.equal(used?.used, true);
      assert.equal(used?.usedBy, sub.id);
      assert.equal(await txStorage.getPairCodeByCode(codeValue), undefined);

      await txStorage.linkPartners(dom.id, sub.id);
      assert.equal((await txStorage.getPartner(dom.id))?.id, sub.id);
      assert.equal((await txStorage.getPartner(sub.id))?.id, dom.id);

      const outsider = await createTestUser(txStorage, "sub", "outsider");
      const sharedFocus = await txStorage.setPairPracticeFocus(dom.id, sub.id, "rituals", dom.id);
      assert.equal(sharedFocus.focus, "rituals");
      assert.equal((await txStorage.getPairPracticeFocus(sub.id, dom.id))?.focus, "rituals");
      assert.equal(await txStorage.getPairPracticeFocus(dom.id, outsider.id), undefined);

      await txStorage.setPairPracticeFocus(sub.id, dom.id, "play", sub.id);
      assert.equal((await txStorage.getPairPracticeFocus(dom.id, sub.id))?.focus, "play");
      await txStorage.clearPairPracticeFocus(dom.id, sub.id);
      assert.equal(await txStorage.getPairPracticeFocus(sub.id, dom.id), undefined);

      await txStorage.unlinkPartner(dom.id);
      assert.equal(await txStorage.getPartner(dom.id), undefined);
      assert.equal(await txStorage.getPartner(sub.id), undefined);
    });
  });

  it("handles tasks, check-ins, dares, rewards, punishments, journal, notifications, and activity log", async () => {
    await withRolledBackStorage(async (txStorage) => {
      const dom = await createTestUser(txStorage, "dom", "core_dom");
      const sub = await createTestUser(txStorage, "sub", "core_sub");

      // Tasks
      const task1 = await txStorage.createTask({ userId: sub.id, assignedBy: dom.id, text: "Task one", createdAsRole: "dom" });
      const task2 = await txStorage.createTask({ userId: sub.id, assignedBy: dom.id, text: "Task two", createdAsRole: "dom" });
      assert.equal((await txStorage.getTasks(sub.id)).length, 2);

      const toggled = await txStorage.toggleTask(task1.id, "Completed cleanly");
      assert.equal(toggled?.done, true);
      assert.equal(toggled?.completionNotes, "Completed cleanly");

      const updatedTask = await txStorage.updateTask(task1.id, { text: "Task one updated" });
      assert.equal(updatedTask?.text, "Task one updated");

      await txStorage.deleteTask(task2.id);
      assert.equal((await txStorage.getTasks(sub.id)).length, 1);

      await txStorage.deleteAllTasksForUser(sub.id);
      assert.equal((await txStorage.getTasks(sub.id)).length, 0);

      // Check-ins
      const checkIn = await txStorage.createCheckIn({ userId: sub.id, mood: 8, obedience: 9, notes: "Good day", createdAsRole: "sub" });
      assert.equal((await txStorage.getCheckIns(sub.id)).length, 1);
      assert.equal((await txStorage.getPendingCheckIns(sub.id)).length, 1);
      const reviewed = await txStorage.reviewCheckIn(checkIn.id, "approved", 25);
      assert.equal(reviewed?.status, "approved");
      assert.equal(reviewed?.xpAwarded, 25);
      assert.equal((await txStorage.getPendingCheckIns(sub.id)).length, 0);

      // Dares
      const dare = await txStorage.createDare(sub.id, "Do 10 pushups", "dom");
      assert.equal((await txStorage.getDares(sub.id)).length, 1);
      const completedDare = await txStorage.completeDare(dare.id, "Done");
      assert.equal(completedDare?.completed, true);
      assert.equal(completedDare?.completionNotes, "Done");

      // Rewards (chest & arsenal)
      const reward = await txStorage.createReward({
        userId: sub.id,
        assignedBy: dom.id,
        name: "Coffee treat",
        unlockLevel: 1,
        isVoucher: false,
        createdAsRole: "dom",
      });
      assert.equal((await txStorage.getRewards(sub.id)).length, 1);
      assert.equal((await txStorage.toggleReward(reward.id))?.unlocked, true);
      await txStorage.claimReward(reward.id);
      assert.equal((await txStorage.getRewardChest(sub.id)).length, 1);
      await txStorage.redeemReward(reward.id);
      assert.equal((await txStorage.getRewardChest(sub.id)).length, 0);

      const arsenalReward = await txStorage.createReward({
        userId: sub.id,
        assignedBy: dom.id,
        name: "Stockpiled voucher",
        unlockLevel: 1,
        isVoucher: true,
        createdAsRole: "dom",
      });
      await txStorage.stockpileReward(arsenalReward.id);
      assert.equal((await txStorage.getRewardArsenal(dom.id)).length, 1);
      await txStorage.deployReward(arsenalReward.id);
      assert.equal((await txStorage.getRewardArsenal(dom.id)).length, 0);
      await txStorage.deleteReward(reward.id);
      await txStorage.deleteReward(arsenalReward.id);
      assert.equal((await txStorage.getRewards(sub.id)).length, 0);

      // Punishments
      const punishment = await txStorage.createPunishment({
        userId: sub.id,
        assignedBy: dom.id,
        name: "No snacks",
        status: "active",
        createdAsRole: "dom",
      });
      assert.equal((await txStorage.getPunishments(sub.id)).length, 1);
      await txStorage.stockpilePunishment(punishment.id);
      assert.equal((await txStorage.getPunishmentChest(dom.id)).length, 1);
      await txStorage.deployPunishment(punishment.id);
      assert.equal((await txStorage.getPunishmentChest(dom.id)).length, 0);
      const completedPunishment = await txStorage.updatePunishmentStatus(punishment.id, "completed", "Served");
      assert.equal(completedPunishment?.status, "completed");
      await txStorage.deletePunishment(punishment.id);
      assert.equal((await txStorage.getPunishments(sub.id)).length, 0);

      // Journal, Notifications, Activity Log
      const journal = await txStorage.createJournalEntry({ userId: sub.id, content: "Private entry", isShared: false, unlockCost: 30, createdAsRole: "sub" });
      assert.equal((await txStorage.getJournalEntries(sub.id, "sub")).length, 1);
      assert.equal((await txStorage.unlockJournalEntry(journal.id, dom.id))?.unlockedBy, dom.id);

      const notif = await txStorage.createNotification({ userId: sub.id, text: "Ping", type: "info", createdAsRole: "dom" });
      assert.equal((await txStorage.getNotifications(sub.id, "dom")).length, 1);
      assert.equal((await txStorage.markNotificationRead(notif.id))?.read, true);
      await txStorage.dismissNotification(notif.id);
      assert.equal((await txStorage.getNotifications(sub.id)).length, 0);

      await txStorage.logActivity(sub.id, "task_completed", "Finished daily check", "sub");
      assert.equal((await txStorage.getActivityLog(sub.id, "sub")).length, 1);
    });
  });

  it("handles rituals, upserts, whispers, simulations, tribunals, play sessions, and API keys", async () => {
    await withRolledBackStorage(async (txStorage) => {
      const dom = await createTestUser(txStorage, "dom", "adv_dom");
      const sub = await createTestUser(txStorage, "sub", "adv_sub");

      // Rituals & completions
      const ritual = await txStorage.createRitual({ userId: sub.id, assignedBy: dom.id, title: "Evening check-in", frequency: "daily", createdAsRole: "dom" });
      assert.equal((await txStorage.getRitualById(ritual.id))?.title, "Evening check-in");
      const missed = await txStorage.incrementRitualMiss(ritual.id);
      assert.equal(missed?.missedCount, 1);
      assert.equal(missed?.consecutiveMisses, 1);
      const today = new Date().toISOString().split("T")[0];
      await txStorage.recordRitualCompletion({ ritualId: ritual.id, userId: sub.id, withinGracePeriod: true, date: today });
      assert.equal((await txStorage.getRitualById(ritual.id))?.consecutiveMisses, 0);
      assert.equal((await txStorage.getRitualCompletions(sub.id, 7)).length, 1);
      await txStorage.deleteRitual(ritual.id);

      // Upserts: presence, featureSettings, bodyMapZones, notificationPreferences, streaks, altar
      await txStorage.updatePresence(sub.id);
      assert.ok(await txStorage.getPresence(sub.id));

      const fs1 = await txStorage.upsertFeatureSetting(dom.id, "whispers", true);
      assert.equal(fs1.enabled, true);
      const fs2 = await txStorage.upsertFeatureSetting(dom.id, "whispers", false);
      assert.equal(fs2.enabled, false);
      assert.equal((await txStorage.getFeatureSettings(dom.id)).length, 1);

      await txStorage.upsertBodyMapZone(sub.id, dom.id, "neck", "desire", 80, "sub");
      assert.equal((await txStorage.getBodyMapZones(sub.id)).length, 1);
      await txStorage.upsertBodyMapZone(sub.id, dom.id, "neck", "neutral", 0, "sub");
      assert.equal((await txStorage.getBodyMapZones(sub.id)).length, 0);

      await txStorage.upsertNotificationPreferences(sub.id, { streakWarnings: false });
      assert.equal((await txStorage.getNotificationPreferences(sub.id))?.streakWarnings, false);
      await txStorage.upsertNotificationPreferences(sub.id, { streakWarnings: true });
      assert.equal((await txStorage.getNotificationPreferences(sub.id))?.streakWarnings, true);

      const streak = await txStorage.upsertStreak(sub.id, "check_ins", today);
      assert.equal(streak.currentCount, 1);
      assert.equal((await txStorage.getStreaks(sub.id)).length, 1);

      const altar = await txStorage.claimAltarOffering(sub.id);
      assert.equal(altar.cycleDay, 1);
      assert.equal((await txStorage.getAltarState(sub.id))?.id, altar.id);

      // Whispers
      const whisper = await txStorage.createWhisper({
        senderId: dom.id,
        receiverId: sub.id,
        content: "Keep it up",
        type: "whisper",
        expiresAt: new Date(Date.now() + 3600_000),
      });
      assert.equal(await txStorage.getUnreadWhisperCount(sub.id), 1);
      assert.equal((await txStorage.getWhispers(dom.id, sub.id)).length, 1);
      await txStorage.markWhisperRead(whisper.id);
      assert.equal(await txStorage.getUnreadWhisperCount(sub.id), 0);
      const etched = await txStorage.etchWhisper(whisper.id);
      assert.equal(etched?.etched, true);
      assert.equal(etched?.expiresAt, null);

      // Play sessions (text[] array column)
      const session = await txStorage.createPlaySession({
        userId: dom.id,
        partnerId: sub.id,
        title: "Structured session",
        intensity: 3,
        activities: ["check-in", "ritual", "aftercare"],
        status: "planned",
        createdAsRole: "dom",
      });
      assert.deepEqual(session.activities, ["check-in", "ritual", "aftercare"]);
      assert.equal((await txStorage.getPlaySessionById(session.id))?.id, session.id);

      // Simulations (jsonb + deactivateSimulationItems)
      const sim = await txStorage.createSimulation({
        userId: dom.id,
        partnerId: sub.id,
        level: 2,
        mode: "dom-sub",
        generatedItems: { tasks: 1 },
      });
      assert.equal((await txStorage.getActiveSimulation(sub.id))?.id, sim.id);
      const updatedSim = await txStorage.updateSimulationGeneratedItems(sim.id, { tasks: 2, rituals: 1 });
      assert.deepEqual(updatedSim?.generatedItems, { tasks: 2, rituals: 1 });
      await txStorage.deactivateSimulationItems(sim.id);
      const deactivated = await txStorage.deactivateSimulation(sim.id);
      assert.equal(deactivated?.active, false);
      assert.equal(await txStorage.getActiveSimulation(sub.id), undefined);

      // Tribunals (jsonb)
      const tribunal = await txStorage.createTribunal({
        pairDomId: dom.id,
        pairSubId: sub.id,
        weekStartDate: "2026-12-14",
        weekEndDate: "2026-12-20",
        stats: { tasksCompleted: 10 },
      });
      assert.equal((await txStorage.getCurrentTribunal(sub.id))?.id, tribunal.id);
      assert.equal((await txStorage.updateTribunalPlea(tribunal.id, "Did my best"))?.plea, "Did my best");
      const verdict = await txStorage.updateTribunalVerdict(tribunal.id, "Commended", "A", "Extra reward");
      assert.equal(verdict?.grade, "A");

      // API Keys (text[] scopes)
      const prefix = uniqueTag("obd_");
      const apiKey = await txStorage.createApiKey({
        userId: dom.id,
        name: "Automation Key",
        keyHash: "hash-value",
        keyPrefix: prefix,
        scopes: ["tasks:read", "tasks:write"],
        revoked: false,
      });
      assert.equal((await txStorage.getApiKeysByUser(dom.id)).length, 1);
      assert.equal((await txStorage.getApiKeyByPrefix(prefix))?.id, apiKey.id);
      await txStorage.touchApiKeyLastUsed(apiKey.id);
      const revoked = await txStorage.revokeApiKey(apiKey.id, dom.id);
      assert.equal(revoked?.revoked, true);
      assert.equal(await txStorage.getApiKeyByPrefix(prefix), undefined);
    });
  });
});

describe("DatabaseStorage pair queries", () => {
  it("scopes pair queries to linked userIds and filters by role", async () => {
    await withRolledBackStorage(async (txStorage) => {
      const dom = await createTestUser(txStorage, "dom", "pair_dom");
      const sub = await createTestUser(txStorage, "sub", "pair_sub");
      const outsider = await createTestUser(txStorage, "sub", "outsider");
      await txStorage.linkPartners(dom.id, sub.id);

      const pairIds = [dom.id, sub.id];
      const future = new Date(Date.now() + 86400_000);

      // Tasks
      await txStorage.createTask({ userId: dom.id, text: "Dom task", createdAsRole: "dom" });
      await txStorage.createTask({ userId: sub.id, text: "Sub task", createdAsRole: "sub" });
      await txStorage.createTask({ userId: outsider.id, text: "Outsider task", createdAsRole: "sub" });
      assert.equal((await txStorage.getTasksForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getTasksForPair(pairIds, "dom")).length, 1);
      assert.equal((await txStorage.getTasksForPair(pairIds, "sub")).length, 1);

      // Check-ins
      await txStorage.createCheckIn({ userId: dom.id, mood: 7, obedience: 8, createdAsRole: "dom" });
      await txStorage.createCheckIn({ userId: sub.id, mood: 9, obedience: 9, createdAsRole: "sub" });
      await txStorage.createCheckIn({ userId: outsider.id, mood: 5, obedience: 5, createdAsRole: "sub" });
      assert.equal((await txStorage.getCheckInsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getCheckInsForPair(pairIds, "sub")).length, 1);

      // Dares
      await txStorage.createDare(dom.id, "Dom dare", "dom");
      await txStorage.createDare(sub.id, "Sub dare", "sub");
      await txStorage.createDare(outsider.id, "Outsider dare", "sub");
      assert.equal((await txStorage.getDaresForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getDaresForPair(pairIds, "dom")).length, 1);

      // Rewards & Punishments
      await txStorage.createReward({ userId: dom.id, name: "Dom reward", createdAsRole: "dom" });
      await txStorage.createReward({ userId: sub.id, name: "Sub reward", createdAsRole: "sub" });
      await txStorage.createReward({ userId: outsider.id, name: "Outsider reward", createdAsRole: "sub" });
      assert.equal((await txStorage.getRewardsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getRewardsForPair(pairIds, "dom")).length, 1);

      await txStorage.createPunishment({ userId: dom.id, name: "Dom punishment", createdAsRole: "dom" });
      await txStorage.createPunishment({ userId: sub.id, name: "Sub punishment", createdAsRole: "sub" });
      await txStorage.createPunishment({ userId: outsider.id, name: "Outsider punishment", createdAsRole: "sub" });
      assert.equal((await txStorage.getPunishmentsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getPunishmentsForPair(pairIds, "sub")).length, 1);

      // Journal, Rituals, Limits, Secrets, Wagers, Ratings
      await txStorage.createJournalEntry({ userId: dom.id, content: "Dom journal", createdAsRole: "dom" });
      await txStorage.createJournalEntry({ userId: sub.id, content: "Sub journal", createdAsRole: "sub" });
      await txStorage.createJournalEntry({ userId: outsider.id, content: "Outsider journal", createdAsRole: "sub" });
      assert.equal((await txStorage.getJournalEntriesForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getJournalEntriesForPair(pairIds, "dom")).length, 1);

      await txStorage.createRitual({ userId: dom.id, title: "Dom ritual", createdAsRole: "dom" });
      await txStorage.createRitual({ userId: sub.id, title: "Sub ritual", createdAsRole: "sub" });
      await txStorage.createRitual({ userId: outsider.id, title: "Outsider ritual", createdAsRole: "sub" });
      assert.equal((await txStorage.getRitualsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getRitualsForPair(pairIds, "sub")).length, 1);

      await txStorage.createLimit({ userId: dom.id, name: "Dom limit", createdAsRole: "dom" });
      await txStorage.createLimit({ userId: sub.id, name: "Sub limit", createdAsRole: "sub" });
      await txStorage.createLimit({ userId: outsider.id, name: "Outsider limit", createdAsRole: "sub" });
      assert.equal((await txStorage.getLimitsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getLimitsForPair(pairIds, "dom")).length, 1);

      await txStorage.createSecret({ userId: dom.id, forUserId: sub.id, title: "S1", content: "C1", createdAsRole: "dom" });
      await txStorage.createSecret({ userId: sub.id, forUserId: dom.id, title: "S2", content: "C2", createdAsRole: "sub" });
      await txStorage.createSecret({ userId: outsider.id, title: "S3", content: "C3", createdAsRole: "sub" });
      assert.equal((await txStorage.getSecretsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getSecretsForPair(pairIds, "sub")).length, 1);

      await txStorage.createWager({ userId: dom.id, partnerId: sub.id, title: "W1", createdAsRole: "dom" });
      await txStorage.createWager({ userId: sub.id, partnerId: dom.id, title: "W2", createdAsRole: "sub" });
      await txStorage.createWager({ userId: outsider.id, title: "W3", createdAsRole: "sub" });
      assert.equal((await txStorage.getWagersForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getWagersForPair(pairIds, "dom")).length, 1);

      await txStorage.createRating({ userId: dom.id, ratedUserId: sub.id, overall: 5, createdAsRole: "dom" });
      await txStorage.createRating({ userId: sub.id, ratedUserId: dom.id, overall: 5, createdAsRole: "sub" });
      await txStorage.createRating({ userId: outsider.id, ratedUserId: outsider.id, overall: 3, createdAsRole: "sub" });
      assert.equal((await txStorage.getRatingsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getRatingsForPair(pairIds, "sub")).length, 1);

      // Countdowns, Standing Orders, Permission Requests, Devotions, Conflicts, Desired Changes
      await txStorage.createCountdownEvent({ userId: dom.id, title: "E1", targetDate: future, createdAsRole: "dom" });
      await txStorage.createCountdownEvent({ userId: sub.id, title: "E2", targetDate: future, createdAsRole: "sub" });
      await txStorage.createCountdownEvent({ userId: outsider.id, title: "E3", targetDate: future, createdAsRole: "sub" });
      assert.equal((await txStorage.getCountdownEventsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getCountdownEventsForPair(pairIds, "dom")).length, 1);

      await txStorage.createStandingOrder({ userId: dom.id, title: "SO1", createdAsRole: "dom" });
      await txStorage.createStandingOrder({ userId: sub.id, title: "SO2", createdAsRole: "sub" });
      await txStorage.createStandingOrder({ userId: outsider.id, title: "SO3", createdAsRole: "sub" });
      assert.equal((await txStorage.getStandingOrdersForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getStandingOrdersForPair(pairIds, "sub")).length, 1);

      await txStorage.createPermissionRequest({ userId: dom.id, title: "PR1", createdAsRole: "dom" });
      await txStorage.createPermissionRequest({ userId: sub.id, title: "PR2", createdAsRole: "sub" });
      await txStorage.createPermissionRequest({ userId: outsider.id, title: "PR3", createdAsRole: "sub" });
      assert.equal((await txStorage.getPermissionRequestsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getPermissionRequestsForPair(pairIds, "dom")).length, 1);

      await txStorage.createDevotion({ userId: dom.id, content: "D1", createdAsRole: "dom" });
      await txStorage.createDevotion({ userId: sub.id, content: "D2", createdAsRole: "sub" });
      await txStorage.createDevotion({ userId: outsider.id, content: "D3", createdAsRole: "sub" });
      assert.equal((await txStorage.getDevotionsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getDevotionsForPair(pairIds, "sub")).length, 1);

      await txStorage.createConflict({ userId: dom.id, partnerId: sub.id, title: "C1", createdAsRole: "dom" });
      await txStorage.createConflict({ userId: sub.id, partnerId: dom.id, title: "C2", createdAsRole: "sub" });
      await txStorage.createConflict({ userId: outsider.id, title: "C3", createdAsRole: "sub" });
      assert.equal((await txStorage.getConflictsForPair(pairIds)).length, 2);

      await txStorage.createDesiredChange({ userId: dom.id, title: "DC1", createdAsRole: "dom" });
      await txStorage.createDesiredChange({ userId: sub.id, title: "DC2", createdAsRole: "sub" });
      await txStorage.createDesiredChange({ userId: outsider.id, title: "DC3", createdAsRole: "sub" });
      assert.equal((await txStorage.getDesiredChangesForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getDesiredChangesForPair(pairIds, "dom")).length, 1);

      // Play Sessions, Intensity Sessions, Obedience Trials, Sensation Cards & Spins
      await txStorage.createPlaySession({ userId: dom.id, partnerId: sub.id, title: "PS1", createdAsRole: "dom" });
      await txStorage.createPlaySession({ userId: sub.id, partnerId: dom.id, title: "PS2", createdAsRole: "sub" });
      await txStorage.createPlaySession({ userId: outsider.id, title: "PS3", createdAsRole: "sub" });
      assert.equal((await txStorage.getPlaySessionsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getPlaySessionsForPair(pairIds, "dom")).length, 1);

      await txStorage.createIntensitySession({ userId: dom.id, partnerId: sub.id, currentTier: 1, createdAsRole: "dom" });
      await txStorage.createIntensitySession({ userId: sub.id, partnerId: dom.id, currentTier: 2, createdAsRole: "sub" });
      await txStorage.createIntensitySession({ userId: outsider.id, partnerId: outsider.id, currentTier: 1, createdAsRole: "sub" });
      assert.equal((await txStorage.getIntensitySessionsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getIntensitySessionsForPair(pairIds, "sub")).length, 1);

      await txStorage.createObedienceTrial({ userId: dom.id, partnerId: sub.id, title: "OT1", createdAsRole: "dom" });
      await txStorage.createObedienceTrial({ userId: sub.id, partnerId: dom.id, title: "OT2", createdAsRole: "sub" });
      await txStorage.createObedienceTrial({ userId: outsider.id, partnerId: outsider.id, title: "OT3", createdAsRole: "sub" });
      assert.equal((await txStorage.getObedienceTrialsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getObedienceTrialsForPair(pairIds, "dom")).length, 1);

      const cardDom = await txStorage.createSensationCard({ userId: dom.id, label: "Card 1", cardType: "normal", createdAsRole: "dom" });
      const cardSub = await txStorage.createSensationCard({ userId: sub.id, label: "Card 2", cardType: "wild", createdAsRole: "sub" });
      const cardOut = await txStorage.createSensationCard({ userId: outsider.id, label: "Card 3", cardType: "normal", createdAsRole: "sub" });
      assert.equal((await txStorage.getSensationCardsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getSensationCardsForPair(pairIds, "dom")).length, 1);

      await txStorage.createSensationSpin({ userId: dom.id, cardId: cardDom.id, result: "Card 1", cardType: "normal" });
      await txStorage.createSensationSpin({ userId: sub.id, cardId: cardSub.id, result: "Card 2", cardType: "wild" });
      await txStorage.createSensationSpin({ userId: outsider.id, cardId: cardOut.id, result: "Card 3", cardType: "normal" });
      assert.equal((await txStorage.getSensationSpinsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getSensationSpinsForPair(pairIds, "wild")).length, 1);

      // Achievements, Activity Log, Stickers, Locked Media, Endurance Challenges
      await txStorage.createAchievement({ userId: dom.id, name: "A1", createdAsRole: "dom" });
      await txStorage.createAchievement({ userId: sub.id, name: "A2", createdAsRole: "sub" });
      await txStorage.createAchievement({ userId: outsider.id, name: "A3", createdAsRole: "sub" });
      assert.equal((await txStorage.getAchievementsForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getAchievementsForPair(pairIds, "dom")).length, 1);

      await txStorage.logActivity(dom.id, "act1", undefined, "dom");
      await txStorage.logActivity(sub.id, "act2", undefined, "sub");
      await txStorage.logActivity(outsider.id, "act3", undefined, "sub");
      assert.equal((await txStorage.getActivityLogForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getActivityLogForPair(pairIds, "sub")).length, 1);

      await txStorage.createSticker({ senderId: dom.id, recipientId: sub.id, stickerType: "star", createdAsRole: "dom" });
      await txStorage.createSticker({ senderId: sub.id, recipientId: dom.id, stickerType: "heart", createdAsRole: "sub" });
      await txStorage.createSticker({ senderId: outsider.id, recipientId: outsider.id, stickerType: "star", createdAsRole: "sub" });
      assert.equal((await txStorage.getStickersForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getStickersForPair(pairIds, "dom")).length, 1);

      await txStorage.createMedia({
        userId: dom.id,
        filename: "m1.png",
        originalName: "m1.png",
        mimeType: "image/png",
        size: 100,
        url: "/uploads/m1.png",
        entityType: "locked_media",
        isLocked: true,
        createdAsRole: "dom",
      });
      await txStorage.createMedia({
        userId: sub.id,
        filename: "m2.png",
        originalName: "m2.png",
        mimeType: "image/png",
        size: 100,
        url: "/uploads/m2.png",
        entityType: "locked_media",
        isLocked: true,
        createdAsRole: "sub",
      });
      await txStorage.createMedia({
        userId: outsider.id,
        filename: "m3.png",
        originalName: "m3.png",
        mimeType: "image/png",
        size: 100,
        url: "/uploads/m3.png",
        entityType: "locked_media",
        isLocked: true,
        createdAsRole: "sub",
      });
      assert.equal((await txStorage.getLockedMediaForPair(pairIds)).length, 2);
      assert.equal((await txStorage.getLockedMediaForPair(pairIds, "sub")).length, 1);

      await txStorage.createEnduranceChallenge({
        userId: dom.id,
        targetUserId: sub.id,
        title: "Pair Endurance",
        durationHours: 12,
        endsAt: future,
        createdAsRole: "dom",
      });
      await txStorage.createEnduranceChallenge({
        userId: outsider.id,
        targetUserId: outsider.id,
        title: "Outsider Endurance",
        durationHours: 12,
        endsAt: future,
        createdAsRole: "dom",
      });
      assert.equal((await txStorage.getEnduranceChallengesForPair(pairIds)).length, 1);
    });
  });
});
