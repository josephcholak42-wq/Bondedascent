import { Link } from "wouter";
import { ArrowRight, Lock, Shield } from "lucide-react";

export default function AuthPage() {
  return (
    <div className="after-dark-shell auth-after-dark min-h-[100dvh] px-5 py-8 text-zinc-200 sm:px-8">
      <main className="mx-auto grid min-h-[calc(100dvh-4rem)] w-full max-w-6xl items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="auth-story relative flex min-h-[42vh] flex-col justify-end overflow-hidden rounded-[1.6rem] border border-white/[0.08] px-7 pb-8 pt-16 sm:min-h-[66vh] sm:px-10 sm:pb-10">
          <div className="auth-story-copy relative z-10 max-w-lg">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-slate-200 backdrop-blur">
              <Lock data-icon-tone="security" size={12} /> A private space, just for two
            </div>
            <h1 className="font-serif text-5xl font-medium leading-[0.94] tracking-[-0.045em] text-[#f4eee8] sm:text-7xl">
              Bonded<span className="text-[var(--tone-rose)]">Ascent</span>
            </h1>
            <p className="mt-5 max-w-md text-sm leading-6 text-slate-200/80 sm:text-base">
              A private space for paired partners to build trust, routines, and shared protocols.
            </p>
            <div className="mt-8 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-300/75">
              <span className="h-px w-8 bg-[var(--tone-gold)]/70" />
              Trust · Ritual · Intention
            </div>
          </div>
        </section>

        <section className="auth-entry-card mx-auto w-full max-w-md rounded-[1.35rem] border border-white/[0.1] p-6 shadow-2xl sm:p-8">
          <div className="mb-8">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
              <Shield data-icon-tone="gold" size={15} />
              Private, 18+ and consent-first
            </div>
            <p className="mt-4 font-serif text-2xl text-[#f1ece5]">Come in when you’re ready.</p>
          </div>
          <div className="grid gap-3">
            <Link
              href="/sign-in"
              className="auth-primary-link group flex h-12 items-center justify-between rounded-xl px-4 text-sm font-semibold transition-all"
              data-testid="link-clerk-sign-in"
            >
              <span>Sign in</span><ArrowRight data-icon-tone="neutral" size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/sign-up"
              className="flex h-12 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.025] px-4 text-sm font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
              data-testid="link-clerk-sign-up"
            >
              Create an account
            </Link>
          </div>

          <p className="mt-7 border-t border-white/[0.08] pt-5 text-xs leading-5 text-zinc-400">
            Returning member? After creating or signing in to your Clerk account, you can link your existing profile and keep its data.
          </p>
        </section>
      </main>
    </div>
  );
}
