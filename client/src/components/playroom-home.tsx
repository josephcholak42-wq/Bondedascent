import { Link as WouterLink } from "wouter";
import {
  Play,
  Film,
  BookOpen,
  Layers,
  RotateCcw,
  Dices,
  Hourglass,
  ListChecks,
  Camera,
  Eye,
  HeartPulse,
  Flame,
  Crosshair,
  Sparkles,
  Activity,
  Map,
  Check,
  Trash2,
  ChevronRight,
  Clock,
} from "lucide-react";
import { UniversalCreator } from "@/components/universal-creator";
import { feedbackComplete, feedbackTap } from "@/lib/feedback";

interface PlayroomHomeProps {
  role: "dom" | "sub";
  playSessions: any[];
  dares: any[];
  wagers: any[];
  secretsCount: number;
  activeLiveSession?: any;
  activeSimulation?: any;
  onLaunchOverlay: (overlay: "live-session" | "interrogation" | "aftercare" | "autodom") => void;
  onOpenBodyMap: () => void;
  onOpenLadders: () => void;
  onSpinDare: () => void;
  isSpinningDare?: boolean;
  onCompleteDare: (id: string) => void;
  onDeletePlaySession: (id: string) => void;
  onDeleteWager: (id: string) => void;
  onCreate: (type: string, data: Record<string, any>) => void;
  isCreating?: boolean;
}

function PlayroomLinkCard({
  href,
  icon,
  label,
  desc,
  accent,
  count,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  desc: string;
  accent: string;
  count?: number;
}) {
  return (
    <WouterLink
      href={href}
      data-testid={`playroom-link-${label.toLowerCase().replace(/\s+/g, "-")}`}
      className="group flex items-center gap-3.5 px-4 py-3.5 rounded-xl bg-[#141418]/90 border border-white/[0.06] hover:border-[#FF2A3C]/45 hover:bg-[#1b1b20] transition-all cursor-pointer no-underline"
    >
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-black/50 border border-white/[0.06] ${accent}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-zinc-100 group-hover:text-white transition-colors truncate">
            {label}
          </span>
          {count !== undefined && count > 0 && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[#FF2A3C]/12 text-[#FF6B57] border border-[#FF2A3C]/30">
              {count}
            </span>
          )}
        </div>
        <p className="text-xs text-zinc-500 truncate mt-0.5">{desc}</p>
      </div>
      <ChevronRight data-icon-tone="neutral" size={15} className="text-zinc-600 group-hover:text-zinc-300 transition-colors shrink-0" />
    </WouterLink>
  );
}

