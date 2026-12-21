import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Heart,
  MessageCircle,
  Users,
} from "lucide-react";

interface DynamicHomeTask {
  id: string | number;
  text?: string | null;
  title?: string | null;
  done?: boolean;
  completed?: boolean;
}

interface DynamicHomeStats {
  xp: number;
  level: number;
  completedTasks: number;
  totalTasks: number;
  totalCheckIns: number;
  totalJournalEntries: number;
}

interface DynamicHomeOverviewProps {
  user?: { username?: string | null } | null;
  partner?: { username?: string | null } | null;
  partnerPresence?: { online: boolean; lastSeen: string | null } | null;
  stats?: DynamicHomeStats | null;
  tasks: DynamicHomeTask[];
  onOpenCheckIn: () => void;
  onOpenWhisper: () => void;
  onOpenJournal: () => void;
  onOpenPairing: () => void;
  onOpenCommandCenter: () => void;
}

function getPresenceLabel(
  presence?: { online: boolean; lastSeen: string | null } | null,
) {
  if (!presence) return "Together, at your own pace";
  if (presence.online) return "Here with you now";
  if (!presence.lastSeen) return "A quiet moment apart";

  const elapsed = Date.now() - new Date(presence.lastSeen).getTime();
  if (!Number.isFinite(elapsed) || elapsed < 0) return "A quiet moment apart";

  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 5) return "Here a moment ago";
  if (minutes < 60) return `Seen ${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Seen ${hours} hr${hours === 1 ? "" : "s"} ago`;

  const days = Math.floor(hours / 24);
  return `Seen ${days} day${days === 1 ? "" : "s"} ago`;
}

