import { useEffect, useState } from "react";
import { usePairPracticeFocus, useSetPairPracticeFocus } from "@/lib/hooks";
import type { PracticeFocusKind } from "@shared/schema";

export type PracticeMark = PracticeFocusKind;

type PracticeEntry = {
  kind: PracticeMark;
  roman: string;
  title: string;
  phrase: string;
  description: string;
  practice: string;
  prompt: string;
  color: string;
};

const entries: PracticeEntry[] = [
  {
    kind: "command",
    roman: "I",
    title: "Command",
    phrase: "The shape of a clear decision",
    description: "A shared direction begins when someone is willing to name it. Command gives intention a voice, then makes room for a deliberate response.",
    practice: "Name one thing you want to lead today. Keep it small enough to honor.",
    prompt: "Where would a little more certainty change the day?",
    color: "#FF2A3C",
  },
  {
    kind: "communication",
    roman: "II",
    title: "Communication",
    phrase: "A thought, offered and received",
    description: "The bond is strengthened by honest exchange: a question asked without armor, and an answer given with care.",
    practice: "Trade one observation each. Listen all the way to the end.",
    prompt: "What have you been meaning to say plainly?",
    color: "#FF6B57",
  },
  {
    kind: "rituals",
    roman: "III",
    title: "Rituals",
    phrase: "Return made visible",
    description: "Small repeated gestures turn intention into a place you can find again. Rituals are the quiet architecture of trust.",
    practice: "Choose a beginning or ending gesture to repeat tonight.",
    prompt: "Which moment deserves to feel more deliberate?",
    color: "#FF6B57",
  },
  {
    kind: "rewards",
    roman: "IV",
    title: "Rewards",
    phrase: "Recognition with meaning",
    description: "A reward is not a tally. It is a considered sign that effort was seen, and that care has been returned.",
    practice: "Notice one effort that might otherwise go unnamed.",
    prompt: "What would make someone feel truly seen?",
    color: "#FFB800",
  },
  {
    kind: "play",
    roman: "V",
    title: "Play Sessions",
    phrase: "Presence without the noise",
    description: "Play makes room for curiosity, intensity, and release. The point is not a perfect script, but being fully there together.",
    practice: "Set aside a short window with one simple shared intention.",
    prompt: "What kind of energy would feel good to explore?",
    color: "#FF6B57",
  },
];

const focusStorageKey = "bondedascent-practice-focus";

export function PracticeSigil({
  kind,
  size = 28,
  className,
}: {
  kind: PracticeMark;
  size?: number;
  className?: string;
}) {
  const color = entries.find((entry) => entry.kind === kind)?.color ?? "#a7a7a4";
  const line = {
    fill: "none",
    stroke: color,
    strokeWidth: 1.45,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle {...line} cx="40" cy="40" r="30" opacity=".28" />
      <path {...line} d="M40 5v8M40 67v8M5 40h8M67 40h8" opacity=".45" />
      {kind === "command" && (
        <>
          <path {...line} d="M40 18 57 28v20L40 58 23 48V28z" />
          <path {...line} d="M40 25v30M29 33l11 7 11-7M29 47l11-7 11 7" />
          <circle cx="40" cy="40" r="2" fill={color} />
        </>
      )}
      {kind === "communication" && (
        <>
          <path {...line} d="M22 28c0-3 2.5-5.5 5.5-5.5h22c3 0 5.5 2.5 5.5 5.5v12c0 3-2.5 5.5-5.5 5.5H37l-9 7v-7h-.5c-3 0-5.5-2.5-5.5-5.5z" />
          <path {...line} d="M34 52h14c3 0 5-2 5-5v-2M31 33h15M31 39h10" />
        </>
      )}
      {kind === "rituals" && (
        <>
          <path {...line} d="M40 18c8 8 13 15 13 22a13 13 0 0 1-26 0c0-7 5-14 13-22Z" />
          <path {...line} d="M40 31c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11ZM22 56h36M28 61h24" />
        </>
      )}
      {kind === "rewards" && (
        <>
          <path {...line} d="m40 19 5 13 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" />
          <path {...line} d="M40 26v22M31 39h18" opacity=".65" />
          <circle cx="40" cy="40" r="2.5" fill={color} />
        </>
      )}
      {kind === "play" && (
        <>
          <path {...line} d="M27 23h26l-2 12a11 11 0 0 1-22 0zM27 27h-5a8 8 0 0 0 9 12M53 27h5a8 8 0 0 1-9 12M40 46v8M32 58h16" />
          <path {...line} d="m40 28 2 5 5 .4-4 3.5 1 5-4-3-5 3 1-5-4-3.5 5-.4z" opacity=".7" />
        </>
      )}
    </svg>
  );
}

