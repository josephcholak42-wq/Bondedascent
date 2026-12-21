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
    <div className="fixed right-4 bottom-20 md:bottom-5 z-40 flex items-center gap-1.5 p-1 rounded-full bg-[#141418]/95 backdrop-blur-md border border-white/10 shadow-xl">
      <button
        onClick={onPunishmentClick}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer hover:bg-[#FF2A3C]/15 text-zinc-300 hover:text-[#FF6B57]"
        data-testid="spirit-devil"
        title={
          hasActivePunishments
            ? `${activePunishments} active punishment${activePunishments > 1 ? "s" : ""}`
            : "Punishments"
        }
      >
        <Gavel data-icon-tone="crimson" size={14} className="text-[#FF2A3C]" />
        <span className="hidden sm:inline">Punishments</span>
        {hasActivePunishments && (
          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF2A3C] text-[#F8F9FA] text-[10px] font-semibold flex items-center justify-center">
            {activePunishments}
          </span>
        )}
      </button>

      <div className="w-px h-4 bg-white/10" />

      <button
        onClick={onRewardClick}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer hover:bg-[#FFB800]/10 text-zinc-300 hover:text-[#FFB800]"
        data-testid="spirit-angel"
        title={
          hasActiveRewards
            ? `${activeRewards} available reward${activeRewards > 1 ? "s" : ""}`
            : "Rewards"
        }
      >
        <Gift data-icon-tone="gold" size={14} className="text-[#FFB800]" />
        <span className="hidden sm:inline">Rewards</span>
        {hasActiveRewards && (
          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#FFB800] text-[#09090B] text-[10px] font-semibold flex items-center justify-center">
            {activeRewards}
          </span>
        )}
      </button>
    </div>
  );
}