export default function DynamicHomeOverview({
  user,
  partner,
  partnerPresence,
  stats,
  tasks,
  onOpenCheckIn,
  onOpenWhisper,
  onOpenJournal,
  onOpenPairing,
  onOpenCommandCenter,
}: DynamicHomeOverviewProps) {
  const openTasks = tasks.filter((task) => !Boolean(task.done ?? task.completed));
  const doneTasks = stats?.completedTasks ?? tasks.length - openTasks.length;
  const totalTasks = stats?.totalTasks ?? tasks.length;
  const progress = totalTasks > 0
    ? Math.min(100, Math.round((doneTasks / totalTasks) * 100))
    : 0;
  const focusTask = openTasks[0];
  const presenceLabel = partner?.username
    ? getPresenceLabel(partnerPresence)
    : "Your shared space";

  return (
    <section
      className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[var(--brand-carbon)] shadow-[0_18px_50px_rgba(0,0,0,0.22)]"
      aria-label="Dynamic overview"
      data-testid="dynamic-home-overview"
    >
      <div
        className="relative overflow-hidden px-5 py-6 sm:px-7 sm:py-7"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 72% 110% at 100% 0%, rgba(255, 107, 87, 0.14), transparent 72%), linear-gradient(115deg, rgba(255, 42, 60, 0.08), transparent 58%)",
        }}
      >
        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--brand-coral)]">
                Everyday, together
              </span>
              <span className="h-1 w-1 rounded-full bg-[var(--brand-vermilion)]" />
              <span className="flex items-center gap-2 text-xs text-zinc-400">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    partnerPresence?.online ? "bg-[#FFB800]" : "bg-zinc-600"
                  }`}
                />
                {partner?.username
                  ? `${partner.username} · ${presenceLabel}`
                  : presenceLabel}
              </span>
            </div>

            <h1 className="mt-3 text-[1.65rem] font-semibold tracking-[-0.035em] text-[#f1ece5] sm:text-3xl">
              Welcome back, {user?.username?.trim() || "there"}.
            </h1>
            {focusTask ? (
              <div className="mt-3 flex max-w-2xl items-start gap-2.5">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-coral)]" />
                <p className="min-w-0 text-sm leading-6 text-[#c8bfb6]">
                  <span className="text-zinc-500">Next in your rhythm</span>
                  <span className="mx-2 text-zinc-700">/</span>
                  <span className="break-words">{focusTask.text || focusTask.title || "Your next task"}</span>
                </p>
              </div>
            ) : (
              <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400">
                {partner
                  ? "Your shared list is clear. Take a moment to connect."
                  : "Pair with someone to begin building a shared rhythm."}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <div className="w-full max-w-[330px] sm:min-w-[240px] sm:flex-1">
                <div className="mb-2 flex items-center justify-between text-[11px]">
                  <span className="font-medium uppercase tracking-[0.12em] text-zinc-500">Today’s agreements</span>
                  <span className="tabular-nums text-zinc-300">{doneTasks}<span className="text-zinc-600"> / {totalTasks}</span></span>
                </div>
                <div
                  className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]"
                  role="progressbar"
                  aria-label="Task progress"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FF2A3C] to-[#FF6B57] transition-[width] duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              {stats && (
                <div className="flex items-center gap-4 border-l border-white/[0.08] pl-4">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-600">Level</p>
                    <p className="mt-0.5 text-sm font-medium tabular-nums text-zinc-300">{stats.level}<span className="ml-1.5 text-xs font-normal text-zinc-600">{stats.xp} XP</span></p>
                  </div>
                  <div className="h-7 w-px bg-white/[0.07]" />
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-600">Check-ins</p>
                    <p className="mt-0.5 text-sm font-medium tabular-nums text-zinc-300">{stats.totalCheckIns}</p>
                  </div>
                  <div className="h-7 w-px bg-white/[0.07]" />
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-600">Journal</p>
                    <p className="mt-0.5 text-sm font-medium tabular-nums text-zinc-300">{stats.totalJournalEntries}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:w-[225px] lg:flex-col">
            <button
              type="button"
              onClick={onOpenCommandCenter}
              className="group flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[#FF2A3C]/45 bg-[#FF2A3C]/15 px-4 py-3 text-left transition-colors hover:border-[#FF6B57]/70 hover:bg-[#FF2A3C]/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B57]"
              data-testid="dynamic-open-command-center"
            >
              <span className="flex items-center gap-2.5 text-sm font-semibold text-[#f1ece5]">
                <Check data-icon-tone="neutral" className="h-4 w-4 text-[var(--brand-coral)]" />
                Open Command Center
              </span>
              <ArrowRight data-icon-tone="neutral" className="h-4 w-4 text-[var(--brand-coral)] transition-transform group-hover:translate-x-0.5" />
            </button>
            {!partner && (
              <button
                type="button"
                onClick={onOpenPairing}
                className="group flex min-h-12 items-center justify-between gap-3 rounded-xl border border-white/[0.09] bg-black/20 px-4 py-3 text-left text-sm text-zinc-300 transition-colors hover:border-[#FF6B57]/60 hover:bg-white/[0.03] hover:text-[#F8F9FA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B57]"
                data-testid="dynamic-pair-partner"
              >
                <span className="flex items-center gap-2.5">
                  <Users data-icon-tone="communication" className="h-4 w-4 text-[var(--brand-coral)]" />
                  Pair with someone
                </span>
                <ChevronRight data-icon-tone="neutral" className="h-4 w-4 text-zinc-600 transition-transform group-hover:translate-x-0.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 border-t border-white/[0.07] bg-black/20">
        <button
          type="button"
          onClick={onOpenCheckIn}
          className="group flex min-h-[62px] items-center justify-center gap-2 border-r border-white/[0.07] px-2 py-3 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/[0.035] hover:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#FF6B57] sm:text-sm"
          data-testid="dynamic-quick-checkin"
        >
          <Heart data-icon-tone="communication" className="h-4 w-4 text-[var(--brand-coral)] transition-transform group-hover:scale-105" />
          Check in
          <ArrowRight data-icon-tone="neutral" className="hidden h-3.5 w-3.5 text-zinc-700 sm:block" />
        </button>
        <button
          type="button"
          onClick={onOpenWhisper}
          className="group flex min-h-[62px] items-center justify-center gap-2 border-r border-white/[0.07] px-2 py-3 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/[0.035] hover:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#FF6B57] sm:text-sm"
          data-testid="dynamic-quick-whisper"
        >
          <MessageCircle data-icon-tone="communication" className="h-4 w-4 text-[var(--brand-coral)] transition-transform group-hover:scale-105" />
          Whisper
          <ArrowRight data-icon-tone="neutral" className="hidden h-3.5 w-3.5 text-zinc-700 sm:block" />
        </button>
        <button
          type="button"
          onClick={onOpenJournal}
          className="group flex min-h-[62px] items-center justify-center gap-2 px-2 py-3 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/[0.035] hover:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#FF6B57] sm:text-sm"
          data-testid="dynamic-quick-journal"
        >
          <BookOpen data-icon-tone="neutral" className="h-4 w-4 text-[var(--brand-coral)] transition-transform group-hover:scale-105" />
          Journal
          <ArrowRight data-icon-tone="neutral" className="hidden h-3.5 w-3.5 text-zinc-700 sm:block" />
        </button>
      </div>
    </section>
  );
}
