import { useState, useEffect, useMemo, useCallback, useRef, type TouchEvent as ReactTouchEvent } from "react";
import {
  AlertTriangle, Bell, CheckCircle, Clock, Gift, Gavel,
  MessageSquare, Siren, Target, Zap, X, Send, Sparkles,
  Flame, Shield, Eye, ChevronDown, ChevronUp,
  FileSignature, RotateCcw, ListChecks, TrendingUp,
  CircleDot, Timer, ShieldAlert, Lock, Unlock,
  SendHorizonal, Plus, Crown, Crosshair,
  Award, Star, Heart, Camera, Dices, BookOpen, Film,
  RefreshCw, Sliders, Play, Hand, Layers, Hourglass, GraduationCap, BarChart3,
  HeartPulse, HeartHandshake, ChevronRight, Search, Pin, Trash2, Pencil,
  ArrowUp, ArrowDown, Minus, Square, CheckSquare,
  Maximize2, Minimize2, RectangleHorizontal, SquareIcon, GripVertical
} from "lucide-react";
import TopicBadge from "@/components/topic-badge";
import { Link as WouterLink } from "wouter";
import { Switch } from "@/components/ui/switch";
import { FeatureDrawer } from "@/components/feature-drawer";
import { Button } from "@/components/ui/button";
import { SexyIcon } from "@/components/sexy-icon";
import { UniversalCreator } from "@/components/universal-creator";
import { feedbackComplete, feedbackUrgent, feedbackDelete, feedbackTap, feedbackPunishment, feedbackReward } from "@/lib/feedback";
import { useAuth } from "@/lib/hooks";
import { PracticeSigil, type PracticeMark } from "@/components/practice-atlas";

function MaskIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M2 12c0-3 2.5-7 10-7s10 4 10 7c0 2-1.5 4-4 4-1.5 0-2.5-.5-3.5-1.5C13.5 13.5 12.5 13 12 13s-1.5.5-2.5 1.5C8.5 15.5 7.5 16 6 16c-2.5 0-4-2-4-4z" />
      <circle cx="8" cy="11" r="1.5" fill="currentColor" />
      <circle cx="16" cy="11" r="1.5" fill="currentColor" />
    </svg>
  );
}

export type FeedItemType =
  | "demand" | "command" | "accusation" | "task"
  | "punishment" | "reward" | "dare" | "checkin_review"
  | "notification" | "ritual"
  | "journal" | "play_session" | "countdown_event" | "wager"
  | "devotion" | "secret" | "conflict" | "rating"
  | "permission_request" | "desired_change" | "limit"
  | "achievement" | "sticker_received" | "partner_activity";

export interface FeedItem {
  id: string;
  type: FeedItemType;
  title: string;
  description?: string;
  urgent?: boolean;
  countdown?: number;
  createdAt?: string | Date;
  data?: any;
}

export interface StickerItem {
  id: string;
  stickerType: string;
  message?: string | null;
  senderId?: string;
  recipientId?: string;
  createdAsRole?: string;
  createdAt?: string | Date | null;
}

export interface FeatureSetting {
  featureKey: string;
  enabled: boolean;
}

export interface UserStatsData {
  xp: number;
  level: number;
  badges?: number;
  activeTimers?: number;
}

export interface ActivityEntry {
  id: string;
  action: string;
  detail?: string;
  userId?: string;
  createdAt: string | Date;
}

export interface TrendData {
  completionTrend?: number[];
  taskTrend?: number[];
  orderTrend?: number[];
  ritualTrend?: number[];
}

interface CommandProtocolsProps {
  role: "dom" | "sub";
  feedItems: FeedItem[];
  standingOrders: any[];
  rituals: any[];
  tasks: any[];
  onAction: (itemId: string, action: string, payload?: any) => void;
  onAssignTask: (text: string) => void;
  onQuickCommand?: (text: string) => void;
  onDemandTimer?: (message: string, durationMinutes: number) => void;
  onToggleLockdown?: (locked: boolean) => void;
  partnerStats?: { complianceRate: number; level: number; xp: number };
  partnerPresence?: { online: boolean; lastSeen: string | null };
  partnerName?: string;
  lockdownStatus?: boolean;
  enforcementLevel?: number;
  isAssigning?: boolean;
  stickers?: StickerItem[];
  onSendSticker?: (stickerType: string, message?: string) => void;
  featureSettings?: FeatureSetting[];
  onToggleFeature?: (featureKey: string, enabled: boolean) => void;
  userStats?: UserStatsData;
  onCrisisMode?: (active: boolean) => void;
  onLaunchOverlay?: (overlay: "live-session" | "interrogation" | "confession-booth" | "aftercare" | "autodom" | "whisper-chamber") => void;
  onCreate?: (type: string, data: Record<string, any>) => void;
  onDelete?: (type: string, id: string) => void;
  onEdit?: (type: string, id: string, data: Record<string, any>) => void;
  recentActivity?: ActivityEntry[];
  trendData?: TrendData;
  activeSimulation?: any;
  userLevel?: number;
  onNavigate?: (target: string) => void;
}

const TYPE_CONFIG: Record<string, { color: string; borderColor: string; bgColor: string; glowColor: string; icon: any; label: string; priority: number; iconBg: string; pillBg: string }> = {
  demand: { color: "text-[#FF2A3C]", borderColor: "border-l-[#FF2A3C]", bgColor: "from-[#FF2A3C]/15 to-[#141418]/20", glowColor: "shadow-[#FF2A3C]/15", icon: Siren, label: "DEMAND", priority: 0, iconBg: "bg-[#FF2A3C]/15", pillBg: "bg-[#FF2A3C]/15 text-[#FF6B57]" },
  command: { color: "text-[#FF2A3C]", borderColor: "border-l-[#FF2A3C]", bgColor: "from-[#FF2A3C]/13 to-[#141418]/20", glowColor: "shadow-[#FF2A3C]/12", icon: Zap, label: "ORDER", priority: 1, iconBg: "bg-[#FF2A3C]/12", pillBg: "bg-[#FF2A3C]/15 text-[#FF6B57]" },
  accusation: { color: "text-[#FF6B57]", borderColor: "border-l-[#FF2A3C]", bgColor: "from-[#FF2A3C]/12 to-[#141418]/20", glowColor: "shadow-[#FF2A3C]/12", icon: AlertTriangle, label: "ACCUSATION", priority: 2, iconBg: "bg-[#FF2A3C]/12", pillBg: "bg-[#FF2A3C]/15 text-[#FF6B57]" },
  checkin_review: { color: "text-slate-300", borderColor: "border-l-[#FF6B57]", bgColor: "from-[#FF6B57]/10 to-[#141418]/20", glowColor: "shadow-[#FF6B57]/10", icon: MessageSquare, label: "CHECK-IN", priority: 3, iconBg: "bg-[#FF6B57]/10", pillBg: "bg-[#FF6B57]/10 text-[#FF6B57]" },
  task: { color: "text-[#FF6B57]", borderColor: "border-l-[#FF2A3C]", bgColor: "from-[#FF2A3C]/10 to-[#141418]/20", glowColor: "shadow-[#FF2A3C]/10", icon: Target, label: "DIRECTIVE", priority: 4, iconBg: "bg-[#FF2A3C]/10", pillBg: "bg-[#FF2A3C]/12 text-[#FF6B57]" },
  partner_activity: { color: "text-[#FF6B57]", borderColor: "border-l-[#FF6B57]", bgColor: "from-[#FF6B57]/10 to-[#141418]/20", glowColor: "shadow-[#FF6B57]/10", icon: MaskIcon as any, label: "PARTNER", priority: 2, iconBg: "bg-[#FF6B57]/10", pillBg: "bg-[#FF6B57]/10 text-[#FF6B57]" },
  ritual: { color: "text-[#FF6B57]", borderColor: "border-l-[#FF6B57]", bgColor: "from-[#FF6B57]/10 to-[#141418]/20", glowColor: "shadow-[#FF6B57]/10", icon: RotateCcw, label: "RITUAL", priority: 6, iconBg: "bg-[#FF6B57]/10", pillBg: "bg-[#FF6B57]/10 text-[#FF6B57]" },
  punishment: { color: "text-[#FF2A3C]", borderColor: "border-l-[#FF2A3C]", bgColor: "from-[#FF2A3C]/12 to-[#141418]/20", glowColor: "shadow-[#FF2A3C]/12", icon: Gavel, label: "PUNISHMENT", priority: 7, iconBg: "bg-[#FF2A3C]/12", pillBg: "bg-[#FF2A3C]/15 text-[#FF6B57]" },
  reward: { color: "text-[#FFB800]", borderColor: "border-l-[#FFB800]", bgColor: "from-[#FFB800]/10 to-[#141418]/20", glowColor: "shadow-[#FFB800]/10", icon: Gift, label: "REWARD", priority: 8, iconBg: "bg-[#FFB800]/10", pillBg: "bg-[#FFB800]/10 text-[#FFB800]" },
  dare: { color: "text-[#FF6B57]", borderColor: "border-l-[#FF2A3C]", bgColor: "from-[#FF6B57]/10 to-[#141418]/20", glowColor: "shadow-[#FF6B57]/10", icon: Sparkles, label: "DARE", priority: 9, iconBg: "bg-[#FF6B57]/10", pillBg: "bg-[#FF6B57]/10 text-[#FF6B57]" },
  notification: { color: "text-slate-400", borderColor: "border-l-slate-500", bgColor: "from-slate-900/30 to-[#141418]/20", glowColor: "shadow-slate-700/5", icon: Bell, label: "INFO", priority: 10, iconBg: "bg-slate-800/30", pillBg: "bg-slate-500/10 text-slate-400" },
  journal: { color: "text-[#FF6B57]", borderColor: "border-l-[#FF6B57]", bgColor: "from-[#FF6B57]/8 to-[#141418]/20", glowColor: "shadow-[#FF6B57]/8", icon: BookOpen, label: "JOURNAL", priority: 11, iconBg: "bg-[#FF6B57]/8", pillBg: "bg-[#FF6B57]/10 text-[#FF6B57]" },
  play_session: { color: "text-[#FF6B57]", borderColor: "border-l-[#FF6B57]", bgColor: "from-[#FF6B57]/10 to-[#141418]/20", glowColor: "shadow-[#FF6B57]/10", icon: Play, label: "SESSION", priority: 12, iconBg: "bg-[#FF6B57]/10", pillBg: "bg-[#FF6B57]/10 text-[#FF6B57]" },
  countdown_event: { color: "text-[#FF6B57]", borderColor: "border-l-[#FF6B57]", bgColor: "from-[#FF6B57]/8 to-[#141418]/20", glowColor: "shadow-[#FF6B57]/8", icon: Timer, label: "COUNTDOWN", priority: 13, iconBg: "bg-[#FF6B57]/8", pillBg: "bg-[#FF6B57]/10 text-[#FF6B57]" },
  wager: { color: "text-[#FFB800]", borderColor: "border-l-[#FFB800]", bgColor: "from-[#FFB800]/8 to-[#141418]/20", glowColor: "shadow-[#FFB800]/8", icon: Dices, label: "WAGER", priority: 14, iconBg: "bg-[#FFB800]/8", pillBg: "bg-[#FFB800]/10 text-[#FFB800]" },
  devotion: { color: "text-[#FF6B57]", borderColor: "border-l-[#FF6B57]", bgColor: "from-[#FF6B57]/8 to-[#141418]/20", glowColor: "shadow-[#FF6B57]/8", icon: Heart, label: "DEVOTION", priority: 15, iconBg: "bg-[#FF6B57]/8", pillBg: "bg-[#FF6B57]/10 text-[#FF6B57]" },
  secret: { color: "text-slate-300", borderColor: "border-l-slate-400", bgColor: "from-slate-900/25 to-[#141418]/20", glowColor: "shadow-slate-600/10", icon: Eye, label: "SECRET", priority: 16, iconBg: "bg-slate-800/35", pillBg: "bg-slate-500/15 text-slate-300" },
  conflict: { color: "text-[#FF2A3C]", borderColor: "border-l-[#FF2A3C]", bgColor: "from-[#FF2A3C]/8 to-[#141418]/20", glowColor: "shadow-[#FF2A3C]/8", icon: AlertTriangle, label: "CONFLICT", priority: 17, iconBg: "bg-[#FF2A3C]/8", pillBg: "bg-[#FF2A3C]/12 text-[#FF6B57]" },
  rating: { color: "text-[#FFB800]", borderColor: "border-l-[#FFB800]", bgColor: "from-[#FFB800]/8 to-[#141418]/20", glowColor: "shadow-[#FFB800]/8", icon: Star, label: "RATING", priority: 18, iconBg: "bg-[#FFB800]/8", pillBg: "bg-[#FFB800]/10 text-[#FFB800]" },
  permission_request: { color: "text-slate-300", borderColor: "border-l-slate-400", bgColor: "from-slate-900/25 to-[#141418]/20", glowColor: "shadow-slate-600/10", icon: Hand, label: "PERMISSION", priority: 19, iconBg: "bg-slate-800/30", pillBg: "bg-slate-500/15 text-slate-300" },
  desired_change: { color: "text-[#FF6B57]", borderColor: "border-l-[#FF6B57]", bgColor: "from-[#FF6B57]/8 to-[#141418]/20", glowColor: "shadow-[#FF6B57]/8", icon: Target, label: "CHANGE", priority: 20, iconBg: "bg-[#FF6B57]/8", pillBg: "bg-[#FF6B57]/10 text-[#FF6B57]" },
  limit: { color: "text-slate-300", borderColor: "border-l-slate-400", bgColor: "from-slate-900/30 to-[#141418]/20", glowColor: "shadow-slate-500/10", icon: Shield, label: "LIMIT", priority: 21, iconBg: "bg-slate-800/35", pillBg: "bg-slate-500/15 text-slate-300" },
  achievement: { color: "text-[#FFB800]", borderColor: "border-l-[#FFB800]", bgColor: "from-[#FFB800]/10 to-[#141418]/20", glowColor: "shadow-[#FFB800]/10", icon: Award, label: "ACHIEVEMENT", priority: 22, iconBg: "bg-[#FFB800]/10", pillBg: "bg-[#FFB800]/10 text-[#FFB800]" },
  sticker_received: { color: "text-[#FFB800]", borderColor: "border-l-[#FFB800]", bgColor: "from-[#FFB800]/8 to-[#141418]/20", glowColor: "shadow-[#FFB800]/8", icon: Sparkles, label: "STICKER", priority: 23, iconBg: "bg-[#FFB800]/8", pillBg: "bg-[#FFB800]/10 text-[#FFB800]" },
};

