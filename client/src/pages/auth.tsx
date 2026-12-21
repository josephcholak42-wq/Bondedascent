import { Link } from "wouter";
import { ArrowRight, Lock, Shield } from "lucide-react";

export default function AuthPage() {
  return (
    <div className="after-dark-shell min-h-screen px-4 py-12 text-zinc-200">
      <main className="mx-auto flex min-h-[calc(100vh-6rem)] w-full max-w-3xl flex-col justify-center">
        <header className="mx-auto max-w-xl text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-zinc-900">
            <Lock data-icon-tone="security" className="text-zinc-300" size={20} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Bonded<span className="text-[#FF6B57]">Ascent</span>
          </h1>
          <p className="mt-3 text-sm text-zinc-400">
            A private space for paired partners to build trust, routines, and shared protocols.
          </p>
        </header>

        <section className="mx-auto mt-9 w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#111113] p-6 shadow-xl sm:p-7">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
            <Shield data-icon-tone="gold" size={14} className="text-[#FFB800]" />
            Private, 18+ and consent-first
          </div>

          <div className="mt-5 grid gap-3">
            <Link
              href="/sign-in"
              className="flex h-11 items-center justify-center gap-2 rounded-lg bg-red-800 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700"
              data-testid="link-clerk-sign-in"
            >
              Sign in <ArrowRight data-icon-tone="neutral" size={15} />
            </Link>
            <Link
              href="/sign-up"
              className="flex h-11 items-center justify-center rounded-lg border border-white/10 bg-zinc-950 px-4 text-sm font-semibold text-zinc-200 transition-colors hover:bg-zinc-900"
              data-testid="link-clerk-sign-up"
            >
              Create an account
            </Link>
          </div>

          <p className="mt-5 border-t border-white/[0.07] pt-4 text-xs leading-5 text-zinc-500">
            Returning member? After creating or signing in to your Clerk account, you can link your existing profile and keep its data.
          </p>
        </section>
      </main>
    </div>
  );
}
