import { useState } from "react";
import { Gift, Sparkles, Crown, Star, Package, Pencil, Check, Dices } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRewardChest, useRedeemReward, useUpdateReward, useRewards } from "@/lib/hooks";
import type { Reward } from "@shared/schema";

const CATEGORY_COLORS: Record<string, string> = {
  Pleasure: "bg-[#FF2A3C]/10 text-[#FF6B57] border-[#FF2A3C]/30",
  Freedom: "bg-slate-700/40 text-slate-300 border-slate-600/40",
  Pampering: "bg-[#FFB800]/10 text-[#FFB800] border-[#FFB800]/30",
  "Quality Time": "bg-[#FFB800]/10 text-[#FFB800] border-[#FFB800]/30",
  "Gifts & Treats": "bg-[#FFB800]/10 text-[#FFB800] border-[#FFB800]/30",
  "Power Exchange": "bg-[#FF2A3C]/10 text-[#FF6B57] border-[#FF2A3C]/30",
  Sensory: "bg-[#FF6B57]/10 text-[#FF6B57] border-[#FF6B57]/30",
  Intimacy: "bg-[#FF2A3C]/10 text-[#FF6B57] border-[#FF2A3C]/30",
  "Wager Prize": "bg-[#FFB800]/10 text-[#FFB800] border-[#FFB800]/30",
};

function VoucherCard({ reward }: { reward: Reward }) {
  const redeemMutation = useRedeemReward();
  const updateMutation = useUpdateReward();
  const [isEditing, setIsEditing] = useState(false);
  const [editDescription, setEditDescription] = useState(reward.description || "");

  const handleSave = () => {
    updateMutation.mutate(
      { id: reward.id, description: editDescription.trim() },
      { onSuccess: () => setIsEditing(false) }
    );
  };

  return (
    <div
      data-testid={`card-voucher-${reward.id}`}
      className="relative group bg-gradient-to-br from-[#1b1b20] via-[#141418] to-[#09090B] border-2 border-dashed border-[#FFB800]/40 rounded-2xl p-4 shadow-lg shadow-[#FFB800]/10 hover:shadow-[#FFB800]/15 hover:border-[#FFB800]/60 transition-all duration-300"
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#FFB800]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FFB800]/20 to-[#FFB800]/10 border border-[#FFB800]/30 flex items-center justify-center">
            <Dices data-icon-tone="gold" size={18} className="text-[#FFB800]" />
          </div>
          <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border bg-[#FFB800]/10 text-[#FFB800] border-[#FFB800]/30 flex items-center gap-1">
            <Sparkles data-icon-tone="ember" size={8} />
            VOUCHER
          </span>
        </div>
        <h3 className="text-sm font-bold text-[#F8F9FA] leading-snug mb-2">{reward.name}</h3>

        {isEditing ? (
          <div className="space-y-2 mb-3">
            <textarea
              data-testid={`input-voucher-description-${reward.id}`}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Write your prize here..."
              className="w-full bg-[#09090B] border border-white/10 rounded-lg px-3 py-2 text-xs text-[#F8F9FA] placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6B57] resize-none"
              rows={3}
              autoFocus
            />
            <div className="flex gap-2">
              <Button
                data-testid={`button-save-voucher-${reward.id}`}
                size="sm"
                disabled={updateMutation.isPending}
                onClick={handleSave}
                className="flex-1 bg-[#FF2A3C] hover:bg-[#FF6B57] text-[#F8F9FA] font-black text-[10px] uppercase tracking-widest h-7 rounded-lg"
              >
                <Check data-icon-tone="neutral" size={12} className="mr-1" />
                {updateMutation.isPending ? "Saving..." : "Save Prize"}
              </Button>
              <Button
                size="sm"
                onClick={() => { setIsEditing(false); setEditDescription(reward.description || ""); }}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] h-7 rounded-lg"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="mb-3">
            {reward.description && reward.description !== "Won wager — fill in your prize" ? (
              <div className="flex items-start gap-2">
              <p className="text-xs text-[#FFB800] flex-1 italic">"{reward.description}"</p>
                <button
                  data-testid={`button-edit-voucher-${reward.id}`}
                  onClick={() => setIsEditing(true)}
                  className="text-[#FF6B57]/60 hover:text-[#FF6B57] transition-colors cursor-pointer shrink-0"
                >
                  <Pencil data-icon-tone="neutral" size={12} />
                </button>
              </div>
            ) : (
              <button
                data-testid={`button-fill-voucher-${reward.id}`}
                onClick={() => setIsEditing(true)}
                className="w-full text-left px-3 py-2 bg-[#FFB800]/10 border border-dashed border-[#FFB800]/30 rounded-lg text-xs text-[#FFB800]/70 hover:text-[#FFB800] hover:border-[#FFB800]/50 transition-all cursor-pointer"
              >
                <Pencil data-icon-tone="neutral" size={10} className="inline mr-1.5" />
                Fill in your prize...
              </button>
            )}
          </div>
        )}

        <Button
          data-testid={`button-redeem-voucher-${reward.id}`}
          size="sm"
          disabled={redeemMutation.isPending}
          onClick={() => redeemMutation.mutate(reward.id)}
          className="w-full bg-gradient-to-r from-[#FF2A3C] to-[#FF6B57] hover:from-[#FF6B57] hover:to-[#FF2A3C] text-[#F8F9FA] font-black text-[10px] uppercase tracking-widest h-8 rounded-xl shadow-lg shadow-[#FF2A3C]/20 hover:shadow-[#FF2A3C]/30 transition-all duration-300"
        >
          <Sparkles data-icon-tone="ember" size={12} className="mr-1" />
          {redeemMutation.isPending ? "Redeeming..." : "Redeem Voucher"}
        </Button>
      </div>
    </div>
  );
}

