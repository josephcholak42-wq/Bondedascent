import React, { useState } from "react";
import { useAltarState, useKneelAltar } from "@/lib/hooks";
import { Award, Flame, Check } from "lucide-react";

interface AltarState {
  cycleDay: number;
  claimedToday: boolean;
  totalRelics: number;
  rewardPreview: string;
  streakBroken?: boolean;
  currentDay?: number;
}

export default function DailyAltar() {
  const { data: altarState } = useAltarState();
  const kneelMutation = useKneelAltar();
  const [claimResult, setClaimResult] = useState<{ reward: string; xpGained: number } | null>(null);
  const [isRevealing, setIsRevealing] = useState(false);

  const state: AltarState = altarState || {
    cycleDay: 0,
    claimedToday: false,
    totalRelics: 0,
    rewardPreview: "5 XP",
  };
  const displayDay = state.currentDay || (state.cycleDay === 0 ? 1 : state.cycleDay);

  const handleKneel = () => {
    if (state.claimedToday || kneelMutation.isPending) return;
    setIsRevealing(true);
    kneelMutation.mutate(undefined, {
      onSuccess: (data: any) => {
        setClaimResult({ reward: data.reward, xpGained: data.xpGained || 0 });
        setTimeout(() => setIsRevealing(false), 2000);
      },
      onError: () => {
        setIsRevealing(false);
      },
    });
  };

  return (
    <div
      className="relative rounded-xl border border-white/[0.08] bg-[#111113] px-4 py-3 overflow-hidden"
      data-testid="card-daily-altar"
    >
      {isRevealing && (
        <div className="absolute inset-0 z-20 flex items-center justify-center gap-2 bg-zinc-950/90 backdrop-blur-sm animate-in fade-in duration-200">
          <Flame data-icon-tone="ember" className="w-4 h-4 text-[#d4a24e]" />
          <p className="text-[#d4a24e] text-sm font-medium" data-testid="text-altar-reward">
            {claimResult?.reward}
          </p>
          {(claimResult?.xpGained ?? 0) > 0 && (
            <span className="text-xs text-zinc-400">+{claimResult?.xpGained} XP</span>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#451a03]/50 border border-[#92400e]/40 flex items-center justify-center shrink-0">
            <Flame data-icon-tone="ember" className="w-4 h-4 text-[#d4a24e]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-200">Daily Altar</span>
              <span className="text-[11px] text-zinc-500">Day {displayDay} of 7</span>
              {state.totalRelics > 0 && (
                <span
                  className="inline-flex items-center gap-1 text-[11px] text-[#d4a24e]"
                  data-testid="text-relic-count"
                >
                  <Award data-icon-tone="gold" className="w-3 h-3" />
                  {state.totalRelics}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5" data-testid="altar-cycle-orbs">
              {Array.from({ length: 7 }, (_, i) => {
                const day = i + 1;
                const isCompleted = state.claimedToday ? day <= state.cycleDay : day < displayDay;
                const isCurrent = state.claimedToday ? false : day === displayDay;
                return (
                  <div
                    key={i}
                    className={`h-1.5 w-5 rounded-full transition-colors ${
                      isCompleted
                        ? "bg-[#d4a24e]"
                        : isCurrent
                          ? "bg-[#e87640]"
                          : "bg-zinc-800"
                    }`}
                    data-testid={`altar-orb-${day}`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 ml-auto">
          {state.streakBroken && !state.claimedToday && (
            <span className="text-xs text-zinc-500 italic" data-testid="text-altar-cooled">
              Streak cooled
            </span>
          )}

          {state.claimedToday ? (
            <div className="flex items-center gap-1.5 text-xs text-zinc-400 bg-zinc-900 border border-white/[0.06] rounded-lg px-3 py-1.5">
              <Check data-icon-tone="neutral" className="w-3.5 h-3.5 text-[#d4a24e]" />
              <span data-testid="text-altar-claimed">Offering Received</span>
              {claimResult && (
                <span className="text-[#d4a24e]/80 ml-1">· {claimResult.reward}</span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <span className="text-xs text-zinc-400 hidden sm:inline">
                Reward: <span className="text-[#d4a24e] font-medium">{state.rewardPreview}</span>
              </span>
              <button
                onClick={handleKneel}
                disabled={kneelMutation.isPending}
                className="px-3.5 py-1.5 rounded-lg bg-[#451a03]/70 hover:bg-[#78350f]/70 border border-[#92400e]/60 text-[#d4a24e] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                data-testid="button-kneel"
              >
                {kneelMutation.isPending ? "..." : "Kneel"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