export function PlayroomHome({
  role,
  playSessions,
  dares,
  wagers,
  secretsCount,
  activeLiveSession,
  activeSimulation,
  onLaunchOverlay,
  onOpenBodyMap,
  onOpenLadders,
  onSpinDare,
  isSpinningDare,
  onCompleteDare,
  onDeletePlaySession,
  onDeleteWager,
  onCreate,
  isCreating,
}: PlayroomHomeProps) {
  const activeScenes = (playSessions || []).filter((s: any) => s.status !== "completed");
  const activeDares = (dares || []).filter((d: any) => !d.completed);
  const activeWagers = (wagers || []).filter((w: any) => w.status === "active" || w.status === "pending");

  const totalActive = activeScenes.length + activeDares.length + activeWagers.length;

  return (
    <div className="space-y-8 pb-16" data-testid="playroom-home">
      {/* Moody, understated Playroom header */}
      <section
        className="relative rounded-2xl border border-[#FF6B57]/30 bg-[#141418] px-6 py-7 overflow-hidden"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 70% at 50% -15%, rgba(255, 107, 87, 0.15), transparent 72%)",
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FF6B57] mb-2">
              <Flame data-icon-tone="ember" size={12} />
              After Dark
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white tracking-tight">
              Playroom
            </h1>
            <p className="text-sm text-zinc-400 mt-1.5 max-w-md">
              Scenes, sensation, dares, and private moments — separate from everyday dynamic.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              data-testid="playroom-launch-live-session"
              onClick={() => {
                feedbackTap();
                onLaunchOverlay("live-session");
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6B57] hover:bg-[#FFB800] hover:text-[#09090B] text-[#F8F9FA] text-xs font-semibold tracking-wide transition-colors cursor-pointer"
            >
              <Play data-icon-tone="ember" size={14} className="fill-current" />
              {activeLiveSession ? "Rejoin Live Session" : "Start Live Session"}
            </button>
          </div>
        </div>
      </section>

      {/* Instant immersive launches */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
            Enter Now
          </h2>
          {activeSimulation && (
            <span className="text-[11px] text-[#FFB800] font-medium">Auto-Dom active</span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <button
            data-testid="playroom-launch-aftercare"
            onClick={() => {
              feedbackTap();
              onLaunchOverlay("aftercare");
            }}
            className="flex flex-col items-start gap-2 p-4 rounded-xl bg-[#141418] border border-white/[0.06] hover:border-[#FF6B57]/55 hover:bg-[#1b1b20] transition-all cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-[#FF6B57]/10 border border-[#FF6B57]/30 flex items-center justify-center text-[#FF6B57]">
              <HeartPulse data-icon-tone="ember" size={15} />
            </div>
            <div>
              <div className="text-sm font-medium text-zinc-100">Aftercare</div>
              <div className="text-xs text-zinc-500 mt-0.5">Post-scene grounding</div>
            </div>
          </button>

          <button
            data-testid="playroom-launch-body-map"
            onClick={() => {
              feedbackTap();
              onOpenBodyMap();
            }}
            className="flex flex-col items-start gap-2 p-4 rounded-xl bg-[#141418] border border-white/[0.06] hover:border-[#FF2A3C]/50 hover:bg-[#1b1b20] transition-all cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-[#FF2A3C]/10 border border-[#FF2A3C]/30 flex items-center justify-center text-[#FF2A3C]">
              <Map data-icon-tone="ember" size={15} />
            </div>
            <div>
              <div className="text-sm font-medium text-zinc-100">Map of Desire</div>
              <div className="text-xs text-zinc-500 mt-0.5">3D body & touch zones</div>
            </div>
          </button>

          <button
            data-testid="playroom-launch-ladders"
            onClick={() => {
              feedbackTap();
              onOpenLadders();
            }}
            className="flex flex-col items-start gap-2 p-4 rounded-xl bg-[#141418] border border-white/[0.06] hover:border-[#FF6B57]/55 hover:bg-[#1b1b20] transition-all cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-[#FF6B57]/10 border border-[#FF6B57]/30 flex items-center justify-center text-[#FF6B57]">
              <Activity data-icon-tone="ember" size={15} />
            </div>
            <div>
              <div className="text-sm font-medium text-zinc-100">Escalation</div>
              <div className="text-xs text-zinc-500 mt-0.5">Intensity tiers 1–5</div>
            </div>
          </button>

          <button
            data-testid="playroom-launch-autodom"
            onClick={() => {
              feedbackTap();
              onLaunchOverlay("autodom");
            }}
            className="flex flex-col items-start gap-2 p-4 rounded-xl bg-[#141418] border border-white/[0.06] hover:border-[#FF6B57]/55 hover:bg-[#1b1b20] transition-all cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-[#FF6B57]/10 border border-[#FF6B57]/30 flex items-center justify-center text-[#FF6B57]">
              <Flame data-icon-tone="ember" size={15} />
            </div>
            <div>
              <div className="text-sm font-medium text-zinc-100">Auto-Dom</div>
              <div className="text-xs text-zinc-500 mt-0.5">Guided simulation</div>
            </div>
          </button>

          {role === "dom" && (
            <button
              data-testid="playroom-launch-interrogation"
              onClick={() => {
                feedbackTap();
                onLaunchOverlay("interrogation");
              }}
              className="flex flex-col items-start gap-2 p-4 rounded-xl bg-[#141418] border border-white/[0.06] hover:border-[#FF2A3C]/50 hover:bg-[#1b1b20] transition-all cursor-pointer text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-[#FF2A3C]/10 border border-[#FF2A3C]/30 flex items-center justify-center text-[#FF2A3C]">
                <Crosshair data-icon-tone="ember" size={15} />
              </div>
              <div>
                <div className="text-sm font-medium text-zinc-100">Interrogation</div>
                <div className="text-xs text-zinc-500 mt-0.5">Timed Q&A under pressure</div>
              </div>
            </button>
          )}

          <button
            data-testid="playroom-spin-dare"
            onClick={() => {
              feedbackTap();
              onSpinDare();
            }}
            disabled={isSpinningDare}
            className="flex flex-col items-start gap-2 p-4 rounded-xl bg-[#141418] border border-white/[0.06] hover:border-[#FFB800]/45 hover:bg-[#1b1b20] transition-all cursor-pointer text-left disabled:opacity-50"
          >
            <div className="w-8 h-8 rounded-lg bg-[#FFB800]/10 border border-[#FFB800]/30 flex items-center justify-center text-[#FFB800]">
              <Sparkles data-icon-tone="ember" size={15} />
            </div>
            <div>
              <div className="text-sm font-medium text-zinc-100">
                {isSpinningDare ? "Drawing..." : "Draw a Dare"}
              </div>
              <div className="text-xs text-zinc-500 mt-0.5">Instant surprise challenge</div>
            </div>
          </button>
        </div>
      </section>

      {/* Active Playroom Queue: Scenes, Dares, Wagers */}
      <section className="space-y-3" data-testid="playroom-active-queue">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
            Active Tonight {totalActive > 0 ? `(${totalActive})` : ""}
          </h2>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#0e0a0c] divide-y divide-white/[0.05] overflow-hidden">
          {totalActive === 0 ? (
            <div className="px-5 py-8 text-center">
              <p className="text-sm text-zinc-400">Nothing queued yet.</p>
              <p className="text-xs text-zinc-600 mt-1">
                Start a live session, draw a dare, or add a scene below.
              </p>
            </div>
          ) : (
            <>
              {activeScenes.map((scene: any) => (
                <div
                  key={`scene-${scene.id}`}
                  data-testid={`playroom-scene-${scene.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#FF6B57]/10 border border-[#FF6B57]/25 flex items-center justify-center text-[#FF6B57] shrink-0">
                      <Play data-icon-tone="ember" size={13} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-zinc-100 truncate">
                        {scene.title || "Planned Scene"}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-zinc-500 mt-0.5">
                        <span className="text-[#FF6B57]">Scene</span>
                        {scene.intensity ? <span>Intensity {scene.intensity}/10</span> : null}
                        {scene.scheduledFor ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock data-icon-tone="neutral" size={10} />
                            {new Date(scene.scheduledFor).toLocaleDateString()}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <WouterLink
                      href="/play-sessions"
                      className="px-2.5 py-1.5 rounded-lg text-xs text-zinc-300 bg-white/[0.04] hover:bg-white/[0.08] transition-colors no-underline"
                    >
                      Open
                    </WouterLink>
                    <button
                      onClick={() => onDeletePlaySession(scene.id)}
                      className="p-1.5 rounded-lg text-zinc-600 hover:text-[#FF2A3C] hover:bg-white/[0.04] transition-colors cursor-pointer"
                      aria-label="Delete scene"
                    >
                      <Trash2 data-icon-tone="crimson" size={13} />
                    </button>
                  </div>
                </div>
              ))}

              {activeDares.map((dare: any) => (
                <div
                  key={`dare-${dare.id}`}
                  data-testid={`playroom-dare-${dare.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#FFB800]/10 border border-[#FFB800]/25 flex items-center justify-center text-[#FFB800] shrink-0">
                      <Sparkles data-icon-tone="ember" size={13} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-zinc-100 truncate">{dare.text}</div>
                      <div className="text-xs text-[#FFB800] mt-0.5">Active Dare</div>
                    </div>
                  </div>
                  <button
                    data-testid={`playroom-complete-dare-${dare.id}`}
                    onClick={() => {
                      feedbackComplete();
                      onCompleteDare(dare.id);
                    }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#FF2A3C]/15 hover:bg-[#FF2A3C]/25 text-[#F8F9FA] border border-[#FF2A3C]/40 transition-colors cursor-pointer shrink-0"
                  >
                    <Check data-icon-tone="neutral" size={12} />
                    Done
                  </button>
                </div>
              ))}

              {activeWagers.map((wager: any) => (
                <div
                  key={`wager-${wager.id}`}
                  data-testid={`playroom-wager-${wager.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#FFB800]/10 border border-[#FFB800]/25 flex items-center justify-center text-[#FFB800] shrink-0">
                      <Dices data-icon-tone="ember" size={13} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-zinc-100 truncate">{wager.title}</div>
                      <div className="text-xs text-zinc-500 mt-0.5 truncate">
                        {wager.stakes ? `Stakes: ${wager.stakes}` : "Active Wager"}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <WouterLink
                      href="/wagers"
                      className="px-2.5 py-1.5 rounded-lg text-xs text-zinc-300 bg-white/[0.04] hover:bg-white/[0.08] transition-colors no-underline"
                    >
                      Open
                    </WouterLink>
                    <button
                      onClick={() => onDeleteWager(wager.id)}
                      className="p-1.5 rounded-lg text-zinc-600 hover:text-[#FF2A3C] hover:bg-white/[0.04] transition-colors cursor-pointer"
                      aria-label="Delete wager"
                    >
                      <Trash2 data-icon-tone="crimson" size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        <UniversalCreator role={role} side="playroom" onCreate={onCreate} isCreating={isCreating} />
      </section>

      {/* Scenes & Fantasy */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400 px-0.5">
          Scenes & Fantasy
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <PlayroomLinkCard
            href="/play-sessions"
            icon={<Play data-icon-tone="ember" size={16} />}
            label="Play Sessions"
            desc="Scene builder & 100+ prebuilt ideas"
            accent="text-[#FF6B57]"
            count={activeScenes.length}
          />
          <PlayroomLinkCard
            href="/scene-scripts"
            icon={<Film data-icon-tone="ember" size={16} />}
            label="Scene Scripts"
            desc="Step-by-step guided scripts"
            accent="text-[#FF6B57]"
          />
          <PlayroomLinkCard
            href="/roleplay-library"
            icon={<BookOpen data-icon-tone="bronze" size={16} />}
            label="Roleplay Library"
            desc="Full scripts with dialogue & outfits"
            accent="text-[#FF6B57]"
          />
          <PlayroomLinkCard
            href="/intensity-ladder"
            icon={<Layers data-icon-tone="bronze" size={16} />}
            label="Intensity Ladder"
            desc="Live escalation session tracker"
            accent="text-[#FF6B57]"
          />
          <PlayroomLinkCard
            href="/sensation-roulette"
            icon={<RotateCcw data-icon-tone="neutral" size={16} />}
            label="Sensation Roulette"
            desc="Random sensory draws"
            accent="text-[#FF6B57]"
          />
        </div>
      </section>

      {/* Trials, Stakes & Private Vault */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400 px-0.5">
          Trials, Stakes & Private Vault
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <PlayroomLinkCard
            href="/obedience-trials"
            icon={<ListChecks data-icon-tone="neutral" size={16} />}
            label="Obedience Trials"
            desc="Structured tests & discipline"
            accent="text-[#FF6B57]"
          />
          <PlayroomLinkCard
            href="/endurance-challenges"
            icon={<Hourglass data-icon-tone="ember" size={16} />}
            label="Endurance"
            desc="Timed physical & mental ordeals"
            accent="text-[#FF6B57]"
          />
          <PlayroomLinkCard
            href="/wagers"
            icon={<Dices data-icon-tone="ember" size={16} />}
            label="Wagers"
            desc="High-stakes bets & terms"
            accent="text-[#FFB800]"
            count={activeWagers.length}
          />
          <PlayroomLinkCard
            href="/locked-media"
            icon={<Camera data-icon-tone="neutral" size={16} />}
            label="Locked Media"
            desc="Private restricted gallery"
            accent="text-zinc-300"
          />
          <PlayroomLinkCard
            href="/secrets"
            icon={<Eye data-icon-tone="security" size={16} />}
            label="Secrets"
            desc="Private confessions & vault"
            accent="text-zinc-300"
            count={secretsCount}
          />
        </div>
      </section>
    </div>
  );
}