const FILTER_OPTIONS = [
  { key: "all", label: "All", icon: Eye },
  { key: "urgent", label: "Urgent", icon: Flame, types: ["demand", "command", "accusation"] },
  { key: "protocols", label: "Directives", icon: ListChecks, types: ["task", "ritual"] },
  { key: "partner", label: "Partner", icon: Eye, types: ["partner_activity", "checkin_review"] },
  { key: "connection", label: "Connection", icon: Heart, types: ["devotion", "conflict", "rating", "achievement", "sticker_received"] },
  { key: "structure", label: "Structure", icon: Shield, types: ["permission_request", "desired_change", "limit", "countdown_event"] },
  { key: "journal", label: "Journal", icon: BookOpen, types: ["journal"] },
];

type WindowSize = "compact" | "standard" | "tall" | "wide" | "large";

const SIZE_PRESETS: Record<WindowSize, { colSpan: number; rowSpan: number; maxH: number; label: string }> = {
  compact:  { colSpan: 1, rowSpan: 1, maxH: 200, label: "Compact" },
  standard: { colSpan: 1, rowSpan: 2, maxH: 280, label: "Standard" },
  tall:     { colSpan: 1, rowSpan: 3, maxH: 420, label: "Tall" },
  wide:     { colSpan: 2, rowSpan: 1, maxH: 220, label: "Wide" },
  large:    { colSpan: 2, rowSpan: 2, maxH: 360, label: "Large" },
};

const SIZE_CYCLE: WindowSize[] = ["compact", "standard", "tall", "wide", "large"];

const WINDOW_CONFIG_BASE = [
  { key: "urgent", label: "URGENT", icon: Flame, types: ["demand", "command", "accusation"], defaultSize: "large" as WindowSize, borderColor: "#FF2A3C", glowColor: "rgba(255,42,60,0.18)", bgFrom: "rgba(255,42,60,0.12)", headerBg: "rgba(255,42,60,0.1)" },
  { key: "directives", label: "DIRECTIVES", icon: Target, types: ["task"], defaultSize: "standard" as WindowSize, borderColor: "#FF2A3C", glowColor: "rgba(255,42,60,0.12)", bgFrom: "rgba(255,42,60,0.08)", headerBg: "rgba(255,42,60,0.08)" },
  { key: "partner", label: "PARTNER WATCH", icon: Eye, types: ["partner_activity", "checkin_review"], defaultSize: "standard" as WindowSize, borderColor: "#FF6B57", glowColor: "rgba(255,107,87,0.12)", bgFrom: "rgba(255,107,87,0.08)", headerBg: "rgba(255,107,87,0.08)" },
  { key: "connection", label: "CONNECTION", icon: Heart, types: ["devotion", "conflict", "rating", "achievement", "sticker_received"], defaultSize: "standard" as WindowSize, borderColor: "#FF6B57", glowColor: "rgba(255,107,87,0.12)", bgFrom: "rgba(255,107,87,0.07)", headerBg: "rgba(255,107,87,0.07)" },
  { key: "structure", label: "STRUCTURE", icon: Shield, types: ["permission_request", "desired_change", "limit", "countdown_event"], defaultSize: "compact" as WindowSize, borderColor: "#FF6B57", glowColor: "rgba(255,107,87,0.08)", bgFrom: "rgba(255,107,87,0.06)", headerBg: "rgba(255,107,87,0.06)" },
  { key: "journal", label: "JOURNAL", icon: BookOpen, types: ["journal"], defaultSize: "standard" as WindowSize, borderColor: "#FF6B57", glowColor: "rgba(255,107,87,0.1)", bgFrom: "rgba(255,107,87,0.06)", headerBg: "rgba(255,107,87,0.06)" },
];

const VALID_WINDOW_KEYS = new Set(WINDOW_CONFIG_BASE.map(w => w.key));

function loadWindowSizes(): Record<string, WindowSize> {
  try {
    const stored = localStorage.getItem("cc-window-sizes");
    if (!stored) return {};
    const parsed = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const validated: Record<string, WindowSize> = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (VALID_WINDOW_KEYS.has(key) && SIZE_CYCLE.includes(val as WindowSize)) {
        validated[key] = val as WindowSize;
      }
    }
    return validated;
  } catch {
    return {};
  }
}

function saveWindowSizes(sizes: Record<string, WindowSize>) {
  localStorage.setItem("cc-window-sizes", JSON.stringify(sizes));
}

function loadWindowOrder(): string[] | null {
  try {
    const stored = localStorage.getItem("cc-window-order");
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return null;
    const validKeys = parsed.filter((k: unknown) => typeof k === "string" && VALID_WINDOW_KEYS.has(k));
    const seen = new Set<string>();
    const deduped = validKeys.filter((k: string) => { if (seen.has(k)) return false; seen.add(k); return true; });
    for (const base of WINDOW_CONFIG_BASE) {
      if (!seen.has(base.key)) deduped.push(base.key);
    }
    return deduped;
  } catch {
    return null;
  }
}

function saveWindowOrder(order: string[]) {
  localStorage.setItem("cc-window-order", JSON.stringify(order));
}

const WINDOW_CONFIG = WINDOW_CONFIG_BASE;

