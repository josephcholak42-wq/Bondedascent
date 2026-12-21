import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useClerk, useUser } from "@clerk/react";
import { useLocation } from "wouter";
import { ArrowRight, Crown, Heart, Loader2, Lock, Shield } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type Mode = "link" | "create";

async function getErrorMessage(error: unknown) {
  const raw = error instanceof Error ? error.message : "Something went wrong.";
  const body = raw.replace(/^\d+:\s*/, "");
  try {
    return JSON.parse(body).message || body;
  } catch {
    return body;
  }
}

export default function ProfileLinkPage() {
  const [mode, setMode] = useState<Mode>("link");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"dom" | "sub">("sub");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { user } = useUser();
  const clerk = useClerk();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setIsPending(true);

    try {
      const endpoint = mode === "link"
        ? "/api/auth/link-existing"
        : "/api/auth/create-profile";
      const payload = mode === "link"
        ? { username, password }
        : { username, role };
      const response = await apiRequest("POST", endpoint, payload);
      const profile = await response.json();
      queryClient.setQueryData(["/api/auth/me"], profile);
      await queryClient.invalidateQueries();
      setPassword("");
      setLocation("/");
    } catch (submitError) {
      setError(await getErrorMessage(submitError));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="after-dark-shell min-h-screen px-4 py-10 text-zinc-200">
      <main className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-md flex-col justify-center">
        <header className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-zinc-900">
            <Lock data-icon-tone="security" size={19} className="text-red-500" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Finish your profile
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            {user?.primaryEmailAddress?.emailAddress || "Your Clerk account"} is signed in.
          </p>
        </header>

        <section className="rounded-2xl border border-white/[0.08] bg-[#111113] p-5 shadow-xl sm:p-6">
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-white/[0.06] bg-zinc-950 p-1">
            <button
              type="button"
              onClick={() => { setMode("link"); setError(""); }}
              aria-pressed={mode === "link"}
              className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                mode === "link" ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              Link existing profile
            </button>
            <button
              type="button"
              onClick={() => { setMode("create"); setError(""); }}
              aria-pressed={mode === "create"}
              className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                mode === "create" ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              Create new profile
            </button>
          </div>

          <p className="mt-4 text-xs leading-5 text-zinc-500">
            {mode === "link"
              ? "Enter your old BondedAscent username and password once. Your role, partner, and saved data will stay attached to that profile."
              : "Create a new app profile. Your Clerk sign-in will manage your password and future access."}
          </p>

          {error && (
            <div
              role="alert"
              aria-live="assertive"
              className="mt-4 rounded-lg border border-red-500/30 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={submit} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="profile-username" className="text-xs font-medium text-zinc-400">
                {mode === "link" ? "Existing username" : "Choose a username"}
              </Label>
              <input
                id="profile-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                minLength={mode === "create" ? 3 : undefined}
                maxLength={mode === "create" ? 32 : undefined}
                required
                disabled={isPending}
                className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-red-500/60 focus:outline-none"
              />
            </div>

            {mode === "link" ? (
              <div className="space-y-1.5">
                <Label htmlFor="legacy-password" className="text-xs font-medium text-zinc-400">
                  Existing password
                </Label>
                <input
                  id="legacy-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  disabled={isPending}
                  className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-red-500/60 focus:outline-none"
                />
              </div>
            ) : (
              <fieldset className="space-y-2">
                <legend className="text-xs font-medium text-zinc-400">Choose your role</legend>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("dom")}
                    aria-pressed={role === "dom"}
                    disabled={isPending}
                    className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 transition-colors ${
                      role === "dom"
                        ? "border-red-600/70 bg-red-950/40 text-white"
                        : "border-white/10 bg-zinc-950 text-zinc-400"
                    }`}
                  >
                    <Crown data-icon-tone="gold" size={18} className={role === "dom" ? "text-red-500" : "text-zinc-500"} />
                    <span className="text-xs font-semibold">Dominant</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("sub")}
                    aria-pressed={role === "sub"}
                    disabled={isPending}
                    className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 transition-colors ${
                      role === "sub"
                        ? "border-red-600/70 bg-red-950/40 text-white"
                        : "border-white/10 bg-zinc-950 text-zinc-400"
                    }`}
                  >
                    <Heart data-icon-tone="communication" size={18} className={role === "sub" ? "text-red-500" : "text-zinc-500"} />
                    <span className="text-xs font-semibold">Submissive</span>
                  </button>
                </div>
              </fieldset>
            )}

            <Button
              type="submit"
              disabled={isPending || !username.trim() || (mode === "link" && !password)}
              className="mt-1 h-11 w-full bg-red-800 text-sm font-semibold text-white hover:bg-red-700"
            >
              {isPending ? <Loader2 data-icon-tone="neutral" className="animate-spin" size={16} /> : (
                <>
                  {mode === "link" ? "Verify and link profile" : "Create profile"}
                  <ArrowRight data-icon-tone="neutral" className="ml-2" size={15} />
                </>
              )}
            </Button>
          </form>

          {mode === "link" && (
            <button
              type="button"
              onClick={() => { setLocation("/reset-password"); }}
              className="mt-4 w-full text-center text-xs text-zinc-500 transition-colors hover:text-zinc-300"
            >
              Forgot your old password?
            </button>
          )}

          <button
            type="button"
            onClick={() => clerk.signOut({ redirectUrl: "/" })}
            className="mt-5 flex w-full items-center justify-center gap-1.5 border-t border-white/[0.07] pt-4 text-xs text-zinc-600 transition-colors hover:text-zinc-400"
          >
            <Shield data-icon-tone="neutral" size={12} />
            Sign out of this Clerk account
          </button>
        </section>
      </main>
    </div>
  );
}