function RewardCard({ reward }: { reward: Reward }) {
  const redeemMutation = useRedeemReward();
  const categoryStyle = CATEGORY_COLORS[reward.category || ""] || "bg-[#FFB800]/10 text-[#FFB800] border-[#FFB800]/30";

  if (reward.isVoucher) {
    return <VoucherCard reward={reward} />;
  }

  return (
    <div
      data-testid={`card-reward-chest-${reward.id}`}
      className="relative group bg-gradient-to-br from-[#1b1b20] via-[#141418] to-[#09090B] border border-white/10 rounded-2xl p-4 shadow-lg shadow-black/20 hover:shadow-[#FF6B57]/10 hover:border-[#FF6B57]/40 transition-all duration-300"
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#FF6B57]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FFB800]/15 to-[#FF6B57]/10 border border-[#FF6B57]/30 flex items-center justify-center">
            <Gift data-icon-tone="gold" size={18} className="text-[#FFB800]" />
          </div>
          {reward.category && (
            <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${categoryStyle}`}>
              {reward.category}
            </span>
          )}
        </div>
        <h3 className="text-sm font-bold text-[#F8F9FA] leading-snug mb-1">{reward.name}</h3>
        {reward.duration && (
          <p className="text-[10px] text-[#FF6B57]/80 mb-3">{reward.duration}</p>
        )}
        <Button
          data-testid={`button-redeem-reward-${reward.id}`}
          size="sm"
          disabled={redeemMutation.isPending}
          onClick={() => redeemMutation.mutate(reward.id)}
          className="w-full bg-gradient-to-r from-[#FF2A3C] to-[#FF6B57] hover:from-[#FF6B57] hover:to-[#FF2A3C] text-[#F8F9FA] font-black text-[10px] uppercase tracking-widest h-8 rounded-xl shadow-lg shadow-[#FF2A3C]/20 hover:shadow-[#FF2A3C]/30 transition-all duration-300"
        >
          <Sparkles data-icon-tone="ember" size={12} className="mr-1" />
          {redeemMutation.isPending ? "Redeeming..." : "Redeem"}
        </Button>
      </div>
    </div>
  );
}

export default function RewardChest() {
  const { data: chestRewards = [], isLoading } = useRewardChest();
  const { data: allRewards = [] } = useRewards();

  const vouchers = allRewards.filter((r: Reward) => r.isVoucher && !r.redeemedAt);
  const nonChestVouchers = vouchers.filter((v: Reward) => !chestRewards.find((cr: Reward) => cr.id === v.id));

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 pb-20" data-testid="view-reward-chest">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-[#FFB800]/15 to-[#FF6B57]/10 border border-[#FFB800]/30 mb-4 shadow-lg shadow-[#FFB800]/10">
          <Crown data-icon-tone="gold" size={36} className="text-[#FFB800]" />
        </div>
        <h2 className="text-2xl font-black text-[#FFB800] uppercase tracking-widest mb-1">
          Reward Chest
        </h2>
        <p className="text-xs text-zinc-400 font-bold uppercase tracking-wider">
          Claimed rewards ready to redeem
        </p>
        {chestRewards.length > 0 && (
          <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 bg-[#FFB800]/10 border border-[#FFB800]/30 rounded-full" data-testid="badge-chest-count">
            <Star data-icon-tone="gold" size={12} className="text-[#FFB800]" />
            <span className="text-xs font-black text-[#FFB800]">{chestRewards.length}</span>
            <span className="text-[10px] text-zinc-400 font-bold">
              {chestRewards.length === 1 ? "reward" : "rewards"}
            </span>
          </div>
        )}
      </div>

      {nonChestVouchers.length > 0 && (
        <div className="space-y-3" data-testid="section-vouchers">
          <h3 className="text-xs font-black text-[#FFB800] uppercase tracking-widest flex items-center gap-2">
            <Dices data-icon-tone="ember" size={14} />
            Wager Vouchers
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {nonChestVouchers.map((reward: Reward) => (
              <VoucherCard key={reward.id} reward={reward} />
            ))}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-[#FFB800]/30 border-t-[#FFB800] rounded-full animate-spin" />
        </div>
      ) : chestRewards.length === 0 && nonChestVouchers.length === 0 ? (
        <div className="text-center py-16" data-testid="empty-reward-chest">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-[#1b1b20] to-[#09090B] border border-white/10 mb-6 shadow-inner">
            <Package data-icon-tone="neutral" size={40} className="text-zinc-500" />
          </div>
          <h3 className="text-lg font-black text-zinc-500 uppercase tracking-wider mb-2">
            Chest Empty
          </h3>
          <p className="text-sm text-zinc-600 max-w-xs mx-auto">
            No rewards claimed yet. Claim rewards from your feed to store them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {chestRewards.map((reward: Reward) => (
            <RewardCard key={reward.id} reward={reward} />
          ))}
        </div>
      )}
    </div>
  );
}