export default function PracticeAtlas() {
  const [activeKind, setActiveKind] = useState<PracticeMark>("command");
  const [localFocus, setLocalFocus] = useState<PracticeMark | null>(() => {
    try {
      const saved = window.localStorage.getItem(focusStorageKey);
      return entries.some((entry) => entry.kind === saved) ? saved as PracticeMark : null;
    } catch {
      return null;
    }
  });
  const [showPrompt, setShowPrompt] = useState(false);
  const practiceFocusQuery = usePairPracticeFocus();
  const savePairFocus = useSetPairPracticeFocus();
  const isPaired = practiceFocusQuery.data?.paired === true;
  const focusedKind =
    practiceFocusQuery.isLoading || practiceFocusQuery.isError
      ? null
      : isPaired
        ? practiceFocusQuery.data?.focus ?? null
        : localFocus;
  const item = entries.find((entry) => entry.kind === activeKind) ?? entries[0];
  const isFocused = focusedKind === item.kind;
  const focusActionDisabled =
    practiceFocusQuery.isLoading ||
    practiceFocusQuery.isError ||
    typeof practiceFocusQuery.data?.paired !== "boolean" ||
    savePairFocus.isPending;

  useEffect(() => {
    const sharedFocus = practiceFocusQuery.data?.focus;
    if (practiceFocusQuery.data?.paired && sharedFocus) {
      setActiveKind(sharedFocus);
      setShowPrompt(false);
    }
  }, [practiceFocusQuery.data?.focus, practiceFocusQuery.data?.paired]);

  const toggleFocus = () => {
    const nextFocus = isFocused ? null : item.kind;
    if (isPaired) {
      savePairFocus.mutate(nextFocus);
      return;
    }

    if (practiceFocusQuery.data?.paired === false) {
      setLocalFocus(nextFocus);
      try {
        if (nextFocus) window.localStorage.setItem(focusStorageKey, nextFocus);
        else window.localStorage.removeItem(focusStorageKey);
      } catch {
        // Keep the selection usable when browser storage is unavailable.
      }
    }
  };

  return (
    <section
      aria-labelledby="practice-atlas-title"
      data-testid="practice-atlas"
      className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#141418] shadow-[0_18px_48px_rgba(0,0,0,0.28)]"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4 sm:px-7">
        <div className="flex items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-full border border-[#FF6B57]/35 bg-[#FF6B57]/10">
            <PracticeSigil kind="rituals" size={24} />
          </span>
          <div>
            <h2 id="practice-atlas-title" className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF6B57]">
              Practice atlas
            </h2>
            <p className="mt-0.5 text-[11px] text-zinc-500">A private vocabulary for your shared rhythm</p>
          </div>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-zinc-600">Five marks · one bond</span>
      </header>

      <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(175px,0.72fr)_minmax(200px,0.9fr)_minmax(260px,1.25fr)] lg:gap-7">
        <nav aria-label="Choose a practice" className="min-w-0 lg:border-r lg:border-white/[0.08] lg:pr-4">
          <p className="mb-2 px-1 font-mono text-[9px] uppercase tracking-[0.17em] text-zinc-600">Choose a mark</p>
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
            {entries.map((entry) => {
              const selected = entry.kind === item.kind;
              return (
                <button
                  key={entry.kind}
                  type="button"
                  onClick={() => {
                    setActiveKind(entry.kind);
                    setShowPrompt(false);
                  }}
                  aria-pressed={selected}
                  className={`group flex min-h-[58px] items-center gap-2 rounded-lg border px-2 py-2 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B57] ${
                    selected
                      ? "border-white/[0.1] bg-white/[0.055] text-zinc-100"
                      : "border-transparent text-zinc-500 hover:border-white/[0.07] hover:bg-white/[0.025] hover:text-zinc-300"
                  }`}
                  data-testid={`practice-atlas-select-${entry.kind}`}
                >
                  <span className="shrink-0"><PracticeSigil kind={entry.kind} size={31} /></span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium">{entry.title}</span>
                    <span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.12em] text-zinc-600">
                      Mark {entry.roman}
                    </span>
                  </span>
                  {focusedKind === entry.kind && (
                    <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} aria-label="Current focus" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <div
          aria-live="polite"
          className="relative flex min-h-[205px] items-center justify-center overflow-hidden rounded-xl border border-white/[0.055] bg-[#090808] sm:min-h-[245px] lg:min-h-[300px]"
        >
          <div className="pointer-events-none absolute aspect-square w-[min(82%,260px)] rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute aspect-square w-[min(66%,210px)] rounded-full border border-dashed border-white/[0.07]" />
          <span className="absolute left-[19%] top-[19%] h-1 w-1 rounded-full bg-[#FF6B57]/60" />
          <span className="absolute bottom-[20%] right-[18%] h-1 w-1 rounded-full bg-[#a7a7a4]/60" />
          <div key={item.kind} className="relative flex flex-col items-center">
            <div className="grid h-36 w-36 place-items-center rounded-full border border-white/[0.07] bg-[#10100f] shadow-[0_12px_38px_rgba(0,0,0,0.35)] sm:h-40 sm:w-40">
              <PracticeSigil kind={item.kind} size={112} />
            </div>
            <span className="mt-4 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-600">
              Plate {item.roman.padStart(2, "0")} / 05
            </span>
          </div>
        </div>

        <article className="min-w-0 self-center py-1">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em]" style={{ color: item.color }}>
            Mark {item.roman} · {item.kind}
          </p>
          <h3 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#eee8df] sm:text-[2.1rem]">
            {item.title}
          </h3>
          <p className="mt-1 font-serif text-base italic text-zinc-500">{item.phrase}</p>
          <div className="my-4 h-px w-10" style={{ backgroundColor: item.color }} />
          <p className="text-sm leading-6 text-zinc-400">{item.description}</p>

          <div className="mt-5 border-l-2 bg-white/[0.025] px-4 py-3" style={{ borderColor: item.color }}>
            <span className="block font-mono text-[9px] uppercase tracking-[0.15em] text-zinc-600">A practice to try</span>
            <p className="mt-1.5 text-sm leading-5 text-zinc-300">{item.practice}</p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={toggleFocus}
              disabled={focusActionDisabled}
              aria-pressed={isFocused}
              className="min-h-10 border px-3.5 py-2 font-mono text-[9px] uppercase tracking-[0.1em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B57] disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                borderColor: isFocused ? item.color : "rgba(255,255,255,.18)",
                backgroundColor: isFocused ? `${item.color}24` : "transparent",
                color: isFocused ? "#eee8df" : "#b8b2aa",
              }}
              data-testid="practice-atlas-focus"
            >
              {practiceFocusQuery.isLoading
                ? "Loading focus…"
                : savePairFocus.isPending
                  ? "Saving…"
                  : isFocused
                    ? `Current ${isPaired ? "shared" : "local"} focus · clear`
                    : `Set ${isPaired ? "shared" : "local"} focus`}
            </button>
            <button
              type="button"
              onClick={() => setShowPrompt((open) => !open)}
              aria-expanded={showPrompt}
              className="min-h-10 px-1 py-2 font-serif text-sm italic text-zinc-500 transition-colors hover:text-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B57]"
              data-testid="practice-atlas-reflection"
            >
              {showPrompt ? "Close reflection" : "Open a reflection"}
            </button>
          </div>
          <div aria-live="polite" className="mt-2 min-h-5 text-xs leading-5 text-zinc-500">
            {practiceFocusQuery.isError && (
              <span role="alert" className="text-rose-300">
                Couldn’t load your focus.{" "}
                <button type="button" onClick={() => practiceFocusQuery.refetch()} className="underline underline-offset-2">
                  Try again
                </button>
              </span>
            )}
            {!practiceFocusQuery.isLoading && !practiceFocusQuery.isError && !isPaired && (
              <span>Not paired — this focus is saved only on this device.</span>
            )}
            {isPaired && practiceFocusQuery.data?.focus && (
              <span>
                Shared focus{practiceFocusQuery.data.updatedBy ? ` · last set by ${practiceFocusQuery.data.updatedBy}` : ""}.
              </span>
            )}
            {savePairFocus.isError && (
              <span role="alert" className="text-rose-300">
                Couldn’t save the shared focus. Your previous focus is unchanged; try again.
              </span>
            )}
          </div>
          {showPrompt && (
            <p className="mt-3 border border-white/[0.08] bg-black/20 px-4 py-3 font-serif text-sm italic leading-6 text-zinc-400">
              {item.prompt}
            </p>
          )}
        </article>
      </div>
    </section>
  );
}