function formatCountdown(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function CountdownTimer({ seconds }: { seconds: number }) {
  const [remaining, setRemaining] = useState(seconds);
  useEffect(() => {
    setRemaining(seconds);
    const interval = setInterval(() => setRemaining(prev => Math.max(0, prev - 1)), 1000);
    return () => clearInterval(interval);
  }, [seconds]);
  const urgency = remaining < 60 ? "text-red-400 animate-pulse" : remaining < 180 ? "text-red-500/80" : "text-red-600/60";
  return (
    <span className={`text-sm font-mono font-black tabular-nums ${urgency}`}>
      {formatCountdown(remaining)}
    </span>
  );
}

function Sparkline({ data, color = "#FF2A3C", width = 48, height = 18 }: { data?: number[]; color?: string; width?: number; height?: number }) {
  const pts = data && data.length > 1 ? data : [0, 0, 0, 0, 0, 0, 0];
  const max = Math.max(...pts, 1);
  const min = Math.min(...pts, 0);
  const range = max - min || 1;
  const points = pts.map((v, i) => {
    const x = (i / (pts.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 2) - 1;
    return `${x},${y}`;
  }).join(" ");
  const areaPoints = `0,${height} ${points} ${width},${height}`;
  return (
    <svg width={width} height={height} className="block">
      <polygon points={areaPoints} fill={color} opacity="0.15" />
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function TrendArrow({ data }: { data?: number[] }) {
  if (!data || data.length < 2) return null;
  const last = data[data.length - 1];
  const prev = data[data.length - 2];
  if (last > prev) return <ArrowUp data-icon-tone="neutral" size={10} className="text-red-400" />;
  if (last < prev) return <ArrowDown data-icon-tone="neutral" size={10} className="text-red-400" />;
  return <Minus data-icon-tone="neutral" size={8} className="text-slate-500" />;
}

function timeAgo(date: string | Date): string {
  const now = Date.now();
  const d = new Date(date).getTime();
  const diff = Math.floor((now - d) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

function highlightText(text: string, query: string) {
  if (!query) return text;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? <mark key={i} className="bg-red-500/40 text-white rounded-sm px-0.5">{part}</mark> : part
  );
}

const PINNED_KEY = "cp-pinned-items";
function getPinnedIds(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(PINNED_KEY) || "[]")); } catch { return new Set(); }
}
function savePinnedIds(ids: Set<string>) {
  localStorage.setItem(PINNED_KEY, JSON.stringify(Array.from(ids)));
}

function FeedCard({ item, onAction, role, searchQuery, isPinned, onTogglePin, isSelecting, isSelected, onToggleSelect, onDelete, onEdit, isLive, onNavigate }: {
  item: FeedItem;
  onAction: (id: string, action: string, payload?: any) => void;
  role: string;
  searchQuery?: string;
  isPinned?: boolean;
  onTogglePin?: (id: string) => void;
  isSelecting?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (id: string) => void;
  onDelete?: (type: string, id: string) => void;
  onEdit?: (type: string, id: string, data: Record<string, any>) => void;
  isLive?: boolean;
  onNavigate?: (target: string) => void;
}) {
  const [responseText, setResponseText] = useState("");
  const [xpAmount, setXpAmount] = useState(10);
  const [expanded, setExpanded] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showCompletionNotes, setShowCompletionNotes] = useState(false);
  const [completionNotesText, setCompletionNotesText] = useState("");
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [swipeX, setSwipeX] = useState(0);
  const [swiped, setSwiped] = useState<"left" | "right" | null>(null);
  const [longPressActive, setLongPressActive] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggeredRef = useRef(false);
  const longPressTouchRef = useRef<{ x: number; y: number } | null>(null);
  const swipeThreshold = 80;
  const longPressMoveThreshold = 15;

  const navTargetMap: Record<string, string> = {
    task: "dashboard", ritual: "dashboard", partner_activity: "dashboard",
    demand: "dashboard", command: "dashboard", accusation: "dashboard",
    punishment: "punishment-chest", reward: "reward-chest",
    dare: "punishment-chest", checkin_review: "dashboard",
    journal: "journal", play_session: "live-session",
    wager: "/wagers", countdown_event: "/countdown-events",
    devotion: "/devotions", secret: "/secrets",
    conflict: "/conflicts", rating: "/ratings",
    permission_request: "/permission-requests", desired_change: "/desired-changes",
    limit: "/limits", achievement: "stats",
    sticker_received: "sticker-board", notification: "dashboard",
  };

  const navTarget = navTargetMap[item.type];
  const canNavigate = onNavigate && navTarget;

  const startLongPressTouch = (e: React.TouchEvent) => {
    if (!canNavigate) return;
    const t = e.touches[0];
    longPressTouchRef.current = { x: t.clientX, y: t.clientY };
    longPressTriggeredRef.current = false;
    setLongPressActive(true);
    longPressTimerRef.current = setTimeout(() => {
      longPressTriggeredRef.current = true;
      setLongPressActive(false);
      longPressTouchRef.current = null;
      feedbackTap();
      onNavigate!(navTarget!);
    }, 2000);
  };

  const moveLongPressTouch = (e: React.TouchEvent) => {
    if (!longPressTouchRef.current || !longPressTimerRef.current) return;
    const t = e.touches[0];
    const dx = Math.abs(t.clientX - longPressTouchRef.current.x);
    const dy = Math.abs(t.clientY - longPressTouchRef.current.y);
    if (dx > longPressMoveThreshold || dy > longPressMoveThreshold) {
      cancelLongPress();
    }
  };

  const startLongPressMouse = () => {
    if (!canNavigate) return;
    longPressTriggeredRef.current = false;
    setLongPressActive(true);
    longPressTimerRef.current = setTimeout(() => {
      longPressTriggeredRef.current = true;
      setLongPressActive(false);
      feedbackTap();
      onNavigate!(navTarget!);
    }, 2000);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    longPressTouchRef.current = null;
    setLongPressActive(false);
  };

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    };
  }, []);

  const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.notification;
  const Icon = config.icon;
  const practiceMark: PracticeMark | null =
    ["demand", "command", "task"].includes(item.type) ? "command" :
    item.type === "checkin_review" ? "communication" :
    item.type === "ritual" ? "rituals" :
    item.type === "reward" ? "rewards" :
    item.type === "play_session" ? "play" : null;
  const isUrgent = ["demand", "command", "accusation"].includes(item.type);
  const isCompletable = ["task", "punishment", "dare"].includes(item.type);
  const isCompleted = item.data?.done || item.data?.completed || item.data?.status === "completed";
  const rawId = item.id.replace(/^(so-|rit-)/, "");
  const canEdit = ["task", "ritual"].includes(item.type);
  const canDelete = ["task", "ritual", "limit", "countdown_event", "notification", "partner_activity", "punishment", "reward", "dare", "secret", "wager", "rating", "permission_request", "devotion", "conflict", "desired_change", "play_session"].includes(item.type);
  const isNotification = item.type === "notification";
  const isUnread = isNotification && !item.data?.read;
  const isRead = isNotification && item.data?.read;

  const getSwipeAction = (): string | null => {
    if (item.type === "task") return "toggle";
    if (item.type === "punishment" || item.type === "dare") return "complete";
    if (item.type === "reward" && !item.data?.claimedAt) return "claim";
    if (item.type === "notification" || item.type === "partner_activity") return "dismiss";
    return null;
  };

  const swipeAction = getSwipeAction();
  const canSwipeLeft = swipeAction !== null;

  const resetSwipe = () => {
    touchStartRef.current = null;
    setSwipeX(0);
  };

  const onTouchStart = (e: ReactTouchEvent) => {
    if (isEditing || showCompletionNotes || expanded) return;
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
    setSwipeX(0);
  };

  const onTouchMove = (e: ReactTouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dx) < 15) {
      resetSwipe();
      return;
    }
    if (dx < 0 && !canSwipeLeft) { resetSwipe(); return; }
    if (dx > 0 && (!canDelete || !onDelete)) { resetSwipe(); return; }
    setSwipeX(dx);
  };

  const onTouchEnd = () => {
    if (!touchStartRef.current) { resetSwipe(); return; }
    const absX = Math.abs(swipeX);
    if (absX >= swipeThreshold) {
      if (swipeX < 0 && canSwipeLeft && swipeAction) {
        feedbackComplete();
        setSwiped("left");
        setTimeout(() => {
          onAction(item.id, swipeAction);
        }, 300);
      } else if (swipeX > 0 && canDelete && onDelete) {
        feedbackDelete();
        setSwiped("right");
        setTimeout(() => {
          onDelete(item.type, rawId);
        }, 300);
      } else {
        resetSwipe();
        return;
      }
    }
    touchStartRef.current = null;
    if (absX < swipeThreshold) setSwipeX(0);
  };

  const onTouchCancel = () => { resetSwipe(); };

  const initiateCompletion = (action: string) => {
    setPendingAction(action);
    setCompletionNotesText("");
    setShowCompletionNotes(true);
  };

  const confirmCompletion = () => {
    if (!pendingAction) return;
    const notes = completionNotesText.trim() || undefined;
    feedbackComplete();
    onAction(item.id, pendingAction, notes ? { completionNotes: notes } : undefined);
    setShowCompletionNotes(false);
    setCompletionNotesText("");
    setPendingAction(null);
  };

  const cancelCompletion = () => {
    setShowCompletionNotes(false);
    setCompletionNotesText("");
    setPendingAction(null);
  };

  const handleAction = (id: string, action: string, payload?: any) => {
    if (item.type === "punishment" && (action === "complete")) {
      feedbackPunishment();
    } else if (item.type === "reward" && (action === "claim" || action === "redeem")) {
      feedbackReward();
    } else if (action === "toggle" || action === "complete" || action === "approve" || action === "redeem") {
      feedbackComplete();
    } else if (action === "respond" || action === "acknowledge") {
      feedbackUrgent();
    } else if (action === "dismiss" || action === "reject") {
      feedbackDelete();
    } else {
      feedbackTap();
    }
    onAction(id, action, payload);
  };

  const swipeActionLabel = swipeX < -30 && canSwipeLeft ? (swipeAction === "toggle" ? "DONE" : swipeAction === "complete" ? "DONE" : swipeAction === "claim" ? "CLAIM" : "DISMISS") : "";
  const swipeDeleteLabel = swipeX > 30 ? "DELETE" : "";

  return (
    <div className="relative overflow-hidden rounded-r-xl" data-testid={`feed-item-${item.type}-${item.id}`}>
      {swipeX < -10 && canSwipeLeft && (
        <div className="absolute inset-0 flex items-center justify-end pr-5 bg-gradient-to-l from-red-900/90 to-red-950/70 rounded-r-xl z-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-red-200 uppercase tracking-widest">{swipeActionLabel}</span>
            <CheckCircle data-icon-tone="neutral" size={18} className="text-red-300" />
          </div>
        </div>
      )}
      {swipeX > 10 && (
        <div className="absolute inset-0 flex items-center pl-5 bg-gradient-to-r from-red-700/90 to-red-900/70 rounded-r-xl z-0">
          <div className="flex items-center gap-2">
            <Trash2 data-icon-tone="crimson" size={18} className="text-red-200" />
            <span className="text-[10px] font-black text-red-200 uppercase tracking-widest">{swipeDeleteLabel}</span>
          </div>
        </div>
      )}
    <div
      className={`cp-feed-3d group relative border-l-[4px] ${isRead ? "border-l-neutral-800" : config.borderColor} ${isRead ? "bg-neutral-900/40" : `bg-gradient-to-r ${config.bgColor}`} rounded-r-xl transition-all ${swipeX === 0 && !swiped ? "duration-300" : swiped ? "duration-300" : "duration-0"} ${isUrgent ? `shadow-lg ${config.glowColor}` : ""} ${isSelected ? "ring-1 ring-red-500/60 brightness-110" : ""} ${isPinned ? "ring-1 ring-red-800/40" : ""} ${isLive ? "ring-1 ring-red-500/50 shadow-[0_0_12px_rgba(239,68,68,0.25)]" : ""} ${isUnread ? "shadow-[0_0_12px_rgba(100,116,139,0.4)] border-l-slate-300 brightness-110" : ""} ${isRead ? "opacity-45" : ""} ${swiped === "left" ? "opacity-40 grayscale" : ""} ${swiped === "right" ? "opacity-0 -translate-x-full" : ""}`}
      data-request-id={item.id}
      tabIndex={-1}
      style={{
        transform: swiped ? undefined : `translateX(${swipeX}px)`,
        animation: isLive ? "cp-card-enter 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both, cp-live-pulse 2s ease-in-out infinite" : "cp-card-enter 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both",
        position: "relative",
        zIndex: 1,
        WebkitUserSelect: "none",
        userSelect: "none",
        WebkitTouchCallout: "none",
      } as React.CSSProperties}
      onContextMenu={(e) => { if (canNavigate) e.preventDefault(); }}
      onTouchStart={(e) => { onTouchStart(e); startLongPressTouch(e); }}
      onTouchMove={(e) => { onTouchMove(e); moveLongPressTouch(e); }}
      onTouchEnd={(e) => { if (longPressTriggeredRef.current) { e.preventDefault(); e.stopPropagation(); } else { onTouchEnd(); } cancelLongPress(); }}
      onTouchCancel={() => { onTouchCancel(); cancelLongPress(); }}
      onMouseDown={startLongPressMouse}
      onMouseUp={cancelLongPress}
      onMouseLeave={cancelLongPress}
    >
      {longPressActive && canNavigate && (
        <div className="absolute inset-0 z-10 pointer-events-none rounded-r-xl overflow-hidden">
          <div className="absolute bottom-0 left-0 h-[3px] bg-red-500 animate-[longpress-fill_2s_linear_forwards]" />
          <div className="absolute inset-0 bg-red-500/5 animate-pulse" />
        </div>
      )}
      <div className="p-3.5 flex items-start gap-3">
        {isSelecting && (
          <button onClick={() => onToggleSelect?.(item.id)} className="mt-1 shrink-0 cursor-pointer" data-testid={`select-${item.id}`}>
            {isSelected ? <CheckSquare data-icon-tone="neutral" size={16} className="text-red-400" /> : <Square data-icon-tone="neutral" size={16} className="text-slate-600" />}
          </button>
        )}
        <div className={`mt-0.5 ${isRead ? "text-neutral-600" : config.color} shrink-0 cursor-pointer`} onClick={() => {
          if (!longPressTriggeredRef.current) setExpanded(!expanded);
        }}>
          <div className={`w-8 h-8 rounded-lg ${isRead ? "bg-neutral-800/50" : config.iconBg} flex items-center justify-center`}>
            {practiceMark ? <PracticeSigil kind={practiceMark} size={23} className={isRead ? "opacity-40" : ""} /> : <Icon size={16} />}
          </div>
        </div>
        <div className="flex-1 min-w-0 cursor-pointer" onClick={() => !isSelecting && !longPressTriggeredRef.current && setExpanded(!expanded)}>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-[10px] font-black uppercase tracking-[0.12em] px-1.5 py-0.5 rounded-md ${isRead ? "bg-neutral-800/50 text-neutral-500" : config.pillBg}`}>{config.label}</span>
            {isUnread && (
              <span className="relative flex h-2.5 w-2.5" data-testid={`unread-dot-${item.id}`}>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-300 opacity-60" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-slate-200" />
              </span>
            )}
            {isRead && (
              <span className="text-[8px] font-bold text-slate-600 uppercase tracking-wider">viewed</span>
            )}
            {item.data?.simulationId && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#FF6B57]/15 border border-[#FF6B57]/35" data-testid={`sim-badge-${item.id}`}>
                <Flame data-icon-tone="ember" size={8} className="text-[#FF6B57]" />
                <span className="text-[8px] font-black text-[#FF6B57] uppercase tracking-wider">SIM</span>
              </span>
            )}
            {isLive && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-red-500/20 border border-red-500/40" data-testid={`live-badge-${item.id}`}>
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                <span className="text-[8px] font-black text-red-400 uppercase tracking-wider">LIVE</span>
              </span>
            )}
            {isPinned && <Pin data-icon-tone="neutral" size={9} className="text-red-400" />}
            {item.countdown !== undefined && item.countdown > 0 && <CountdownTimer seconds={item.countdown} />}
          </div>
          <p className={`text-sm font-bold leading-snug ${isRead ? "text-neutral-500" : "text-white/90"}`}>
            {searchQuery ? highlightText(item.title, searchQuery) : item.title}
            {item.data?.simulationId && <span className="text-[9px] text-[#FF6B57]/70 ml-1.5 font-normal">Generated by Auto-Dom</span>}
          </p>
          {item.description && !expanded && <p className={`text-[11px] mt-1 line-clamp-1 ${isRead ? "text-neutral-600" : "text-slate-400/80"}`}>{searchQuery ? highlightText(item.description, searchQuery) : item.description}</p>}

          {item.type === "accusation" && (
            <div className="flex gap-2 mt-2.5">
              <input data-testid={`accusation-response-${item.id}`} value={responseText} onChange={(e) => setResponseText(e.target.value)}
                placeholder="Your response..." className="flex-1 bg-black/40 border border-rose-900/40 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-rose-500/60"
                onKeyDown={(e) => { if (e.key === "Enter" && responseText.trim()) { handleAction(item.id, "respond", responseText.trim()); setResponseText(""); } }}
              />
              <Button data-testid={`accusation-send-${item.id}`} size="sm" className="bg-rose-600 hover:bg-rose-500 h-8 px-3 shadow-lg shadow-rose-500/20"
                onClick={() => { if (responseText.trim()) { handleAction(item.id, "respond", responseText.trim()); setResponseText(""); } }}>
                <Send data-icon-tone="communication" size={12} />
              </Button>
            </div>
          )}

          {item.type === "checkin_review" && role === "dom" && (
            <div className="flex gap-2 mt-2.5 items-center">
              <div className="flex items-center gap-1.5 bg-black/30 rounded-lg px-2 py-1 border border-red-800/30">
                <span className="text-[9px] text-red-400/70 font-bold">PTS</span>
                <input data-testid={`checkin-xp-${item.id}`} type="number" value={xpAmount} onChange={(e) => setXpAmount(parseInt(e.target.value) || 0)}
                  className="w-10 bg-transparent text-xs text-white text-center focus:outline-none" min={0} max={100}
                />
              </div>
              <Button data-testid={`checkin-approve-${item.id}`} size="sm" className="bg-red-800 hover:bg-red-700 h-8 px-3 text-[10px] font-bold shadow-lg shadow-red-900/30"
                onClick={() => handleAction(item.id, "approve", xpAmount)}>ACCEPT</Button>
              <Button data-testid={`checkin-reject-${item.id}`} size="sm" className="bg-red-800/80 hover:bg-red-700 h-8 px-3 text-[10px] font-bold"
                onClick={() => handleAction(item.id, "reject")}>DENY</Button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onTogglePin && !isSelecting && (
            <button onClick={() => onTogglePin(item.id)} className={`p-1 transition-colors cursor-pointer ${isPinned ? "text-red-400" : "text-slate-700 hover:text-slate-400 opacity-0 group-hover:opacity-100"}`}
              data-testid={`pin-${item.id}`}>
              <Pin data-icon-tone="neutral" size={12} />
            </button>
          )}
          {item.type === "demand" && (
            <Button data-testid={`demand-respond-${item.id}`} size="sm"
              className="bg-[#FF2A3C] hover:bg-[#FF6B57] text-[#F8F9FA] h-8 px-4 text-[10px] font-black tracking-wider shadow-lg shadow-[#FF2A3C]/20 animate-pulse"
              onClick={() => handleAction(item.id, "respond")}>RESPOND</Button>
          )}
          {item.type === "command" && (
            <Button data-testid={`command-ack-${item.id}`} size="sm"
              className="bg-[#FF2A3C] hover:bg-[#FF6B57] text-[#F8F9FA] h-8 px-4 text-[10px] font-black tracking-wider shadow-lg shadow-[#FF2A3C]/20"
              onClick={() => handleAction(item.id, "acknowledge")}>ACK</Button>
          )}
          {item.type === "task" && (
            <button data-testid={`task-toggle-${item.id}`}
              className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer ${
                item.data?.done ? "border-[#FF2A3C] bg-[#FF2A3C]/15" : "border-slate-600/40 hover:border-[#FF2A3C] hover:bg-[#FF2A3C]/10"
              }`} onClick={() => item.data?.done ? handleAction(item.id, "toggle") : initiateCompletion("toggle")}>
              {item.data?.done && <CheckCircle data-icon-tone="neutral" size={14} className="text-[#FF6B57]" />}
            </button>
          )}
          {item.type === "punishment" && item.data?.status !== "completed" && (
            <Button data-testid={`punishment-complete-${item.id}`} size="sm" className="bg-[#FF2A3C] hover:bg-[#FF6B57] text-[#F8F9FA] h-8 px-3 text-[10px] font-bold"
              onClick={() => initiateCompletion("complete")}>DONE</Button>
          )}
          {item.type === "reward" && !item.data?.unlocked && !item.data?.claimedAt && (
            <Button data-testid={`reward-claim-${item.id}`} size="sm" className="bg-[#FFB800] hover:bg-[#FF6B57] text-[#09090B] h-8 px-3 text-[10px] font-black shadow-lg shadow-[#FFB800]/20"
              onClick={() => handleAction(item.id, "claim")}>CLAIM</Button>
          )}
          {item.type === "reward" && item.data?.claimedAt && !item.data?.redeemedAt && (
            <span className="text-[9px] font-bold text-[#FFB800] uppercase tracking-wider px-2">In Chest</span>
          )}
          {item.type === "dare" && !item.data?.completed && (
            <Button data-testid={`dare-complete-${item.id}`} size="sm" className="bg-[#FF2A3C] hover:bg-[#FF6B57] text-[#F8F9FA] h-8 px-3 text-[10px] font-bold shadow-lg shadow-[#FF2A3C]/20"
              onClick={() => initiateCompletion("complete")}>DONE</Button>
          )}
          {isUnread && (
            <button data-testid={`notification-viewed-${item.id}`} className="text-slate-400 hover:text-white transition-colors p-1 cursor-pointer flex items-center gap-1 bg-slate-700/50 hover:bg-slate-600/60 rounded-md px-2 py-1"
              onClick={() => handleAction(item.id, "mark_read")} title="Mark as viewed">
              <Eye data-icon-tone="security" size={12} /><span className="text-[9px] font-bold uppercase tracking-wider">Viewed</span>
            </button>
          )}
          {isNotification && (
            <button data-testid={`notification-dismiss-${item.id}`} className="text-slate-600 hover:text-white transition-colors p-1 cursor-pointer"
              onClick={() => handleAction(item.id, "dismiss")}><X data-icon-tone="neutral" size={14} /></button>
          )}
        </div>
      </div>

      {showCompletionNotes && (
        <div className="px-3.5 pb-3 pt-1 border-t border-red-800/30 bg-gradient-to-r from-red-950/40 to-black/40" data-testid={`completion-notes-prompt-${item.id}`}>
          <p className="text-[10px] font-bold text-red-300/80 uppercase tracking-wider mb-1.5">Completion Notes <span className="text-slate-500 font-normal normal-case tracking-normal">(optional)</span></p>
          <textarea
            data-testid={`completion-notes-input-${item.id}`}
            value={completionNotesText}
            onChange={(e) => setCompletionNotesText(e.target.value)}
            placeholder="Add notes about how this was completed..."
            className="w-full bg-black/50 border border-red-900/40 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-red-500/50 resize-none"
            rows={2}
            autoFocus
            onKeyDown={(e) => { if (e.key === "Enter" && e.metaKey) confirmCompletion(); }}
          />
          <div className="flex justify-end gap-2 mt-1.5">
            <Button size="sm" className="h-7 px-3 text-[10px] bg-slate-700 hover:bg-slate-600" onClick={cancelCompletion} data-testid={`completion-notes-cancel-${item.id}`}>Cancel</Button>
            <Button size="sm" className="h-7 px-3 text-[10px] bg-red-700 hover:bg-red-600 font-bold" onClick={confirmCompletion} data-testid={`completion-notes-confirm-${item.id}`}>Confirm</Button>
          </div>
        </div>
      )}

      <div className="grid transition-all duration-400" style={{ gridTemplateRows: expanded ? "1fr" : "0fr", transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)" }}>
        <div className="overflow-hidden">
          <div className={`px-3.5 pb-3.5 pt-0 border-t border-white/5 mt-0 transition-opacity duration-300 ${expanded ? "opacity-100" : "opacity-0"}`}>
            <div className="pt-3 space-y-2.5">
              {item.description && (
                <p className="text-xs text-slate-300/80 leading-relaxed">{item.description}</p>
              )}

              {item.data?.completionNotes && (
                <div className="bg-red-950/30 border border-red-800/25 rounded-lg px-3 py-2" data-testid={`completion-notes-display-${item.id}`}>
                  <p className="text-[9px] font-bold text-red-400/70 uppercase tracking-wider mb-1">Completion Notes</p>
                  <p className="text-xs text-slate-300/90 leading-relaxed whitespace-pre-wrap">{item.data.completionNotes}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 text-[9px]">
                {item.data?.category && <TopicBadge category={item.data.category}>{item.data.category}</TopicBadge>}
                {item.data?.frequency && <span className="px-2 py-0.5 rounded-full bg-red-900/20 border border-red-800/30 text-red-400/80 uppercase tracking-wider">{item.data.frequency}</span>}
                {item.data?.status && <span className={`px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  item.data.status === "completed" ? "bg-red-900/20 border border-red-800/30 text-red-400" :
                  item.data.status === "active" ? "bg-red-500/10 border border-red-500/20 text-red-400" :
                  "bg-white/5 border border-white/10 text-slate-400"
                }`}>{item.data.status}</span>}
                {item.data?.mood && <span className="px-2 py-0.5 rounded-full bg-red-950/40 border border-red-900/30 text-red-300/70 uppercase tracking-wider">{item.data.mood}</span>}
                {item.data?.intensity && <span className="px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-300 uppercase tracking-wider">INT {item.data.intensity}/10</span>}
                {item.data?.score && <span className="px-2 py-0.5 rounded-full bg-red-900/20 border border-red-800/25 text-red-300/80 uppercase tracking-wider">SCORE {item.data.score}/10</span>}
                {item.data?.priority && <span className="px-2 py-0.5 rounded-full bg-red-950/30 border border-red-900/25 text-red-400/70 uppercase tracking-wider">{item.data.priority}</span>}
                {item.data?.duration && <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-400 uppercase tracking-wider">{item.data.duration}</span>}
                {item.createdAt && <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-500">{timeAgo(item.createdAt)} ago</span>}
              </div>

              {isEditing && canEdit ? (
                <div className="flex gap-2 mt-1">
                  <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
                    className="flex-1 bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-red-500/40"
                    onKeyDown={(e) => { if (e.key === "Enter" && editTitle.trim()) { onEdit?.(item.type, rawId, { title: editTitle, text: editTitle }); setIsEditing(false); } }}
                    autoFocus
                  />
                  <Button size="sm" className="h-7 px-2 text-[10px] bg-red-800 hover:bg-red-700"
                    onClick={() => { if (editTitle.trim()) { onEdit?.(item.type, rawId, { title: editTitle, text: editTitle }); setIsEditing(false); } }}>Save</Button>
                  <Button size="sm" className="h-7 px-2 text-[10px] bg-slate-700 hover:bg-slate-600" onClick={() => setIsEditing(false)}>Cancel</Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 pt-1">
                  {canEdit && onEdit && (
                    <button onClick={() => { setEditTitle(item.title); setIsEditing(true); }}
                      className="flex items-center gap-1 text-[9px] text-slate-500 hover:text-white transition-colors cursor-pointer uppercase tracking-wider"
                      data-testid={`edit-${item.id}`}>
                      <Pencil data-icon-tone="neutral" size={10} /> Edit
                    </button>
                  )}
                  {canDelete && onDelete && (
                    showDeleteConfirm ? (
                      <div className="flex items-center gap-1.5 text-[9px]">
                        <span className="text-red-400 font-bold uppercase tracking-wider">Delete?</span>
                        <button onClick={() => { onDelete(item.type, rawId); feedbackDelete(); setShowDeleteConfirm(false); }}
                          className="text-red-400 hover:text-red-300 font-bold uppercase tracking-wider cursor-pointer" data-testid={`confirm-delete-${item.id}`}>Yes</button>
                        <button onClick={() => setShowDeleteConfirm(false)}
                          className="text-slate-500 hover:text-white font-bold uppercase tracking-wider cursor-pointer">No</button>
                      </div>
                    ) : (
                      <button onClick={() => setShowDeleteConfirm(true)}
                        className="flex items-center gap-1 text-[9px] text-slate-600 hover:text-red-400 transition-colors cursor-pointer uppercase tracking-wider"
                        data-testid={`delete-${item.id}`}>
                        <Trash2 data-icon-tone="crimson" size={10} /> Remove
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}


function DrawerFeatureLink({ icon, label, desc, href, color, badge, locked, requiredLevel }: {
  icon: React.ReactNode; label: string; desc?: string; href: string; color: string; badge?: number; sexyIcon?: string; locked?: boolean; requiredLevel?: number;
}) {
  if (locked) {
    return (
      <div
        data-testid={`drawer-link-${label.toLowerCase().replace(/\s+/g, "-")}-locked`}
        className="flex items-center gap-3 px-3 py-2.5 bg-zinc-950/60 border border-white/[0.04] rounded-lg opacity-50 cursor-not-allowed no-underline"
      >
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-zinc-900 text-zinc-600">
          <Lock data-icon-tone="security" size={14} />
        </div>
        <div className="flex-1 text-left min-w-0">
          <div className="text-xs font-medium text-zinc-400 truncate">{label}</div>
          <div className="text-[11px] text-zinc-600 truncate">Unlocks at Level {requiredLevel}</div>
        </div>
        <span className="text-[10px] font-medium text-zinc-500 bg-zinc-900 border border-white/[0.06] px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0">
          <Lock data-icon-tone="security" size={9} /> Lv.{requiredLevel}
        </span>
      </div>
    );
  }

  return (
    <WouterLink
      href={href}
      data-testid={`drawer-link-${label.toLowerCase().replace(/\s+/g, "-")}`}
      className="flex items-center gap-3 px-3 py-2.5 bg-zinc-950/70 border border-white/[0.06] rounded-lg hover:border-white/[0.14] hover:bg-zinc-900/80 transition-colors cursor-pointer group no-underline"
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-zinc-900 border border-white/[0.06] ${color}`}>
        {icon}
      </div>
      <div className="flex-1 text-left min-w-0">
        <div className="text-xs font-medium text-zinc-200 group-hover:text-white transition-colors truncate">{label}</div>
        {desc && <div className="text-[11px] text-zinc-500 truncate">{desc}</div>}
      </div>
      {badge !== undefined && badge > 0 && (
        <span className="min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-red-600 text-[10px] font-semibold text-white px-1.5 shrink-0">{badge}</span>
      )}
      <ChevronRight data-icon-tone="neutral" size={14} className="text-zinc-600 group-hover:text-zinc-400 transition-colors shrink-0" />
    </WouterLink>
  );
}

function TimelineEntry({ entry, onNavigate }: { entry: ActivityEntry; onNavigate?: (target: string) => void }) {
  const [longPressActive, setLongPressActive] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchOriginRef = useRef<{ x: number; y: number } | null>(null);
  const triggeredRef = useRef(false);
  const moveThreshold = 15;

  const getNavTarget = (action: string): string | null => {
    if (action.includes("whisper") || action.includes("message")) return "whisper-chamber";
    if (action.includes("journal")) return "journal";
    if (action.includes("session") || action.includes("live")) return "live-session";
    if (action.includes("reward")) return "reward-chest";
    if (action.includes("punishment") || action.includes("punish")) return "punishment-chest";
    if (action.includes("dare")) return "punishment-chest";
    if (action.includes("sticker")) return "sticker-board";
    if (action.includes("confession")) return "confession-booth";
    if (action.includes("interrogation")) return "interrogation";
    if (action.includes("aftercare")) return "aftercare";
    if (action.includes("achievement") || action.includes("level") || action.includes("xp")) return "stats";
    if (action.includes("trinket")) return "profile";
    if (action.includes("conflict")) return "/conflicts";
    if (action.includes("devotion")) return "/devotions";
    if (action.includes("rating")) return "/ratings";
    if (action.includes("secret")) return "/secrets";
    if (action.includes("wager")) return "/wagers";
    if (action.includes("limit")) return "/limits";
    if (action.includes("permission")) return "/permission-requests";
    if (action.includes("desired") || action.includes("change")) return "/desired-changes";
    if (action.includes("countdown")) return "/countdown-events";
    return "dashboard";
  };

  const navTarget = getNavTarget(entry.action);
  const canNavigate = navTarget && onNavigate;

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!canNavigate) return;
    const t = e.touches[0];
    touchOriginRef.current = { x: t.clientX, y: t.clientY };
    triggeredRef.current = false;
    setLongPressActive(true);
    timerRef.current = setTimeout(() => {
      triggeredRef.current = true;
      setLongPressActive(false);
      touchOriginRef.current = null;
      feedbackTap();
      onNavigate!(navTarget!);
    }, 2000);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchOriginRef.current || !timerRef.current) return;
    const t = e.touches[0];
    const dx = Math.abs(t.clientX - touchOriginRef.current.x);
    const dy = Math.abs(t.clientY - touchOriginRef.current.y);
    if (dx > moveThreshold || dy > moveThreshold) {
      cancelLongPress();
    }
  };

  const startLongPressMouse = () => {
    if (!canNavigate) return;
    triggeredRef.current = false;
    setLongPressActive(true);
    timerRef.current = setTimeout(() => {
      triggeredRef.current = true;
      setLongPressActive(false);
      feedbackTap();
      onNavigate!(navTarget!);
    }, 2000);
  };

  const cancelLongPress = () => {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
    touchOriginRef.current = null;
    setLongPressActive(false);
  };

  useEffect(() => { return () => { if (timerRef.current) clearTimeout(timerRef.current); }; }, []);

  const actionColor = entry.action.includes("task") ? "border-l-red-700" :
    entry.action.includes("punishment") || entry.action.includes("punish") ? "border-l-red-500" :
    entry.action.includes("reward") ? "border-l-red-800" :
    entry.action.includes("ritual") ? "border-l-red-600" :
    entry.action.includes("dare") ? "border-l-rose-700" :
    entry.action.includes("session") ? "border-l-rose-800" :
    entry.action.includes("checkin") || entry.action.includes("check") ? "border-l-red-900" :
    entry.action.includes("whisper") || entry.action.includes("message") ? "border-l-slate-500" :
    entry.action.includes("journal") ? "border-l-[#FF6B57]" :
    "border-l-slate-700";

  return (
    <div
      key={`timeline-${entry.id}`}
      className={`relative flex items-center gap-2 px-2.5 py-1.5 bg-white/[0.02] border border-white/5 ${actionColor} border-l-2 rounded-r-lg shrink-0 snap-start min-w-[140px] max-w-[200px] select-none overflow-hidden`}
      style={{ WebkitUserSelect: "none", userSelect: "none", WebkitTouchCallout: "none" } as React.CSSProperties}
      onContextMenu={(e) => { if (canNavigate) e.preventDefault(); }}
      onMouseDown={startLongPressMouse}
      onMouseUp={cancelLongPress}
      onMouseLeave={cancelLongPress}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={(e) => { if (triggeredRef.current) { e.preventDefault(); e.stopPropagation(); } cancelLongPress(); }}
      onTouchCancel={cancelLongPress}
    >
      {longPressActive && canNavigate && (
        <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
          <div className="absolute bottom-0 left-0 h-[2px] bg-red-500 animate-[longpress-fill_2s_linear_forwards]" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-[9px] text-slate-300 truncate leading-tight">{entry.detail || entry.action.replace(/_/g, " ")}</p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <span className="text-[8px] text-slate-600 font-mono tabular-nums">{timeAgo(entry.createdAt)}</span>
      </div>
    </div>
  );
}

function ActivityTimeline({ entries, onNavigate }: { entries: ActivityEntry[]; onNavigate?: (target: string) => void }) {
  if (!entries || entries.length === 0) return null;
  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-none py-1 snap-x snap-mandatory" data-testid="activity-timeline">
      {entries.slice(0, 10).map((entry) => (
        <TimelineEntry key={`timeline-${entry.id}`} entry={entry} onNavigate={onNavigate} />
      ))}
    </div>
  );
}

export function CommandProtocols({
  role, feedItems, standingOrders, rituals, tasks,
  onAction, onAssignTask, onQuickCommand, onDemandTimer, onToggleLockdown,
  partnerStats, partnerPresence, partnerName, lockdownStatus, enforcementLevel, isAssigning,
  stickers, onSendSticker, featureSettings, onToggleFeature, userStats, onCrisisMode, onLaunchOverlay, onCreate,
  onDelete, onEdit, recentActivity, trendData, activeSimulation, userLevel, onNavigate,
}: CommandProtocolsProps) {
  const { data: authUser } = useAuth();
  const [filter, setFilter] = useState("all");
  const [showStats, setShowStats] = useState(false);
  const [commandInput, setCommandInput] = useState("");
  const [demandMessage, setDemandMessage] = useState("");
  const [demandDuration, setDemandDuration] = useState(5);
  const [showControlPanel, setShowControlPanel] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(getPinnedIds);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bannerExpanded, setBannerExpanded] = useState(false);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"timeline" | "board">(() => {
    try { return localStorage.getItem("cp-view-mode") === "board" ? "board" : "timeline"; } catch { return "timeline"; }
  });
  const [windowSizes, setWindowSizes] = useState<Record<string, WindowSize>>(loadWindowSizes);
  const [windowOrder, setWindowOrder] = useState<string[]>(() => loadWindowOrder() || WINDOW_CONFIG_BASE.map(w => w.key));
  const [editingLayout, setEditingLayout] = useState(false);
  const [dragKey, setDragKey] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const getWindowSize = useCallback((key: string): WindowSize => {
    const stored = windowSizes[key];
    if (stored && SIZE_CYCLE.includes(stored)) return stored;
    return WINDOW_CONFIG_BASE.find(w => w.key === key)?.defaultSize || "standard";
  }, [windowSizes]);

  const cycleWindowSize = useCallback((key: string) => {
    const current = getWindowSize(key);
    const idx = SIZE_CYCLE.indexOf(current);
    const next = SIZE_CYCLE[(idx + 1) % SIZE_CYCLE.length];
    const updated = { ...windowSizes, [key]: next };
    setWindowSizes(updated);
    saveWindowSizes(updated);
  }, [windowSizes, getWindowSize]);

  const setSpecificSize = useCallback((key: string, size: WindowSize) => {
    const updated = { ...windowSizes, [key]: size };
    setWindowSizes(updated);
    saveWindowSizes(updated);
  }, [windowSizes]);

  const resetLayout = useCallback(() => {
    setWindowSizes({});
    setWindowOrder(WINDOW_CONFIG_BASE.map(w => w.key));
    saveWindowSizes({});
    localStorage.removeItem("cc-window-order");
  }, []);

  const changeView = useCallback((next: "timeline" | "board") => {
    setViewMode(next);
    try { localStorage.setItem("cp-view-mode", next); } catch { /* storage may be unavailable */ }
  }, []);

  const moveWindow = useCallback((key: string, direction: "up" | "down") => {
    const idx = windowOrder.indexOf(key);
    if (idx < 0) return;
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= windowOrder.length) return;
    const newOrder = [...windowOrder];
    [newOrder[idx], newOrder[swapIdx]] = [newOrder[swapIdx], newOrder[idx]];
    setWindowOrder(newOrder);
    saveWindowOrder(newOrder);
  }, [windowOrder]);

  const orderedWindows = useMemo(() => {
    return windowOrder
      .map(key => WINDOW_CONFIG_BASE.find(w => w.key === key))
      .filter(Boolean) as typeof WINDOW_CONFIG_BASE;
  }, [windowOrder]);

  const isLocked = (_feature: string) => false;
  const getReqLevel = (_feature: string) => 1;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 200);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) searchInputRef.current.focus();
  }, [searchOpen]);

  const togglePin = useCallback((id: string) => {
    setPinnedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      savePinnedIds(next);
      return next;
    });
  }, []);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const PLAYROOM_FEED_TYPES = useMemo(() => new Set(["play_session", "dare", "wager", "secret"]), []);
  const allItems = useMemo(() => feedItems.filter(i => !PLAYROOM_FEED_TYPES.has(i.type)), [feedItems, PLAYROOM_FEED_TYPES]);

  const filtered = useMemo(() => {
    let items = allItems;
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      items = items.filter(i => (i.title && i.title.toLowerCase().includes(q)) || (i.description && i.description.toLowerCase().includes(q)));
    }
    if (filter !== "all") {
      if (filter === "simulation") {
        items = items.filter(i => i.data?.simulationId);
      } else {
        const opt = FILTER_OPTIONS.find(o => o.key === filter);
        if (opt?.types) items = items.filter(i => opt.types!.includes(i.type));
      }
    }
    return items;
  }, [allItems, filter, debouncedSearch]);

  const isLiveItem = useCallback((item: FeedItem) => {
    if (item.type === "play_session" && item.data?.status === "active") return true;
    if (item.type === "demand" && item.countdown !== undefined && item.countdown > 0) return true;
    if (item.data?.isLive || item.data?.isActive) return true;
    return false;
  }, []);

  const [feedExpanded, setFeedExpanded] = useState(false);
  const FEED_COLLAPSE_LIMIT = 10;

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const aPinned = pinnedIds.has(a.id) ? 0 : 1;
      const bPinned = pinnedIds.has(b.id) ? 0 : 1;
      if (aPinned !== bPinned) return aPinned - bPinned;

      const aLive = isLiveItem(a) ? 0 : 1;
      const bLive = isLiveItem(b) ? 0 : 1;
      if (aLive !== bLive) return aLive - bLive;

      const aUrgent = a.urgent || ["demand", "command", "accusation"].includes(a.type) ? 0 : 1;
      const bUrgent = b.urgent || ["demand", "command", "accusation"].includes(b.type) ? 0 : 1;
      if (aUrgent !== bUrgent) return aUrgent - bUrgent;

      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (aTime !== bTime) return bTime - aTime;

      const pa = TYPE_CONFIG[a.type]?.priority ?? 10;
      const pb = TYPE_CONFIG[b.type]?.priority ?? 10;
      return pa - pb;
    });
  }, [filtered, pinnedIds, isLiveItem]);

  const visibleSorted = useMemo(() => {
    if (feedExpanded || sorted.length <= FEED_COLLAPSE_LIMIT) return sorted;
    return sorted.slice(0, FEED_COLLAPSE_LIMIT);
  }, [sorted, feedExpanded]);

  const hiddenCount = sorted.length - visibleSorted.length;
  const visibleSelectedCount = sorted.reduce((count, item) => count + (selectedIds.has(item.id) ? 1 : 0), 0);
  const timelineGroups = useMemo(() => {
    const needsAttention: FeedItem[] = [];
    const comingUp: FeedItem[] = [];
    const recent: FeedItem[] = [];
    sorted.forEach((item) => {
      const pending = !item.data?.done && !item.data?.completed && item.data?.status !== "completed";
      const requiresAction = ["demand", "command", "accusation", "checkin_review", "permission_request", "conflict"].includes(item.type)
        || (item.type === "task" && pending)
        || (item.type === "punishment" && item.data?.status !== "completed")
        || (item.type === "reward" && !item.data?.claimedAt && !item.data?.redeemedAt)
        || (item.type === "dare" && !item.data?.completed);
      const attention = item.urgent
        || requiresAction
        || (item.type === "notification" && !item.data?.read);
      const upcoming = item.countdown !== undefined
        || ["countdown_event", "ritual"].includes(item.type)
        || Boolean(item.data?.dueAt || item.data?.scheduledAt || item.data?.nextRunAt);
      if (attention && pending) needsAttention.push(item);
      else if (upcoming) comingUp.push(item);
      else recent.push(item);
    });
    return [
      { key: "attention", title: "Needs attention", note: "A moment asking for care", items: needsAttention },
      { key: "upcoming", title: "Coming up", note: "On the horizon for you both", items: comingUp },
      { key: "recent", title: "Recent", note: "The latest in your shared rhythm", items: recent },
    ];
  }, [sorted]);

  const urgentCount = allItems.filter(i => ["demand", "command", "accusation"].includes(i.type)).length;
  const totalProtocols = tasks.length + standingOrders.filter((o: any) => o.status === "active").length + rituals.filter((r: any) => r.active).length;
  const completedProtocols = tasks.filter(t => t.done).length + rituals.filter((r: any) => r.active && r.lastCompleted && new Date(r.lastCompleted).toDateString() === new Date().toDateString()).length;
  const pendingTasks = tasks.filter(t => !t.done).length;
  const activeOrders = standingOrders.filter((o: any) => o.status === "active").length;
  const activeRituals = rituals.filter((r: any) => r.active).length;

  const handleBulkComplete = () => {
    selectedIds.forEach(id => {
      const item = sorted.find(i => i.id === id);
      if (!item) return;
      const rawId = id.replace(/^(so-|rit-)/, "");
      if (item.type === "task") onAction(id, "toggle");
      else if (item.type === "dare") onAction(id, "complete");
      else if (item.type === "punishment") onAction(id, "complete");
      else if (item.type === "reward" && !item.data?.claimedAt) onAction(id, "claim");
      else if (item.type === "notification" || item.type === "partner_activity") onAction(id, "dismiss");
      else if (item.type === "ritual") onAction(id, "toggle");
      else if (onDelete) onDelete(item.type, rawId);
    });
    setSelectedIds(new Set());
    setIsSelecting(false);
    feedbackComplete();
  };

  const handleBulkDelete = () => {
    if (!onDelete) return;
    selectedIds.forEach(id => {
      const item = sorted.find(i => i.id === id);
      if (!item) return;
      const rawId = id.replace(/^(so-|rit-)/, "");
      onDelete(item.type, rawId);
    });
    setSelectedIds(new Set());
    setIsSelecting(false);
    feedbackDelete();
  };

  const compliancePct = totalProtocols > 0 ? Math.round((completedProtocols / totalProtocols) * 100) : 0;
  const relationshipSteps = [
    {
      key: "boundaries",
      title: "Hard limits & boundaries",
      prompt: "Have you found a new hard limit, or something you want to express more clearly?",
      action: "Review limits",
      icon: Shield,
      tone: "slate",
      target: "/limits",
    },
    {
      key: "comfort",
      title: "What feels comfortable now",
      prompt: "What feels good to repeat or explore? What still feels like a maybe, or a no?",
      action: "Explore together",
      icon: Heart,
      tone: "rose",
      target: "playroom",
    },
    {
      key: "questions",
      title: "Questions worth asking",
      prompt: "Is there anything either of you is curious, unsure, or nervous to ask?",
      action: "Open a conversation",
      icon: MessageSquare,
      tone: "sky",
      overlay: "whisper-chamber",
    },
    {
      key: "care",
      title: "Check-ins & aftercare",
      prompt: "Agree on how to pause, check in, and care for each other after an intense moment.",
      action: "Plan aftercare",
      icon: HeartPulse,
      tone: "rose",
      overlay: "aftercare",
    },
  ] as const;

  return (
    <div className="space-y-4 cp-intimate" data-testid="command-protocols">
      <style>{`
        @keyframes longpress-fill {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>

      <section className="cp-hero relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#111827] p-4 sm:px-5 sm:py-4" data-testid="command-creator-primary">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-300/20 bg-rose-300/[0.08] text-rose-200">
              <PracticeSigil kind="command" size={28} />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">A practice, held in trust</div>
              <h2 className="mt-0.5 font-serif text-xl font-medium tracking-tight text-slate-100">
                {role === "dom" ? "Make room for an intention" : "Add to your shared rhythm"}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCreatorOpen((open) => !open)}
            aria-expanded={creatorOpen}
            aria-controls="cp-universal-creator"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-rose-200/25 bg-rose-200/[0.1] px-4 text-sm font-semibold text-rose-100 transition-colors hover:bg-rose-200/[0.16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200/50"
            data-testid="cp-create-toggle"
          >
            <Plus size={16} />
            {creatorOpen ? "Close" : "Create"}
          </button>
        </div>
        {creatorOpen && (
          <div id="cp-universal-creator" className="command-creator-frame mt-4 rounded-xl border border-white/[0.08] bg-[#0B1220] p-3 sm:p-4">
            <UniversalCreator
              role={role}
              side="dynamic"
              onCreate={(type, data) => {
                if (onCreate) onCreate(type, data);
                else if (type === "task") onAssignTask(data.text);
              }}
              isCreating={isAssigning}
            />
          </div>
        )}
      </section>

      <div className="cp-center rounded-xl border border-white/[0.08] bg-[#111113] overflow-hidden">
        <div className="p-4 sm:p-5 space-y-5">
          <div className="cp-rhythm-header flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-950/60 border border-red-800/40 flex items-center justify-center shrink-0">
                <PracticeSigil kind="command" size={29} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white leading-tight">
                  Our shared rhythm
                </h2>
                <p className="text-xs text-zinc-500">
                  {role === "dom" ? "Intentions in your care" : "A place for what matters"}
                </p>
              </div>
            </div>

            <div className="cp-toolbar flex items-center gap-2">
              <div className="inline-flex items-center rounded-lg border border-white/[0.08] bg-[#0B1220] p-0.5" role="group" aria-label="Feed view">
                {(["timeline", "board"] as const).map((view) => (
                  <button
                    key={view}
                    type="button"
                    aria-pressed={viewMode === view}
                    onClick={() => changeView(view)}
                    className={`rounded-md px-2.5 py-1.5 text-[11px] font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200/50 ${
                      viewMode === view ? "bg-[#334155] text-slate-100" : "text-slate-400 hover:text-slate-200"
                    }`}
                    data-testid={`cp-view-${view}`}
                  >
                    {view}
                  </button>
                ))}
              </div>
              {authUser?.isAdmin && (
                <a
                  href="/admin"
                  data-testid="admin-panel-link"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-red-950/60 border border-red-800/40 hover:bg-red-900/60 transition-colors cursor-pointer text-xs font-medium text-red-300"
                >
                  <Shield data-icon-tone="neutral" size={13} />
                  <span>Admin</span>
                </a>
              )}
              <button
                onClick={() => {
                  setSearchOpen(!searchOpen);
                  if (searchOpen) { setSearchQuery(""); setDebouncedSearch(""); }
                }}
                className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                  searchOpen
                    ? "bg-red-950/50 border-red-700/50 text-red-400"
                    : "bg-zinc-900 border-white/[0.07] text-zinc-400 hover:text-zinc-200"
                }`}
                data-testid="cp-search-toggle"
                title="Search protocols"
              >
                <Search data-icon-tone="neutral" size={14} />
              </button>
              <button
                onClick={() => { setIsSelecting(!isSelecting); if (isSelecting) setSelectedIds(new Set()); }}
                className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                  isSelecting
                    ? "bg-red-950/50 border-red-700/50 text-red-400"
                    : "bg-zinc-900 border-white/[0.07] text-zinc-400 hover:text-zinc-200"
                }`}
                data-testid="cp-select-toggle"
                title="Select items"
              >
                <CheckSquare data-icon-tone="neutral" size={14} />
              </button>
              {viewMode === "board" && (
                <button
                  data-testid="cp-edit-layout"
                  onClick={() => setEditingLayout(!editingLayout)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    editingLayout
                      ? "bg-red-950/50 border-red-700/50 text-red-300"
                      : "bg-zinc-900 border-white/[0.07] text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Sliders data-icon-tone="neutral" size={13} />
                  <span>{editingLayout ? "Done" : "Layout"}</span>
                </button>
              )}
              {viewMode === "board" && editingLayout && (
                <button
                  data-testid="cp-reset-layout"
                  onClick={resetLayout}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/[0.07] bg-zinc-900 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  <RotateCcw data-icon-tone="neutral" size={12} />
                  <span>Reset</span>
                </button>
              )}
              {urgentCount > 0 && (
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-950/70 border border-red-700/50 text-xs font-semibold text-red-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  {urgentCount}
                </span>
              )}
              {partnerPresence && (
                <span className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900 border border-white/[0.06] text-xs text-zinc-400">
                  <span className={`w-1.5 h-1.5 rounded-full ${partnerPresence.online ? "bg-red-500" : "bg-zinc-600"}`} />
                  <span>{partnerName?.split(" ")[0] || "Partner"}</span>
                </span>
              )}
            </div>
          </div>

          {activeSimulation && activeSimulation.active && (
            <div className="bg-zinc-950 border border-[#FF6B57]/40 rounded-xl overflow-hidden">
              <div
                data-testid="simulation-banner"
                onClick={() => setBannerExpanded(!bannerExpanded)}
                className="w-full flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-white/[0.02] transition-colors"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setBannerExpanded(!bannerExpanded); }}
              >
                <Flame data-icon-tone="ember" size={15} className="text-[#FF6B57] shrink-0" />
                <div className="flex-1 text-left text-xs">
                  <span className="font-semibold text-[#FF6B57]">Auto-Dom Level {activeSimulation.level} Active</span>
                  <span className="text-zinc-500 ml-2">
                    {activeSimulation.mode === "switch" ? "Switch Mode" : activeSimulation.mode === "sub-dom" ? "Sub & Dom" : "Dom & Sub"}
                  </span>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onLaunchOverlay?.("autodom"); }}
                  className="text-xs text-zinc-400 hover:text-white transition-colors px-2.5 py-1 rounded-md border border-white/[0.08] cursor-pointer"
                  data-testid="simulation-manage-btn"
                >
                  Manage
                </button>
                {bannerExpanded ? <ChevronUp data-icon-tone="neutral" size={14} className="text-zinc-500 shrink-0" /> : <ChevronDown data-icon-tone="neutral" size={14} className="text-zinc-500 shrink-0" />}
              </div>
              {bannerExpanded && (
                <div className="px-4 pb-3 pt-2 border-t border-white/[0.06] space-y-2.5">
                  {activeSimulation.generatedItems && (() => {
                    const gi = activeSimulation.generatedItems as any;
                    const formatLane = (lane: Record<string, number> | undefined) => {
                      if (!lane) return { total: 0, breakdown: "None" };
                      const total = Object.values(lane).reduce((a: number, b: number) => a + b, 0);
                      const breakdown = Object.entries(lane).filter(([, c]) => c > 0).map(([t, c]) => `${c} ${t}`).join(", ");
                      return { total, breakdown: breakdown || "None" };
                    };
                    const domA = formatLane(gi.userA?.dom);
                    const subA = formatLane(gi.userA?.sub);
                    const domB = formatLane(gi.userB?.dom);
                    const subB = formatLane(gi.userB?.sub);
                    const domTotal = domA.total + domB.total;
                    const subTotal = subA.total + subB.total;
                    const domBreakdown = [domA.breakdown !== "None" ? domA.breakdown : "", domB.breakdown !== "None" ? domB.breakdown : ""].filter(Boolean).join(", ") || "None";
                    const subBreakdown = [subA.breakdown !== "None" ? subA.breakdown : "", subB.breakdown !== "None" ? subB.breakdown : ""].filter(Boolean).join(", ") || "None";
                    return (
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="bg-zinc-900/70 rounded-lg p-2.5 border border-white/[0.06]">
                          <div className="text-[11px] font-medium text-red-400 mb-0.5">Dom Side</div>
                          <div className="text-base font-bold text-white tabular-nums">{domTotal}</div>
                          <div className="text-[11px] text-zinc-500 mt-0.5 line-clamp-2">{domBreakdown}</div>
                        </div>
                        <div className="bg-zinc-900/70 rounded-lg p-2.5 border border-white/[0.06]">
                          <div className="text-[11px] font-medium text-[#FF6B57] mb-0.5">Sub Side</div>
                          <div className="text-base font-bold text-white tabular-nums">{subTotal}</div>
                          <div className="text-[11px] text-zinc-500 mt-0.5 line-clamp-2">{subBreakdown}</div>
                        </div>
                      </div>
                    );
                  })()}
                  <button
                    onClick={() => setFilter("simulation")}
                    className="w-full text-center py-1.5 rounded-lg bg-[#FF6B57]/10 border border-[#FF6B57]/30 text-xs font-medium text-[#FF6B57] hover:bg-[#FF6B57]/20 transition-colors cursor-pointer"
                    data-testid="simulation-view-feed"
                  >
                    View in feed
                  </button>
                </div>
              )}
            </div>
          )}

          {searchOpen && (
            <div className="relative">
              <Search data-icon-tone="neutral" size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                ref={searchInputRef}
                data-testid="cp-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Escape") { setSearchOpen(false); setSearchQuery(""); setDebouncedSearch(""); } }}
                placeholder="Search protocols, orders, entries..."
                className="w-full bg-zinc-950 border border-white/10 rounded-lg pl-10 pr-9 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-red-500/50"
              />
              {searchQuery && (
                <button
                  onClick={() => { setSearchQuery(""); setDebouncedSearch(""); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer"
                >
                  <X data-icon-tone="neutral" size={14} />
                </button>
              )}
            </div>
          )}

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none" role="group" aria-label="Filter shared feed">
            {FILTER_OPTIONS.map((option) => {
              const FilterIcon = option.icon;
              return (
                <button
                  type="button"
                  key={option.key}
                  aria-pressed={filter === option.key}
                  onClick={() => setFilter(option.key)}
                  className={`inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200/50 ${
                    filter === option.key
                      ? "border-rose-200/25 bg-rose-200/[0.1] text-rose-100"
                      : "border-white/[0.07] bg-[#0B1220] text-slate-400 hover:text-slate-200"
                  }`}
                  data-testid={`cp-filter-${option.key}`}
                >
                  <FilterIcon size={12} />
                  {option.label}
                </button>
              );
            })}
            {activeSimulation?.active && (
              <button
                type="button"
                aria-pressed={filter === "simulation"}
                onClick={() => setFilter("simulation")}
                className={`inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium transition-colors ${
                  filter === "simulation" ? "border-amber-200/25 bg-amber-200/[0.1] text-amber-100" : "border-white/[0.07] bg-[#0B1220] text-slate-400"
                }`}
                data-testid="cp-filter-simulation"
              >
                <Flame size={12} /> Simulation
              </button>
            )}
          </div>

          <section className="cp-relationship-plan" aria-labelledby="cp-relationship-plan-title" data-testid="cp-relationship-plan">
            <div className="cp-relationship-plan-heading">
              <div>
                <span className="cp-plan-eyebrow">A practice of trust</span>
                <h3 id="cp-relationship-plan-title">Good things to talk through together</h3>
                <p>Choose one conversation at a time. These are invitations, not a scorecard.</p>
              </div>
              <HeartHandshake data-icon-tone="rose" size={21} aria-hidden="true" />
            </div>
            <div className="cp-relationship-steps">
              {relationshipSteps.map((step, index) => {
                const StepIcon = step.icon;
                return (
                  <article
                    className="cp-relationship-step"
                    data-tone={step.tone}
                    data-testid={`cp-relationship-step-${step.key}`}
                    key={step.key}
                  >
                    <div className="cp-relationship-step-top">
                      <span className="cp-relationship-step-icon">
                        <StepIcon data-icon-tone={step.tone} size={16} aria-hidden="true" />
                      </span>
                      <span className="cp-relationship-step-number">0{index + 1}</span>
                    </div>
                    <h4>{step.title}</h4>
                    <p>{step.prompt}</p>
                    <button
                      type="button"
                      className="cp-relationship-step-action"
                      onClick={() => {
                        if ("overlay" in step) onLaunchOverlay?.(step.overlay);
                        else onNavigate?.(step.target);
                      }}
                      data-testid={`cp-relationship-action-${step.key}`}
                    >
                      {step.action}
                      <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="cp-stats-disclosure" data-testid="cp-stats-disclosure">
            <button
              type="button"
              className="cp-stats-toggle"
              onClick={() => setShowStats((visible) => !visible)}
              aria-expanded={showStats}
              aria-controls="cp-relationship-stats"
              data-testid="cp-stats-toggle"
            >
              <span className="flex items-center gap-2">
                <BarChart3 data-icon-tone="neutral" size={15} />
                Relationship stats
              </span>
              <span className="flex items-center gap-1.5">
                {showStats ? "Hide stats" : "Show stats"}
                {showStats ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </span>
            </button>
            {showStats && (
              <div id="cp-relationship-stats" className="cp-relationship-stats" data-testid="cp-relationship-stats">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <MetricCard label="Compliance" value={`${compliancePct}%`} sub={`${completedProtocols}/${totalProtocols}`} color="red" trend={trendData?.completionTrend} />
                  <MetricCard label="Directives" value={pendingTasks.toString()} sub={`${tasks.filter(t => t.done).length} cleared`} color="ember" trend={trendData?.taskTrend} />
                  <MetricCard label="Orders" value={activeOrders.toString()} sub="enforced" color="crimson" trend={trendData?.orderTrend} />
                  <MetricCard label="Rituals" value={activeRituals.toString()} sub="mandated" color="bronze" trend={trendData?.ritualTrend} />
                </div>

                {role === "dom" && (
                  <div className="bg-[#0d0d0f] border border-white/[0.06] rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-zinc-400">Partner Obedience</span>
                      <span className="text-sm font-semibold text-white tabular-nums">{partnerStats?.complianceRate ?? 0}%</span>
                    </div>
                    <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${partnerStats?.complianceRate ?? 0}%`,
                          background: `linear-gradient(90deg, #FF2A3C, ${(partnerStats?.complianceRate ?? 0) >= 80 ? "#FFB800" : "#FF6B57"})`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {recentActivity && recentActivity.length > 0 && (
            <ActivityTimeline entries={recentActivity} onNavigate={onNavigate} />
          )}

          <div>
            {debouncedSearch && sorted.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 px-4">
                <Search data-icon-tone="neutral" size={24} className="text-zinc-700 mb-2" />
                <p className="text-sm font-medium text-zinc-400">No matching results</p>
                <p className="text-xs text-zinc-600 mt-0.5">Nothing matches "{debouncedSearch}"</p>
              </div>
            )}

            {viewMode === "timeline" ? (
              <div className="cp-timeline" data-testid="cp-timeline">
                {sorted.length === 0 ? (
                  <div className="cp-timeline-empty">
                    {debouncedSearch ? "No moments match this view." : "Your shared space is quiet for now."}
                  </div>
                ) : timelineGroups.filter((group) => group.items.length > 0).map((group) => (
                  <section key={group.key} className="cp-timeline-group" aria-labelledby={`cp-group-${group.key}`}>
                    <div className="cp-timeline-heading">
                      <span className={`cp-timeline-marker cp-timeline-marker-${group.key}`} aria-hidden="true" />
                      <div className="min-w-0">
                        <h3 id={`cp-group-${group.key}`} className="text-sm font-semibold text-slate-100">{group.title}</h3>
                        <p className="mt-0.5 text-[11px] text-slate-500">{group.note}</p>
                      </div>
                      <span className="ml-auto rounded-full border border-white/[0.07] bg-[#111827] px-2 py-0.5 text-[10px] tabular-nums text-slate-400">{group.items.length}</span>
                    </div>
                    <div className="cp-timeline-items">
                      {group.items.map((item, index) => (
                        <FeedCard
                          key={`${item.type}-${item.id}-${index}`}
                          item={item}
                          onAction={onAction}
                          role={role}
                          searchQuery={debouncedSearch || undefined}
                          isPinned={pinnedIds.has(item.id)}
                          onTogglePin={togglePin}
                          isSelecting={isSelecting}
                          isSelected={selectedIds.has(item.id)}
                          onToggleSelect={toggleSelect}
                          onDelete={onDelete}
                          onEdit={onEdit}
                          isLive={isLiveItem(item)}
                          onNavigate={onNavigate}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 auto-rows-min" data-testid="cp-window-grid">
              {orderedWindows.map((win) => {
                const WinIcon = win.icon;
                const windowItems = sorted.filter(i => win.types.includes(i.type));
                const size = getWindowSize(win.key);
                const preset = SIZE_PRESETS[size];
                const isEmpty = windowItems.length === 0;
                const colClass = !editingLayout && isEmpty ? "col-span-1" : (preset.colSpan === 2 ? "sm:col-span-2" : "col-span-1");
                const rowClass = !editingLayout && isEmpty ? "row-span-1" : (preset.rowSpan === 3 ? "row-span-3" : preset.rowSpan === 2 ? "row-span-2" : "row-span-1");

                return (
                  <div
                    key={win.key}
                    data-testid={`cp-window-${win.key}`}
                    className={`${colClass} ${rowClass} rounded-xl border bg-[#0d0d0f] overflow-hidden transition-colors ${
                      editingLayout
                        ? "border-white/20"
                        : windowItems.length > 0
                          ? "border-white/[0.11]"
                          : "border-white/[0.05]"
                    }`}
                  >
                    <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-white/[0.05]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: win.borderColor }} />
                        <WinIcon size={13} className="text-zinc-400 shrink-0" />
                        <span className="text-xs font-semibold text-zinc-200 truncate">
                          {win.label.charAt(0) + win.label.slice(1).toLowerCase()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {editingLayout && (
                          <>
                            <button
                              data-testid={`cp-window-move-up-${win.key}`}
                              onClick={() => moveWindow(win.key, "up")}
                              className="p-1 rounded hover:bg-white/10 transition-colors cursor-pointer text-zinc-400 hover:text-white"
                              title="Move up"
                            >
                              <ArrowUp data-icon-tone="neutral" size={11} />
                            </button>
                            <button
                              data-testid={`cp-window-move-down-${win.key}`}
                              onClick={() => moveWindow(win.key, "down")}
                              className="p-1 rounded hover:bg-white/10 transition-colors cursor-pointer text-zinc-400 hover:text-white"
                              title="Move down"
                            >
                              <ArrowDown data-icon-tone="neutral" size={11} />
                            </button>
                            <div className="w-px h-3 bg-white/10 mx-0.5" />
                            {SIZE_CYCLE.map(s => {
                              const isActive = size === s;
                              const sizeIcons: Record<WindowSize, typeof Minimize2> = {
                                compact: Minimize2,
                                standard: SquareIcon,
                                tall: RectangleHorizontal,
                                wide: RectangleHorizontal,
                                large: Maximize2,
                              };
                              const SizeIcon = sizeIcons[s];
                              return (
                                <button
                                  key={s}
                                  data-testid={`cp-window-size-${win.key}-${s}`}
                                  onClick={() => setSpecificSize(win.key, s)}
                                  className={`p-1 rounded transition-colors cursor-pointer ${
                                    isActive
                                      ? "bg-white/15 text-white"
                                      : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                                  }`}
                                  title={SIZE_PRESETS[s].label}
                                  style={s === "tall" ? { transform: "rotate(90deg)" } : undefined}
                                >
                                  <SizeIcon size={10} />
                                </button>
                              );
                            })}
                          </>
                        )}
                        {!editingLayout && (
                          <span
                            className={`text-[11px] font-medium px-2 py-0.5 rounded-full tabular-nums ${
                              windowItems.length > 0
                                ? "bg-white/[0.08] text-zinc-200"
                                : "text-zinc-600"
                            }`}
                          >
                            {windowItems.length}
                          </span>
                        )}
                      </div>
                    </div>

                    {editingLayout ? (
                      <div className="flex flex-col items-center justify-center py-4 px-3">
                        <span className="text-xs font-medium text-zinc-300">{SIZE_PRESETS[size].label}</span>
                        <span className="text-[11px] text-zinc-600 mt-0.5">{preset.colSpan}×{preset.rowSpan}</span>
                      </div>
                    ) : windowItems.length > 0 ? (
                      <div style={{ maxHeight: preset.maxH }} className="overflow-y-auto cp-feed-scroll">
                        <div className="p-2 space-y-1.5">
                          {windowItems.map((item, i) => (
                            <div key={`${item.type}-${item.id}-${i}`}>
                              <FeedCard
                                item={item}
                                onAction={onAction}
                                role={role}
                                searchQuery={debouncedSearch || undefined}
                                isPinned={pinnedIds.has(item.id)}
                                onTogglePin={togglePin}
                                isSelecting={isSelecting}
                                isSelected={selectedIds.has(item.id)}
                                onToggleSelect={toggleSelect}
                                onDelete={onDelete}
                                onEdit={onEdit}
                                isLive={isLiveItem(item)}
                                onNavigate={onNavigate}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="px-3.5 py-2.5 text-xs text-zinc-600">
                        Clear
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            )}
          </div>

          {isSelecting && (
            <div className="sticky bottom-0 pt-2" data-testid="cp-bulk-actions">
              <div className="flex items-center gap-2 p-3 bg-zinc-900 border border-white/10 rounded-xl shadow-lg">
                <span className="text-xs font-semibold text-white">{visibleSelectedCount} selected</span>
                <button
                  onClick={() => {
                    if (visibleSelectedCount === sorted.length) {
                      setSelectedIds(new Set());
                    } else {
                      setSelectedIds(new Set(sorted.map(item => item.id)));
                    }
                  }}
                  className="text-xs font-medium px-2.5 py-1 rounded-lg border border-white/10 hover:bg-white/5 text-zinc-300 transition-colors cursor-pointer"
                  data-testid="cp-select-all"
                >
                  {visibleSelectedCount === sorted.length && sorted.length > 0 ? "Deselect All" : "Select All"}
                </button>
                <div className="flex-1" />
                {visibleSelectedCount > 0 && (
                  <>
                    <Button size="sm" className="h-8 px-3 text-xs bg-red-800 hover:bg-red-700" onClick={handleBulkComplete} data-testid="cp-bulk-complete">
                      Complete
                    </Button>
                    <Button size="sm" className="h-8 px-3 text-xs bg-red-700 hover:bg-red-600" onClick={handleBulkDelete} data-testid="cp-bulk-delete">
                      Remove
                    </Button>
                  </>
                )}
                <button
                  onClick={() => { setSelectedIds(new Set()); setIsSelecting(false); }}
                  className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X data-icon-tone="neutral" size={15} />
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2" data-testid="cp-feature-drawers">
            <FeatureDrawer title="Protocol & Structure" icon={<Flame data-icon-tone="ember" size={15} className="text-red-400" />}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                <DrawerFeatureLink icon={<PracticeSigil kind="rituals" size={24} />} label="Rituals" desc="Mandated routines" href="/rituals" color="text-red-400" />
                <DrawerFeatureLink icon={<PracticeSigil kind="command" size={24} />} label="Standing Orders" desc="Permanent directives" href="/standing-orders" color="text-red-500" />
                <DrawerFeatureLink icon={<Shield data-icon-tone="neutral" size={15} />} label="Limits" desc="Hard boundaries" href="/limits" color="text-zinc-300" />
                <DrawerFeatureLink icon={<Hand data-icon-tone="bronze" size={15} />} label="Permissions" desc="Requests & grants" href="/permission-requests" color="text-red-400" />
                <DrawerFeatureLink icon={<Target data-icon-tone="ember" size={15} />} label="Desired Changes" desc="Required modifications" href="/desired-changes" color="text-[#FF6B57]" />
              </div>
            </FeatureDrawer>

            <FeatureDrawer title="Communication & Bond" icon={<HeartPulse data-icon-tone="ember" size={15} className="text-[#FF6B57]" />}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                {onLaunchOverlay && (
                  <>
                    <button
                      data-testid="launch-whisper-chamber"
                      onClick={() => onLaunchOverlay("whisper-chamber")}
                      className="flex items-center gap-3 px-3 py-2.5 bg-zinc-950/70 border border-white/[0.06] rounded-lg hover:border-[#FF6B57]/50 hover:bg-zinc-900/80 transition-colors cursor-pointer text-left"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#FF6B57]/10 border border-[#FF6B57]/30 flex items-center justify-center shrink-0 text-[#FF6B57]">
                        <PracticeSigil kind="communication" size={24} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-zinc-200">Whisper Chamber</div>
                        <div className="text-[11px] text-zinc-500 truncate">Private messaging</div>
                      </div>
                    </button>
                    <button
                      data-testid="launch-confession-booth"
                      onClick={() => onLaunchOverlay("confession-booth")}
                      className="flex items-center gap-3 px-3 py-2.5 bg-zinc-950/70 border border-white/[0.06] rounded-lg hover:border-[#FF6B57]/50 hover:bg-zinc-900/80 transition-colors cursor-pointer text-left"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#FF6B57]/10 border border-[#FF6B57]/30 flex items-center justify-center shrink-0 text-[#FF6B57]">
                        <Eye data-icon-tone="security" size={15} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-zinc-200">Confession Booth</div>
                        <div className="text-[11px] text-zinc-500 truncate">Private confessions & review</div>
                      </div>
                    </button>
                  </>
                )}
                <DrawerFeatureLink icon={<Heart data-icon-tone="communication" size={15} />} label="Devotions" desc="Acts of service" href="/devotions" color="text-[#FF6B57]" />
                <DrawerFeatureLink icon={<AlertTriangle data-icon-tone="crimson" size={15} />} label="Conflicts" desc="Dispute resolution" href="/conflicts" color="text-red-400" />
                <DrawerFeatureLink icon={<FileSignature data-icon-tone="neutral" size={15} />} label="Contracts" desc="Binding agreements" href="/contracts" color="text-[#FF6B57]" />
                <DrawerFeatureLink icon={<BookOpen data-icon-tone="neutral" size={15} />} label="Journal" desc="Reflections & logs" href="/journal" color="text-[#FF6B57]" />
              </div>
            </FeatureDrawer>

            <FeatureDrawer title="Records & Growth" icon={<Award data-icon-tone="gold" size={15} className="text-[#FFB800]" />}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                <DrawerFeatureLink icon={<Star data-icon-tone="gold" size={15} />} label="Ratings" desc="Performance scores" href="/ratings" color="text-[#FFB800]" />
                <DrawerFeatureLink icon={<Award data-icon-tone="gold" size={15} />} label="Achievements" desc="Earned marks" href="/achievements" color="text-[#FFB800]" />
                <DrawerFeatureLink icon={<BarChart3 data-icon-tone="neutral" size={15} />} label="Analytics" desc="Charts & insights" href="/analytics" color="text-[#FF6B57]" />
                <DrawerFeatureLink icon={<Timer data-icon-tone="ember" size={15} />} label="Countdown" desc="Upcoming events" href="/countdown-events" color="text-[#FF6B57]" />
                <DrawerFeatureLink icon={<Lock data-icon-tone="security" size={15} />} label="Protocol Lockbox" desc="Sealed orders" href="/protocol-lockbox" color="text-red-400" />
                <DrawerFeatureLink icon={<GraduationCap data-icon-tone="neutral" size={15} />} label="Training Programs" desc="Multi-week curricula" href="/training-programs" color="text-[#FF6B57]" />
                {onNavigate && (
                  <button
                    data-testid="drawer-link-ascension-path"
                    onClick={() => onNavigate("ascension-path")}
                    className="flex items-center gap-3 px-3 py-2.5 bg-zinc-950/70 border border-white/[0.06] rounded-lg hover:border-[#FFB800]/45 hover:bg-zinc-900/80 transition-colors cursor-pointer text-left"
                  >
                    <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-white/[0.06] flex items-center justify-center shrink-0 text-[#FFB800]">
                      <Crown data-icon-tone="gold" size={15} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-zinc-200">Ascension Path</div>
                      <div className="text-[11px] text-zinc-500 truncate">Progression & milestones</div>
                    </div>
                  </button>
                )}
              </div>
            </FeatureDrawer>

            {authUser?.isAdmin && (
              <div className="pt-2 border-t border-white/[0.06]">
                <DrawerFeatureLink icon={<Shield data-icon-tone="neutral" size={15} />} label="Admin Panel" desc="Master controls" href="/admin" color="text-red-400" />
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-1">
            {role === "dom" && (
              <>
                <button
                  data-testid="cp-toggle-controls"
                  onClick={() => setShowControlPanel(!showControlPanel)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#0d0d0f] border border-white/[0.07] text-xs font-medium text-zinc-300 hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Crown data-icon-tone="gold" size={14} className="text-red-500" />
                    Direct Control
                  </span>
                  {showControlPanel ? <ChevronUp data-icon-tone="neutral" size={14} className="text-zinc-500" /> : <ChevronDown data-icon-tone="neutral" size={14} className="text-zinc-500" />}
                </button>

                {showControlPanel && (
                  <div className="space-y-3 pt-1">
                    <div className="bg-[#0d0d0f] border border-white/[0.06] rounded-xl p-3.5">
                      <div className="text-xs font-medium text-zinc-400 mb-2 flex items-center gap-1.5">
                        <PracticeSigil kind="command" size={18} /> Instant Order
                      </div>
                      <div className="flex gap-2">
                        <input
                          data-testid="cp-input-command"
                          type="text"
                          value={commandInput}
                          onChange={(e) => setCommandInput(e.target.value)}
                          onKeyDown={(e) => { if (e.key === "Enter" && commandInput.trim() && onQuickCommand) { onQuickCommand(commandInput); setCommandInput(""); } }}
                          placeholder="Issue an order..."
                          className="flex-1 bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-red-500/50"
                        />
                        <Button
                          size="sm"
                          className="bg-red-700 hover:bg-red-600 h-9 px-3 cursor-pointer"
                          disabled={!commandInput.trim()}
                          onClick={() => { if (commandInput.trim() && onQuickCommand) { onQuickCommand(commandInput); setCommandInput(""); } }}
                        >
                          <SendHorizonal data-icon-tone="communication" size={14} />
                        </Button>
                      </div>
                    </div>

                    <div className="bg-[#0d0d0f] border border-white/[0.06] rounded-xl p-3.5">
                      <div className="text-xs font-medium text-zinc-400 mb-2 flex items-center gap-1.5">
                        <Timer data-icon-tone="ember" size={12} className="text-red-400" /> Timed Demand
                      </div>
                      <div className="space-y-2">
                        <input
                          data-testid="cp-input-demand"
                          type="text"
                          value={demandMessage}
                          onChange={(e) => setDemandMessage(e.target.value)}
                          placeholder="What must they do?"
                          className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-red-500/50"
                        />
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-zinc-500">Minutes:</span>
                          <input
                            data-testid="cp-input-demand-dur"
                            type="number"
                            min={1}
                            max={120}
                            value={demandDuration}
                            onChange={(e) => setDemandDuration(Number(e.target.value))}
                            className="w-16 bg-zinc-950 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-red-500/50 text-center"
                          />
                          <Button
                            size="sm"
                            className="bg-red-700 hover:bg-red-600 ml-auto h-8 text-xs px-3 cursor-pointer"
                            disabled={!demandMessage.trim()}
                            onClick={() => { if (demandMessage.trim() && onDemandTimer) { onDemandTimer(demandMessage, demandDuration); setDemandMessage(""); } }}
                          >
                            Set
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2.5">
                      <div className="flex-1 bg-[#0d0d0f] border border-white/[0.06] rounded-xl p-3.5 flex items-center justify-between">
                        <div>
                          <div className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                            <Lock data-icon-tone="security" size={12} className="text-red-400" /> Lockdown
                          </div>
                          <p className="text-[11px] text-zinc-500 mt-0.5">Restrict to directives</p>
                        </div>
                        <button
                          data-testid="cp-lockdown-toggle"
                          onClick={() => onToggleLockdown && onToggleLockdown(!lockdownStatus)}
                          className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${lockdownStatus ? "bg-red-600" : "bg-zinc-800 border border-zinc-700"}`}
                        >
                          <div className={`w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${lockdownStatus ? "translate-x-5" : "translate-x-0"}`} />
                        </button>
                      </div>
                      {enforcementLevel !== undefined && enforcementLevel > 1 && (
                        <div className="bg-red-950/30 border border-red-800/30 rounded-xl p-3.5 text-center min-w-[84px]">
                          <div className="text-[11px] text-red-400 font-medium">Enforce</div>
                          <div className="text-base font-bold text-red-400">Lv.{enforcementLevel}</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {role === "sub" && enforcementLevel !== undefined && enforcementLevel > 1 && (
              <div className="bg-red-950/30 border border-red-800/30 rounded-xl p-3 text-center">
                <div className="text-xs text-red-400 font-medium">Enforcement Active</div>
                <div className="text-base font-bold text-red-400">Level {enforcementLevel}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, sub, color, trend }: { label: string; value: string; sub: string; color: string; trend?: number[] }) {
  const colorMap: Record<string, { text: string; sparkColor: string }> = {
    red: { text: "text-[#FF2A3C]", sparkColor: "#FF2A3C" },
    crimson: { text: "text-[#FF2A3C]", sparkColor: "#FF2A3C" },
    blood: { text: "text-[#FF2A3C]", sparkColor: "#FF2A3C" },
    dark: { text: "text-[#FF2A3C]", sparkColor: "#FF2A3C" },
    rose: { text: "text-[#FF6B57]", sparkColor: "#FF6B57" },
    slate: { text: "text-zinc-300", sparkColor: "#64748b" },
    gold: { text: "text-[#FFB800]", sparkColor: "#FFB800" },
    bronze: { text: "text-[#FF6B57]", sparkColor: "#FF6B57" },
    ember: { text: "text-[#FF6B57]", sparkColor: "#FF6B57" },
  };
  const c = colorMap[color] || colorMap.red;

  return (
    <div className="bg-[#0d0d0f] border border-white/[0.06] rounded-xl px-3.5 py-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-zinc-500">{label}</span>
        <TrendArrow data={trend} />
      </div>
      <div className="flex items-end justify-between gap-2 mt-1">
        <div>
          <div className={`text-xl font-bold ${c.text} tabular-nums leading-none`}>{value}</div>
          <div className="text-[11px] text-zinc-600 mt-1">{sub}</div>
        </div>
        {trend && trend.length > 1 && (
          <Sparkline data={trend} color={c.sparkColor} width={44} height={16} />
        )}
      </div>
    </div>
  );
}
