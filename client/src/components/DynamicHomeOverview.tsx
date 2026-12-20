import {
  ArrowRight,
  BookOpen,
  Check,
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

  return (
    <section
      className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111113]"
      aria-label="Dynamic overview"
      data-testid="dynamic-home-overview"
    >
      <div className="flex flex-col gap-5 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#b87333]">
              Dynamic
            </p>
            <span className="flex items-center gap-2 text-xs text-zinc-500">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  partnerPresence?.online ? "bg-[#d4a24e]" : "bg-zinc-600"
                }`}
              />
              {partner?.username
                ? `${partner.username} · ${getPresenceLabel(partnerPresence)}`
                : "Your shared space"}
            </span>
          </div>

          <h1 className="mt-2 text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl">
            Welcome back, {user?.username?.trim() || "there"}.
          </h1>

          {focusTask ? (
            <p className="mt-1.5 truncate text-sm text-zinc-400">
              <span className="text-zinc-500">Next up:</span>{" "}
              {focusTask.text || focusTask.title || "Your next task"}
            </p>
          ) : (
            <p className="mt-1.5 text-sm text-zinc-500">
              {partner
                ? "No open tasks right now. Take a moment to connect."
                : "Pair with someone to start sharing your progress."}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex min-w-[190px] flex-1 items-center gap-2.5">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-[#b87333] transition-[width] duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="shrink-0 text-xs tabular-nums text-zinc-400">
                {doneTasks}/{totalTasks} tasks
              </span>
            </div>
            {stats && (
              <span className="text-xs text-zinc-500">
                Level {stats.level}
                <span className="mx-1.5 text-zinc-700">·</span>
                {stats.xp} XP
              </span>
            )}
            {stats && (
              <span className="text-xs text-zinc-500">
                {stats.totalCheckIns} check-ins
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2 lg:w-[230px] lg:shrink-0">
          <button
            type="button"
            onClick={onOpenCommandCenter}
            className="flex items-center justify-between gap-3 rounded-lg border border-red-900/40 bg-red-950/35 px-3.5 py-2.5 text-left transition-colors hover:bg-red-950/60"
            data-testid="dynamic-open-command-center"
          >
            <span className="flex items-center gap-2.5 text-sm font-medium text-zinc-100">
              <Check className="h-4 w-4 text-red-400" />
              Open Command Center
            </span>
            <ArrowRight className="h-4 w-4 text-zinc-500" />
          </button>

          {!partner && (
            <button
              type="button"
              onClick={onOpenPairing}
              className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-zinc-950/60 px-3.5 py-2.5 text-left text-sm text-zinc-300 transition-colors hover:border-[#78350f]/50 hover:text-white"
              data-testid="dynamic-pair-partner"
            >
              <span className="flex items-center gap-2.5">
                <Users className="h-4 w-4 text-[#b87333]" />
                Pair with someone
              </span>
              <ArrowRight className="h-4 w-4 text-zinc-600" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 border-t border-white/[0.07]">
        <button
          type="button"
          onClick={onOpenCheckIn}
          className="flex items-center justify-center gap-2 border-r border-white/[0.07] px-2 py-3 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/[0.03] hover:text-zinc-100 sm:text-sm"
          data-testid="dynamic-quick-checkin"
        >
          <Heart className="h-4 w-4 text-red-400" />
          Check in
        </button>
        <button
          type="button"
          onClick={onOpenWhisper}
          className="flex items-center justify-center gap-2 border-r border-white/[0.07] px-2 py-3 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/[0.03] hover:text-zinc-100 sm:text-sm"
          data-testid="dynamic-quick-whisper"
        >
          <MessageCircle className="h-4 w-4 text-[#b87333]" />
          Whisper
        </button>
        <button
          type="button"
          onClick={onOpenJournal}
          className="flex items-center justify-center gap-2 px-2 py-3 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/[0.03] hover:text-zinc-100 sm:text-sm"
          data-testid="dynamic-quick-journal"
        >
          <BookOpen className="h-4 w-4 text-[#d4a24e]" />
          Journal
        </button>
      </div>
    </section>
  );
}
