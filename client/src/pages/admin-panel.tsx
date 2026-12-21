import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/hooks";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import {
  Shield, Users, Eye, Gift, Crown, Settings, BarChart3,
  MessageSquare, Trash2, Plus, Award, ChevronDown, ChevronUp,
  ToggleLeft, ToggleRight, Send, Sparkles, Lock, Unlock
} from "lucide-react";
import TopicBadge from "@/components/topic-badge";
import { Button } from "@/components/ui/button";

const RARITY_COLORS: Record<string, string> = {
  common: "#a6a6ad",
  uncommon: "#FF6B57",
  rare: "#FF2A3C",
  epic: "#FF6B57",
  legendary: "#FFB800",
};

export default function AdminPanel() {
  const { data: user } = useAuth();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("controls");
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [newStickerForm, setNewStickerForm] = useState({ name: "", emoji: "", category: "general", rarity: "common", description: "" });
  const [newTrinketForm, setNewTrinketForm] = useState({ name: "", description: "", rarity: "common", imageEmoji: "", profileReward: "", profileRewardType: "border" });
  const [awardTarget, setAwardTarget] = useState("");
  const [showNewSticker, setShowNewSticker] = useState(false);
  const [showNewTrinket, setShowNewTrinket] = useState(false);
  const [stickerCatFilter, setStickerCatFilter] = useState("all");
  const [stickerRarityFilter, setStickerRarityFilter] = useState("all");
  const [trinketRarityFilter, setTrinketRarityFilter] = useState("all");
  const [awardMode, setAwardMode] = useState<"stickers" | "trinkets">("stickers");
  const [awardCatFilter, setAwardCatFilter] = useState("all");
  const [awardRarityFilter, setAwardRarityFilter] = useState("all");
  const [awardSearch, setAwardSearch] = useState("");
  const [awardMessage, setAwardMessage] = useState("");

  const { data: settings } = useQuery<{ restrictionsEnabled?: boolean; maintenanceMode?: boolean; globalMessage?: string | null }>({ queryKey: ["/api/admin/settings"], enabled: !!user?.isAdmin });
  const { data: allUsers } = useQuery({ queryKey: ["/api/admin/users"], enabled: !!user?.isAdmin });
  const { data: allSecrets } = useQuery({ queryKey: ["/api/admin/secrets"], enabled: !!user?.isAdmin });
  const { data: allWhispers } = useQuery({ queryKey: ["/api/admin/whispers"], enabled: !!user?.isAdmin });
  const { data: adminStickers } = useQuery({ queryKey: ["/api/admin/stickers"], enabled: !!user?.isAdmin });
  const { data: adminTrinkets } = useQuery({ queryKey: ["/api/admin/trinkets"], enabled: !!user?.isAdmin });
  const { data: activityStats } = useQuery({ queryKey: ["/api/admin/activity"], enabled: !!user?.isAdmin });

  const updateSettings = useMutation({
    mutationFn: (data: any) => apiRequest("PUT", "/api/admin/settings", data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] }),
  });

  const createSticker = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/admin/stickers", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/stickers"] }); setShowNewSticker(false); setNewStickerForm({ name: "", emoji: "", category: "general", rarity: "common", description: "" }); },
  });

  const deleteSticker = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/stickers/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/admin/stickers"] }),
  });

  const createTrinket = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/admin/trinkets", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/trinkets"] }); setShowNewTrinket(false); setNewTrinketForm({ name: "", description: "", rarity: "common", imageEmoji: "", profileReward: "", profileRewardType: "border" }); },
  });

  const deleteTrinket = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/trinkets/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/admin/trinkets"] }),
  });

  const awardSticker = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/admin/award-sticker", data),
    onSuccess: () => setAwardTarget(""),
  });

  const awardTrinket = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/admin/award-trinket", data),
    onSuccess: () => setAwardTarget(""),
  });

  const setLevelOverride = useMutation({
    mutationFn: ({ id, levelOverride }: { id: string; levelOverride: number | null }) =>
      apiRequest("PUT", `/api/admin/users/${id}/level-override`, { levelOverride }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] }),
  });

  if (!user?.isAdmin) {
    return (
      <div className="min-h-screen bg-[#030303] flex items-center justify-center">
        <div className="text-center">
          <Shield data-icon-tone="neutral" size={48} className="text-[#FF2A3C]/40 mx-auto mb-4" />
          <h1 className="text-xl font-black text-[#FF2A3C] uppercase tracking-wider">Access Denied</h1>
          <p className="text-slate-600 text-sm mt-2">Admin privileges required</p>
          <Button onClick={() => navigate("/")} className="mt-4 bg-[#FF2A3C]/10 border border-[#FF2A3C]/30 text-[#FF6B57] hover:bg-[#FF2A3C]/15 cursor-pointer">
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: "controls", label: "Controls", icon: Settings },
    { key: "users", label: "Users", icon: Users },
    { key: "surveillance", label: "Surveillance", icon: Eye },
    { key: "stickers", label: "Stickers", icon: Sparkles },
    { key: "trinkets", label: "Trinkets", icon: Crown },
    { key: "stats", label: "Stats", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-[#030303] text-slate-300">
      <div className="sticky top-0 z-50 bg-[#141418]/95 backdrop-blur-sm border-b border-[#FF2A3C]/20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield data-icon-tone="neutral" size={20} className="text-[#FF2A3C]" />
            <h1 className="text-sm font-black uppercase tracking-[0.2em] text-[#FF2A3C]" data-testid="admin-title">Master Admin</h1>
          </div>
          <Button onClick={() => navigate("/")} className="bg-transparent border border-white/10 text-slate-500 hover:text-white text-xs cursor-pointer">
            Dashboard
          </Button>
        </div>
        <div className="max-w-6xl mx-auto px-4 pb-2 flex gap-1 overflow-x-auto">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                data-testid={`admin-tab-${tab.key}`}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === tab.key
                    ? "bg-[#FF2A3C]/12 text-[#FF6B57] border border-[#FF2A3C]/30"
                    : "text-slate-600 hover:text-slate-400 border border-transparent"
                }`}
              >
                <Icon size={12} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {activeTab === "controls" && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#FF2A3C]/20 bg-[#141418] overflow-hidden">
              <div className="px-4 py-3 border-b border-[#FF2A3C]/10 bg-[#FF2A3C]/5">
                <h2 className="text-xs font-black uppercase tracking-wider text-[#FF6B57]">Global Controls</h2>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-black/40 border border-white/5">
                  <div>
                    <p className="text-sm font-bold text-white">Level Restrictions</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">When ON, features are gated by user level. When OFF, everything is free reign.</p>
                  </div>
                  <button
                    data-testid="toggle-restrictions"
                    onClick={() => updateSettings.mutate({ restrictionsEnabled: !settings?.restrictionsEnabled })}
                    className="cursor-pointer"
                  >
                    {settings?.restrictionsEnabled ? (
                      <ToggleRight data-icon-tone="neutral" size={36} className="text-[#FF2A3C]" />
                    ) : (
                      <ToggleLeft data-icon-tone="neutral" size={36} className="text-green-500" />
                    )}
                  </button>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-black/40 border border-white/5">
                  <div>
                    <p className="text-sm font-bold text-white">Maintenance Mode</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Restrict access to admin only</p>
                  </div>
                  <button
                    data-testid="toggle-maintenance"
                    onClick={() => updateSettings.mutate({ maintenanceMode: !settings?.maintenanceMode })}
                    className="cursor-pointer"
                  >
                    {settings?.maintenanceMode ? (
                      <ToggleRight data-icon-tone="neutral" size={36} className="text-[#FFB800]" />
                    ) : (
                      <ToggleLeft data-icon-tone="neutral" size={36} className="text-slate-600" />
                    )}
                  </button>
                </div>
                <div className="p-3 rounded-lg bg-black/40 border border-white/5">
                  <p className="text-sm font-bold text-white mb-2">Global Message</p>
                  <div className="flex gap-2">
                    <input
                      data-testid="global-message-input"
                      type="text"
                      value={settings?.globalMessage || ""}
                      onChange={(e) => updateSettings.mutate({ globalMessage: e.target.value })}
                      placeholder="Broadcast message to all users..."
                      className="flex-1 bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-700 outline-none focus:border-[#FF6B57]/40"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-700/30 bg-[#0a0a0a] overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-700/20 bg-slate-800/10">
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-400">All Users ({(allUsers as any[])?.length || 0})</h2>
              </div>
              <div className="divide-y divide-white/5">
                {(allUsers as any[])?.map((u: any) => (
                  <div key={u.id} className="p-3">
                    <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpandedUser(expandedUser === u.id ? null : u.id)}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black bg-[#FF2A3C]/10 text-[#FF6B57]">
                          {u.username?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">{u.username}</p>
                          <p className="text-[9px] text-slate-600">
                            {u.role.toUpperCase()} · Level {u.levelOverride || u.level} · {u.xp} XP
                            {u.isAdmin && <span className="ml-1 text-[#FF2A3C]">· ADMIN</span>}
                          </p>
                        </div>
                      </div>
                      {expandedUser === u.id ? <ChevronUp data-icon-tone="neutral" size={14} className="text-slate-600" /> : <ChevronDown data-icon-tone="neutral" size={14} className="text-slate-600" />}
                    </div>
                    {expandedUser === u.id && (
                      <div className="mt-3 pl-11 space-y-2">
                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <div className="bg-black/40 rounded p-2"><span className="text-slate-600">ID:</span> <span className="text-slate-400 break-all">{u.id}</span></div>
                          <div className="bg-black/40 rounded p-2"><span className="text-slate-600">Email:</span> <span className="text-slate-400">{u.email || "—"}</span></div>
                          <div className="bg-black/40 rounded p-2"><span className="text-slate-600">Partner ID:</span> <span className="text-slate-400 break-all">{u.partnerId || "—"}</span></div>
                          <div className="bg-black/40 rounded p-2"><span className="text-slate-600">Sticker Balance:</span> <span className="text-slate-400">{u.stickerBalance}</span></div>
                          <div className="bg-black/40 rounded p-2"><span className="text-slate-600">Joined:</span> <span className="text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</span></div>
                          <div className="bg-black/40 rounded p-2"><span className="text-slate-600">Locked Down:</span> <span className="text-slate-400">{u.lockedDown ? "Yes" : "No"}</span></div>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[10px] text-slate-600">Level Override:</span>
                          <select
                            data-testid={`level-override-${u.id}`}
                            value={u.levelOverride || ""}
                            onChange={(e) => setLevelOverride.mutate({ id: u.id, levelOverride: e.target.value ? parseInt(e.target.value) : null })}
                            className="bg-black/60 border border-white/10 rounded px-2 py-1 text-xs text-white outline-none cursor-pointer"
                          >
                            <option value="">Default (Level {u.level})</option>
                            {[1, 3, 5, 7, 10, 15, 20, 50, 99].map(l => (
                              <option key={l} value={l}>Force Level {l}</option>
                            ))}
                          </select>
                          <button
                            data-testid={`award-sticker-btn-${u.id}`}
                            onClick={() => setAwardTarget(awardTarget === u.id ? "" : u.id)}
                            className="flex items-center gap-1 px-2 py-1 bg-[#FFB800]/10 border border-[#FFB800]/30 rounded text-[10px] text-[#FFB800] hover:bg-[#FFB800]/20 cursor-pointer"
                          >
                            <Gift data-icon-tone="gold" size={10} /> Award
                          </button>
                        </div>
                        {awardTarget === u.id && (
                          <div className="mt-2 p-4 rounded-xl bg-[#141418] border border-[#FFB800]/30 space-y-3">
                            <div className="flex items-center justify-between">
                              <p className="text-[11px] font-black text-[#FFB800] uppercase tracking-wider">Award to {u.username}</p>
                              <div className="flex gap-1">
                                <button
                                  data-testid="award-mode-stickers"
                                  onClick={() => setAwardMode("stickers")}
                                  className={`px-3 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${awardMode === "stickers" ? "bg-[#FFB800]/10 text-[#FFB800] border border-[#FFB800]/40" : "bg-black/40 text-slate-500 border border-white/5 hover:text-slate-300"}`}
                                >
                                  Stickers ({(adminStickers as any[])?.length || 0})
                                </button>
                                <button
                                  data-testid="award-mode-trinkets"
                                  onClick={() => setAwardMode("trinkets")}
                                  className={`px-3 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${awardMode === "trinkets" ? "bg-[#FF6B57]/10 text-[#FF6B57] border border-[#FF6B57]/35" : "bg-black/40 text-slate-500 border border-white/5 hover:text-slate-300"}`}
                                >
                                  Trinkets ({(adminTrinkets as any[])?.length || 0})
                                </button>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2 items-center">
                              <input
                                data-testid="award-search"
                                value={awardSearch}
                                onChange={e => setAwardSearch(e.target.value)}
                                placeholder={`Search ${awardMode}...`}
                                className="flex-1 min-w-[120px] bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-[11px] text-white placeholder:text-slate-700 outline-none"
                              />
                              <select
                                data-testid="award-rarity-filter"
                                value={awardRarityFilter}
                                onChange={e => setAwardRarityFilter(e.target.value)}
                                className="bg-black/60 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] text-slate-400 outline-none cursor-pointer"
                              >
                                <option value="all">All Rarities</option>
                                {["common", "uncommon", "rare", "epic", "legendary"].map(r => <option key={r} value={r}>{r}</option>)}
                              </select>
                              {awardMode === "stickers" && (
                                <select
                                  data-testid="award-cat-filter"
                                  value={awardCatFilter}
                                  onChange={e => setAwardCatFilter(e.target.value)}
                                  className="bg-black/60 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] text-slate-400 outline-none cursor-pointer"
                                >
                                  <option value="all">All Categories</option>
                                  {["obedience", "discipline", "praise", "tasks", "intimacy", "endurance", "rituals", "attitude", "scenes", "communication", "special"].map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                              )}
                            </div>
                            {awardMode === "stickers" && (
                              <>
                                <input
                                  data-testid="award-sticker-message"
                                  value={awardMessage}
                                  onChange={e => setAwardMessage(e.target.value)}
                                  placeholder="Optional message with sticker..."
                                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-[11px] text-white placeholder:text-slate-700 outline-none"
                                />
                                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-1.5 max-h-[300px] overflow-y-auto pr-1">
                                  {(adminStickers as any[])
                                    ?.filter((s: any) =>
                                      (awardCatFilter === "all" || s.category === awardCatFilter) &&
                                      (awardRarityFilter === "all" || s.rarity === awardRarityFilter) &&
                                      (!awardSearch || s.name.toLowerCase().includes(awardSearch.toLowerCase()) || s.category.toLowerCase().includes(awardSearch.toLowerCase()))
                                    )
                                    .map((s: any) => (
                                      <button
                                        key={s.id}
                                        data-testid={`award-sticker-${s.id}`}
                                        onClick={() => {
                                          awardSticker.mutate({ userId: u.id, stickerType: s.name.toLowerCase().replace(/\s/g, "-"), message: awardMessage || `Awarded: ${s.name}` });
                                          setAwardMessage("");
                                        }}
                                        className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-left hover:scale-[1.02] transition-all cursor-pointer"
                                        style={{
                                          backgroundColor: (RARITY_COLORS[s.rarity] || "#94a3b8") + "10",
                                          border: `1px solid ${(RARITY_COLORS[s.rarity] || "#94a3b8")}20`,
                                        }}
                                        title={`${s.name} — ${s.rarity} · ${s.category}\n${s.description || ""}`}
                                      >
                                        <span className="text-lg">{s.emoji}</span>
                                        <div className="min-w-0 flex-1">
                                          <p className="text-[9px] font-bold text-white truncate">{s.name}</p>
                                          <p className="text-[8px] truncate" style={{ color: RARITY_COLORS[s.rarity] || "#94a3b8" }}>{s.rarity}</p>
                                        </div>
                                      </button>
                                    ))}
                                </div>
                              </>
                            )}
                            {awardMode === "trinkets" && (
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[300px] overflow-y-auto pr-1">
                                {(adminTrinkets as any[])
                                  ?.filter((t: any) =>
                                    (awardRarityFilter === "all" || t.rarity === awardRarityFilter) &&
                                    (!awardSearch || t.name.toLowerCase().includes(awardSearch.toLowerCase()) || (t.description || "").toLowerCase().includes(awardSearch.toLowerCase()))
                                  )
                                  .map((t: any) => {
                                    const rc = RARITY_COLORS[t.rarity] || "#94a3b8";
                                    return (
                                      <button
                                        key={t.id}
                                        data-testid={`award-trinket-${t.id}`}
                                        onClick={() => awardTrinket.mutate({ userId: u.id, trinketId: t.id })}
                                        className="flex items-center gap-2 p-2.5 rounded-xl text-left hover:scale-[1.02] transition-all cursor-pointer"
                                        style={{
                                          background: `linear-gradient(145deg, ${rc}15 0%, #0a0a0a 100%)`,
                                          border: `1px solid ${rc}30`,
                                          boxShadow: `0 4px 12px rgba(0,0,0,0.3), 0 0 8px ${rc}08`,
                                        }}
                                        title={`${t.name} — ${t.rarity}\n${t.description || ""}\nEffect: ${t.profileRewardType} → ${t.profileReward}`}
                                      >
                                        <div
                                          className="w-10 h-10 flex items-center justify-center rounded-lg shrink-0"
                                          style={{
                                            background: `linear-gradient(180deg, ${rc}20 0%, ${rc}05 100%)`,
                                            border: `1.5px solid ${rc}40`,
                                            boxShadow: `inset 0 1px 3px rgba(255,255,255,0.08), inset 0 -1px 3px rgba(0,0,0,0.3), 0 2px 6px rgba(0,0,0,0.3)`,
                                            transform: "perspective(150px) rotateX(4deg)",
                                          }}
                                        >
                                          <span className="text-xl" style={{ filter: `drop-shadow(0 1px 3px ${rc}40)` }}>{t.imageEmoji}</span>
                                        </div>
                                        <div className="min-w-0 flex-1">
                                          <p className="text-[10px] font-bold text-white truncate">{t.name}</p>
                                          <p className="text-[8px] font-bold uppercase" style={{ color: rc }}>{t.rarity}</p>
                                          <p className="text-[8px] text-slate-600 truncate">{t.profileRewardType}: {t.profileReward}</p>
                                        </div>
                                      </button>
                                    );
                                  })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "surveillance" && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-700/30 bg-[#0a0a0a] overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-700/20 bg-slate-800/10">
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-400">All Secrets ({(allSecrets as any[])?.length || 0})</h2>
              </div>
              <div className="max-h-[400px] overflow-y-auto divide-y divide-white/5">
                {(allSecrets as any[])?.map((s: any) => (
                  <div key={s.id} className="p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-bold text-slate-600 uppercase">{s.createdAsRole}</span>
                      <span className="text-[9px] text-slate-700">{new Date(s.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-slate-300">{s.content}</p>
                    <p className="text-[9px] text-slate-700 mt-1">User: {s.userId} · Revealed: {s.revealed ? "Yes" : "No"}</p>
                  </div>
                ))}
                {!(allSecrets as any[])?.length && <p className="p-4 text-center text-slate-700 text-xs">No secrets found</p>}
              </div>
            </div>
            <div className="rounded-xl border border-slate-700/30 bg-[#0a0a0a] overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-700/20 bg-slate-800/10">
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-400">All Whispers ({(allWhispers as any[])?.length || 0})</h2>
              </div>
              <div className="max-h-[400px] overflow-y-auto divide-y divide-white/5">
                {(allWhispers as any[])?.map((w: any) => (
                  <div key={w.id} className="p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-bold text-slate-600">{w.senderRole?.toUpperCase()}</span>
                      <span className="text-[9px] text-slate-700">{new Date(w.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-slate-300">{w.content}</p>
                    <p className="text-[9px] text-slate-700 mt-1">From: {w.senderId} → To: {w.recipientId}</p>
                  </div>
                ))}
                {!(allWhispers as any[])?.length && <p className="p-4 text-center text-slate-700 text-xs">No whispers found</p>}
              </div>
            </div>
          </div>
        )}

        {activeTab === "stickers" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black uppercase tracking-wider text-[#FFB800]">Sticker Library ({(adminStickers as any[])?.length || 0})</h2>
              <button
                data-testid="add-sticker-btn"
                onClick={() => setShowNewSticker(!showNewSticker)}
                className="flex items-center gap-1 px-3 py-1.5 bg-[#FFB800]/10 border border-[#FFB800]/30 rounded-lg text-[10px] font-bold text-[#FFB800] hover:bg-[#FFB800]/20 cursor-pointer"
              >
                <Plus data-icon-tone="neutral" size={12} /> Add Sticker
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <select value={stickerCatFilter} onChange={e => setStickerCatFilter(e.target.value)} className="bg-black/60 border border-[#FFB800]/20 rounded-lg px-2 py-1 text-[10px] text-[#FFB800] outline-none cursor-pointer">
                <option value="all">All Categories</option>
                {["obedience", "discipline", "praise", "tasks", "intimacy", "endurance", "rituals", "attitude", "scenes", "communication", "special"].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={stickerRarityFilter} onChange={e => setStickerRarityFilter(e.target.value)} className="bg-black/60 border border-[#FFB800]/20 rounded-lg px-2 py-1 text-[10px] text-[#FFB800] outline-none cursor-pointer">
                <option value="all">All Rarities</option>
                {["common", "uncommon", "rare", "epic", "legendary"].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            {showNewSticker && (
              <div className="rounded-xl border border-[#FFB800]/20 bg-[#141418] p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input value={newStickerForm.name} onChange={e => setNewStickerForm(f => ({ ...f, name: e.target.value }))} placeholder="Name" className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-700 outline-none" />
                  <input value={newStickerForm.emoji} onChange={e => setNewStickerForm(f => ({ ...f, emoji: e.target.value }))} placeholder="Emoji" className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-700 outline-none" />
                  <select value={newStickerForm.category} onChange={e => setNewStickerForm(f => ({ ...f, category: e.target.value }))} className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none cursor-pointer">
                    {["general", "obedience", "discipline", "praise", "tasks", "intimacy", "endurance", "rituals", "attitude", "scenes", "communication", "special"].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select value={newStickerForm.rarity} onChange={e => setNewStickerForm(f => ({ ...f, rarity: e.target.value }))} className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none cursor-pointer">
                    {["common", "uncommon", "rare", "epic", "legendary"].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <input value={newStickerForm.description} onChange={e => setNewStickerForm(f => ({ ...f, description: e.target.value }))} placeholder="Description" className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-700 outline-none" />
                <Button onClick={() => createSticker.mutate(newStickerForm)} disabled={!newStickerForm.name || !newStickerForm.emoji} className="bg-[#FF2A3C] text-[#F8F9FA] hover:bg-[#FF6B57] cursor-pointer">
                  Create Sticker
                </Button>
              </div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {(adminStickers as any[])?.filter((s: any) => (stickerCatFilter === "all" || s.category === stickerCatFilter) && (stickerRarityFilter === "all" || s.rarity === stickerRarityFilter)).map((s: any) => (
                <div key={s.id} className="rounded-xl border bg-[#0a0a0a] p-3 relative group" style={{ borderColor: RARITY_COLORS[s.rarity] + "30" }}>
                    <button onClick={() => deleteSticker.mutate(s.id)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"><Trash2 data-icon-tone="crimson" size={12} className="text-[#FF2A3C]/60 hover:text-[#FF2A3C]" /></button>
                  <div className="text-2xl mb-1">{s.emoji}</div>
                  <p className="text-xs font-bold text-white">{s.name}</p>
                  <div className="text-[9px] mt-0.5 flex items-center gap-1.5">
                    <span style={{ color: RARITY_COLORS[s.rarity] }}>{s.rarity}</span>
                    <span className="text-slate-500">·</span>
                    <TopicBadge category={s.category}>{s.category}</TopicBadge>
                  </div>
                  {s.description && <p className="text-[9px] text-slate-600 mt-1">{s.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "trinkets" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black uppercase tracking-wider text-[#FF6B57]">Trinket Library ({(adminTrinkets as any[])?.length || 0})</h2>
              <button
                data-testid="add-trinket-btn"
                onClick={() => setShowNewTrinket(!showNewTrinket)}
                className="flex items-center gap-1 px-3 py-1.5 bg-[#FF6B57]/10 border border-[#FF6B57]/30 rounded-lg text-[10px] font-bold text-[#FF6B57] hover:bg-[#FF6B57]/20 cursor-pointer"
              >
                <Plus data-icon-tone="neutral" size={12} /> Add Trinket
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <select value={trinketRarityFilter} onChange={e => setTrinketRarityFilter(e.target.value)} className="bg-black/60 border border-[#FF6B57]/20 rounded-lg px-2 py-1 text-[10px] text-[#FF6B57] outline-none cursor-pointer">
                <option value="all">All Rarities</option>
                {["common", "uncommon", "rare", "epic", "legendary"].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            {showNewTrinket && (
              <div className="rounded-xl border border-[#FF6B57]/20 bg-[#141418] p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input value={newTrinketForm.name} onChange={e => setNewTrinketForm(f => ({ ...f, name: e.target.value }))} placeholder="Name" className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-700 outline-none" />
                  <input value={newTrinketForm.imageEmoji} onChange={e => setNewTrinketForm(f => ({ ...f, imageEmoji: e.target.value }))} placeholder="Emoji icon" className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-700 outline-none" />
                  <select value={newTrinketForm.rarity} onChange={e => setNewTrinketForm(f => ({ ...f, rarity: e.target.value }))} className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none cursor-pointer">
                    {["common", "uncommon", "rare", "epic", "legendary"].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <select value={newTrinketForm.profileRewardType} onChange={e => setNewTrinketForm(f => ({ ...f, profileRewardType: e.target.value }))} className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none cursor-pointer">
                    <option value="border">Border Effect</option>
                    <option value="badge">Profile Badge</option>
                    <option value="nameColor">Name Color</option>
                    <option value="glow">Profile Glow</option>
                  </select>
                </div>
                <input value={newTrinketForm.description} onChange={e => setNewTrinketForm(f => ({ ...f, description: e.target.value }))} placeholder="Description" className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-700 outline-none" />
                <input value={newTrinketForm.profileReward} onChange={e => setNewTrinketForm(f => ({ ...f, profileReward: e.target.value }))} placeholder="Profile reward description" className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-700 outline-none" />
                <Button onClick={() => createTrinket.mutate(newTrinketForm)} disabled={!newTrinketForm.name || !newTrinketForm.imageEmoji} className="bg-[#FF2A3C] text-[#F8F9FA] hover:bg-[#FF6B57] cursor-pointer">
                  Create Trinket
                </Button>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {(adminTrinkets as any[])?.filter((t: any) => trinketRarityFilter === "all" || t.rarity === trinketRarityFilter).map((t: any) => {
                const rc = RARITY_COLORS[t.rarity] || "#94a3b8";
                const isLeg = t.rarity === "legendary";
                const isEpic = t.rarity === "epic";
                const rewardLabel = t.profileRewardType === "border" ? "Border" : t.profileRewardType === "badge" ? "Badge" : t.profileRewardType === "glow" ? "Glow" : t.profileRewardType === "nameColor" ? "Name Color" : "Effect";
                return (
                  <div
                    key={t.id}
                    className="relative group rounded-xl overflow-hidden"
                    style={{
                      background: `linear-gradient(145deg, ${rc}12 0%, #0a0a0a 40%, #050505 100%)`,
                      border: `1px solid ${rc}40`,
                      boxShadow: `0 8px 24px rgba(0,0,0,0.5), 0 0 20px ${rc}10, inset 0 1px 0 rgba(255,255,255,0.05)`,
                    }}
                  >
                    {isLeg && <div className="absolute inset-0 pointer-events-none" style={{ background: `conic-gradient(from 0deg, transparent, ${rc}08, transparent, ${rc}06, transparent)`, animation: "spin 8s linear infinite" }} />}
                    <button onClick={() => deleteTrinket.mutate(t.id)} className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-20"><Trash2 data-icon-tone="crimson" size={12} className="text-[#FF2A3C]/60 hover:text-[#FF2A3C]" /></button>
                    <div className="relative z-10 p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className="relative w-14 h-14 flex items-center justify-center rounded-lg"
                          style={{
                            background: `linear-gradient(180deg, ${rc}25 0%, ${rc}08 100%)`,
                            border: `2px solid ${rc}50`,
                            boxShadow: `
                              0 4px 12px rgba(0,0,0,0.4),
                              0 2px 4px rgba(0,0,0,0.3),
                              inset 0 2px 4px rgba(255,255,255,0.1),
                              inset 0 -2px 4px rgba(0,0,0,0.3),
                              0 0 16px ${rc}20
                            `,
                            transform: "perspective(200px) rotateX(5deg)",
                          }}
                        >
                          <span className="text-3xl drop-shadow-lg" style={{ filter: `drop-shadow(0 2px 4px ${rc}40)` }}>{t.imageEmoji}</span>
                          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full" style={{ background: `radial-gradient(ellipse, ${rc}30, transparent)` }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-black text-white truncate">{t.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full" style={{ color: rc, backgroundColor: rc + "15", border: `1px solid ${rc}25` }}>
                              {t.rarity}
                            </span>
                            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-600">{rewardLabel}</span>
                          </div>
                        </div>
                      </div>
                      {t.description && <p className="text-[10px] text-slate-500 leading-relaxed">{t.description}</p>}
                      {t.profileReward && (
                        <div className="mt-2.5 pt-2 border-t flex items-center gap-1.5" style={{ borderColor: rc + "15" }}>
                          <Award data-icon-tone="gold" size={10} style={{ color: rc }} />
                          <span className="text-[9px] font-bold" style={{ color: rc + "cc" }}>{t.profileReward}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "stats" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Total Users", value: (activityStats as any)?.totalUsers || 0, color: "#FF2A3C" },
                { label: "Active Pairs", value: Math.floor(((activityStats as any)?.activeUsers || 0) / 2), color: "#FFB800" },
                { label: "Total XP", value: (activityStats as any)?.totalXp || 0, color: "#FF6B57" },
                { label: "Avg Level", value: (activityStats as any)?.averageLevel || 1, color: "#FF6B57" },
              ].map(stat => (
                <div key={stat.label} className="rounded-xl border bg-[#0a0a0a] p-4" style={{ borderColor: stat.color + "30" }}>
                  <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: stat.color + "80" }}>{stat.label}</p>
                  <p className="text-2xl font-black text-white mt-1">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
