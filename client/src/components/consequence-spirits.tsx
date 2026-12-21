import { Gavel, Gift } from "lucide-react";

interface ConsequenceSpiritsProps {
  activePunishments: number;
  activeRewards: number;
  onPunishmentClick: () => void;
  onRewardClick: () => void;
}

export default function ConsequenceSpirits({
  activePunishments,
  activeRewards,
  onPunishmentClick,
  onRewardClick,
}: ConsequenceSpiritsProps) {
  const hasActivePunishments = activePunishments > 0;
  const hasActiveRewards = activeRewards > 0;

  return (
    <div className="fixed right-4 bottom-20 md:bottom-5 z-40 flex items-center gap-1.5 p-1 rounded-full bg-[#111113]/95 backdrop-blur-md border border-white/10 shadow-xl">
      <button
        onClick={onPunishmentClick}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer hover:bg-red-950/60 text-zinc-300 hover:text-red-300"
        data-testid="spirit-devil"
        title={
          hasActivePunishments
            ? `${activePunishments} active punishment${activePunishments > 1 ? "s" : ""}`
            : "Punishments"
        }
      >
        <Gavel data-icon-tone="crimson" size={14} className="text-red-500" />
        <span className="hidden sm:inline">Punishments</span>
        {hasActivePunishments && (
          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-semibold flex items-center justify-center">
            {activePunishments}
          </span>
        )}
      </button>

      <div className="w-px h-4 bg-white/10" />

      <button
        onClick={onRewardClick}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer hover:bg-[#451a03]/60 text-zinc-300 hover:text-[#d4a24e]"
        data-testid="spirit-angel"
        title={
          hasActiveRewards
            ? `${activeRewards} available reward${activeRewards > 1 ? "s" : ""}`
            : "Rewards"
        }
      >
        <Gift data-icon-tone="gold" size={14} className="text-[#d4a24e]" />
        <span className="hidden sm:inline">Rewards</span>
        {hasActiveRewards && (
          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#92400e] text-[#fde68a] text-[10px] font-semibold flex items-center justify-center">
            {activeRewards}
          </span>
        )}
      </button>
    </div>
  );
}
