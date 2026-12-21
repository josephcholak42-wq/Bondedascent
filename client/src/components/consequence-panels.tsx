import { Gavel, Gift, Clock, CheckCircle, ChevronRight, Flame, Sparkles } from "lucide-react";

interface ConsequencePanelsProps {
  punishments: any[];
  rewards: any[];
  dares: any[];
  role: "sub" | "dom";
  onCompletePunishment?: (id: number) => void;
  onRedeemReward?: (id: number) => void;
  onCompleteDare?: (id: number) => void;
  onOpenPunishmentChest?: () => void;
  onOpenRewardChest?: () => void;
}

export default function ConsequencePanels({
  punishments,
  rewards,
  dares,
  role,
  onCompletePunishment,
  onRedeemReward,
  onCompleteDare,
  onOpenPunishmentChest,
  onOpenRewardChest,
}: ConsequencePanelsProps) {
  const activePunishments = punishments.filter((p: any) => p.status !== "completed");
  const completedPunishments = punishments.filter((p: any) => p.status === "completed");
  const activeRewards = rewards.filter((r: any) => !r.redeemed && !r.claimedAt);
  const redeemedRewards = rewards.filter((r: any) => r.redeemed || r.claimedAt);
  const activeDares = dares.filter((d: any) => !d.completed);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="consequence-panels">
      <div
        className="relative rounded-2xl border-2 overflow-hidden transition-all duration-500"
        style={{
          borderColor: "rgba(255,42,60,0.4)",
          background: "linear-gradient(180deg, rgba(255,42,60,0.12) 0%, rgba(9,9,11,0.97) 60%)",
          boxShadow: activePunishments.length > 0
            ? "0 0 24px rgba(255,42,60,0.12), 0 0 48px rgba(255,42,60,0.06), inset 0 1px 0 rgba(255,42,60,0.08)"
            : "inset 0 1px 0 rgba(255,255,255,0.02)",
        }}
        data-testid="panel-punishments"
      >
        {activePunishments.length > 0 && (
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              animation: "consequence-pulse 3s ease-in-out infinite",
              background: "radial-gradient(ellipse at top center, rgba(255,42,60,0.18), transparent 70%)",
            }}
          />
        )}

        <div
          className="px-4 py-3 flex items-center justify-between border-b relative z-10"
          style={{ borderColor: "rgba(255,42,60,0.2)", backgroundColor: "rgba(255,42,60,0.1)" }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(255,42,60,0.14)" }}>
              <Gavel data-icon-tone="crimson" size={14} className="text-[#FF2A3C]" />
            </div>
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#FF2A3C]">
              Punishments
            </span>
            {activePunishments.length > 0 && (
              <span className="text-[9px] font-bold bg-[#FF2A3C]/12 text-[#FF6B57] px-2 py-0.5 rounded-full">
                {activePunishments.length}
              </span>
            )}
          </div>
          {onOpenPunishmentChest && (
            <button
              onClick={onOpenPunishmentChest}
              className="flex items-center gap-1 text-[9px] font-bold text-[#FF2A3C]/70 hover:text-[#FF6B57] uppercase tracking-wider transition-colors cursor-pointer"
              data-testid="button-open-punishment-chest"
            >
              Arsenal <ChevronRight data-icon-tone="neutral" size={10} />
            </button>
          )}
        </div>

        <div className="p-3 space-y-2 relative z-10 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#FF2A3C]/30">
          {activePunishments.map((p: any) => (
            <div
              key={p.id}
              className="p-3 rounded-xl border transition-all duration-300 group"
              style={{
                background: "linear-gradient(135deg, rgba(255,42,60,0.1) 0%, rgba(9,9,11,0.6) 100%)",
                borderColor: "rgba(255,42,60,0.15)",
              }}
              data-testid={`punishment-item-${p.id}`}
            >
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-200 text-sm tracking-wide">{p.name}</div>
                  <div className="flex items-center gap-2 mt-1">
                    {p.category && (
                      <span className="text-[9px] text-[#FF6B57] uppercase font-semibold bg-[#FF2A3C]/10 px-1.5 py-0.5 rounded">
                        {p.category}
                      </span>
                    )}
                    {p.duration && (
                      <span className="text-[9px] text-slate-600 flex items-center gap-0.5">
                        <Clock data-icon-tone="neutral" size={8} /> {p.duration}
                      </span>
                    )}
                    <span className="text-[9px] text-[#FF6B57]/60 uppercase font-semibold">
                      {p.status || "active"}
                    </span>
                  </div>
                </div>
                {onCompletePunishment && (
                  <button
                    onClick={() => onCompletePunishment(p.id)}
                    className="px-3 py-1.5 bg-[#FF2A3C]/12 hover:bg-[#FF2A3C]/22 border border-[#FF2A3C]/30 hover:border-[#FF2A3C]/50 rounded-lg text-[10px] font-bold text-[#FF6B57] uppercase tracking-wider transition-all cursor-pointer shrink-0"
                    data-testid={`button-complete-punishment-${p.id}`}
                  >
                    Done
                  </button>
                )}
              </div>
            </div>
          ))}

          {activeDares.length > 0 && (
            <>
              <div className="flex items-center gap-2 pt-2 pb-1">
                <Sparkles data-icon-tone="ember" size={10} className="text-[#FF6B57]" />
                <span className="text-[9px] font-bold text-[#FF6B57]/70 uppercase tracking-widest">Active Dares</span>
              </div>
              {activeDares.map((d: any) => (
                <div
                  key={d.id}
                  className="p-3 rounded-xl border transition-all duration-300"
                  style={{
                    background: "linear-gradient(135deg, rgba(154,52,18,0.12) 0%, rgba(3,3,3,0.6) 100%)",
                    borderColor: "rgba(255,107,87,0.15)",
                  }}
                  data-testid={`dare-item-${d.id}`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-slate-200 text-sm tracking-wide">{d.text}</div>
                    </div>
                    {onCompleteDare && (
                      <button
                        onClick={() => onCompleteDare(d.id)}
                        className="px-3 py-1.5 bg-[#FF2A3C]/10 hover:bg-[#FF2A3C]/20 border border-[#FF2A3C]/30 hover:border-[#FF6B57]/50 rounded-lg text-[10px] font-bold text-[#FF6B57] uppercase tracking-wider transition-all cursor-pointer shrink-0"
                        data-testid={`button-complete-dare-${d.id}`}
                      >
                        Done
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </>
          )}

          {completedPunishments.length > 0 && (
            <div className="pt-2">
              <div className="text-[9px] font-bold text-slate-700 uppercase tracking-widest pl-1 mb-1.5">Completed</div>
              {completedPunishments.slice(0, 3).map((p: any) => (
                <div key={p.id} className="p-2 rounded-lg flex justify-between items-center opacity-40 mb-1">
                  <span className="text-xs text-[#FF6B57]/60 line-through truncate">{p.name}</span>
                  <CheckCircle data-icon-tone="neutral" size={12} className="text-[#FF2A3C] shrink-0" />
                </div>
              ))}
            </div>
          )}

          {activePunishments.length === 0 && activeDares.length === 0 && completedPunishments.length === 0 && (
            <div className="text-center py-6">
              <Gavel data-icon-tone="crimson" size={20} className="text-[#FF2A3C]/40 mx-auto mb-2" />
              <div className="text-[10px] text-slate-700 uppercase tracking-wider">No punishments assigned</div>
            </div>
          )}
        </div>
      </div>

      <div
        className="relative rounded-2xl border-2 overflow-hidden transition-all duration-500"
        style={{
          borderColor: "rgba(255,184,0,0.3)",
          background: "linear-gradient(180deg, rgba(255,184,0,0.08) 0%, rgba(9,9,11,0.97) 60%)",
          boxShadow: activeRewards.length > 0
            ? "0 0 24px rgba(255,184,0,0.1), 0 0 48px rgba(255,184,0,0.05), inset 0 1px 0 rgba(255,184,0,0.08)"
            : "inset 0 1px 0 rgba(255,255,255,0.02)",
        }}
        data-testid="panel-rewards"
      >
        {activeRewards.length > 0 && (
          <div
            className="absolute inset-0 pointer-events-none opacity-15"
            style={{
              animation: "consequence-pulse 4s ease-in-out infinite",
              background: "radial-gradient(ellipse at top center, rgba(255,184,0,0.16), transparent 70%)",
            }}
          />
        )}

        <div
          className="px-4 py-3 flex items-center justify-between border-b relative z-10"
          style={{ borderColor: "rgba(255,184,0,0.15)", backgroundColor: "rgba(255,184,0,0.08)" }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(255,184,0,0.1)" }}>
              <Gift data-icon-tone="gold" size={14} className="text-[#FFB800]" />
            </div>
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#FFB800]">
              Rewards
            </span>
            {activeRewards.length > 0 && (
              <span className="text-[9px] font-bold bg-[#FFB800]/10 text-[#FFB800] px-2 py-0.5 rounded-full">
                {activeRewards.length}
              </span>
            )}
          </div>
          {onOpenRewardChest && (
            <button
              onClick={onOpenRewardChest}
              className="flex items-center gap-1 text-[9px] font-bold text-[#FFB800]/70 hover:text-[#FFB800] uppercase tracking-wider transition-colors cursor-pointer"
              data-testid="button-open-reward-chest"
            >
              Chest <ChevronRight data-icon-tone="neutral" size={10} />
            </button>
          )}
        </div>

        <div className="p-3 space-y-2 relative z-10 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#FFB800]/30">
          {activeRewards.map((r: any) => (
            <div
              key={r.id}
              className="p-3 rounded-xl border transition-all duration-300 group"
              style={{
                background: "linear-gradient(135deg, rgba(255,184,0,0.08) 0%, rgba(9,9,11,0.6) 100%)",
                borderColor: "rgba(255,184,0,0.12)",
              }}
              data-testid={`reward-item-${r.id}`}
            >
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-200 text-sm tracking-wide">{r.name}</div>
                  <div className="flex items-center gap-2 mt-1">
                    {r.category && (
                      <span className="text-[9px] text-[#FFB800] uppercase font-semibold bg-[#FFB800]/10 px-1.5 py-0.5 rounded">
                        {r.category}
                      </span>
                    )}
                    {r.duration && (
                      <span className="text-[9px] text-slate-600 flex items-center gap-0.5">
                        <Clock data-icon-tone="neutral" size={8} /> {r.duration}
                      </span>
                    )}
                  </div>
                </div>
                {onRedeemReward && (
                  <button
                    onClick={() => onRedeemReward(r.id)}
                    className="px-3 py-1.5 bg-[#FFB800]/10 hover:bg-[#FFB800]/15 border border-[#FFB800]/20 hover:border-[#FFB800]/40 rounded-lg text-[10px] font-bold text-[#FFB800] uppercase tracking-wider transition-all cursor-pointer shrink-0"
                    data-testid={`button-redeem-reward-${r.id}`}
                  >
                    Redeem
                  </button>
                )}
              </div>
            </div>
          ))}

          {redeemedRewards.length > 0 && (
            <div className="pt-2">
              <div className="text-[9px] font-bold text-slate-700 uppercase tracking-widest pl-1 mb-1.5">Redeemed</div>
              {redeemedRewards.slice(0, 3).map((r: any) => (
                <div key={r.id} className="p-2 rounded-lg flex justify-between items-center opacity-40 mb-1">
                  <span className="text-xs text-[#FFB800]/60 line-through truncate">{r.name}</span>
                  <CheckCircle data-icon-tone="neutral" size={12} className="text-[#FFB800] shrink-0" />
                </div>
              ))}
            </div>
          )}

          {activeRewards.length === 0 && redeemedRewards.length === 0 && (
            <div className="text-center py-6">
              <Gift data-icon-tone="gold" size={20} className="text-[#FFB800]/40 mx-auto mb-2" />
              <div className="text-[10px] text-slate-700 uppercase tracking-wider">No rewards yet</div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes consequence-pulse {
          0%, 100% { opacity: 0.15; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}