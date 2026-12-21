import React, { useState, useMemo } from "react";
import { Scroll, CheckCircle2, Circle, Clock, Repeat, Shield, ChevronDown, ChevronUp, Flame } from "lucide-react";

interface ProtocolScrollProps {
  rituals: any[];
  standingOrders: any[];
  tasks: any[];
  role: "dom" | "sub";
  onComplete?: (type: string, id: string) => void;
}

type FrequencyGroup = "daily" | "weekly" | "monthly" | "standing";

export function ProtocolScroll({ rituals, standingOrders, tasks, role, onComplete }: ProtocolScrollProps) {
  const [expandedGroup, setExpandedGroup] = useState<FrequencyGroup | null>("daily");

  const activeRituals = useMemo(() => rituals.filter((r: any) => r.active), [rituals]);
  const activeOrders = useMemo(() => standingOrders.filter((o: any) => o.status === "active"), [standingOrders]);
  const recurringTasks = useMemo(() => tasks.filter((t: any) => !t.done), [tasks]);

  const mapRitual = (r: any) => ({
    id: r.id,
    type: "ritual" as const,
    title: r.title,
    description: r.description,
    timeOfDay: r.timeOfDay,
    completed: r.lastCompleted && new Date(r.lastCompleted).toDateString() === new Date().toDateString(),
    streak: r.missedCount === 0 ? "active" : "broken",
    missedCount: r.missedCount || 0,
  });

  const dailyItems = useMemo(
    () => activeRituals.filter((r: any) => (r.frequency || "daily") === "daily").map(mapRitual),
    [activeRituals]
  );

  const weeklyItems = useMemo(
    () => activeRituals.filter((r: any) => r.frequency === "weekly").map(mapRitual),
    [activeRituals]
  );

  const monthlyItems = useMemo(
    () => activeRituals.filter((r: any) => r.frequency === "monthly").map(mapRitual),
    [activeRituals]
  );

  const standingItems = useMemo(() => {
    return [
      ...activeOrders.map((o: any) => ({
        id: o.id,
        type: "standing_order" as const,
        title: o.title || o.text,
        description: o.description,
        priority: o.priority || "standard",
      })),
      ...recurringTasks.map((t: any) => ({
        id: t.id,
        type: "task" as const,
        title: t.text,
        description: null,
        priority: "standard",
      })),
    ];
  }, [activeOrders, recurringTasks]);

  const groups: { key: FrequencyGroup; label: string; icon: any; items: any[]; color: string }[] = [
    { key: "daily", label: "Daily Rites", icon: Flame, items: dailyItems, color: "#FF6B57" },
    { key: "weekly", label: "Weekly Protocols", icon: Repeat, items: weeklyItems, color: "#FF6B57" },
    { key: "monthly", label: "Monthly Observances", icon: Clock, items: monthlyItems, color: "#FF6B57" },
    { key: "standing", label: "Standing Orders", icon: Shield, items: standingItems, color: "#FF2A3C" },
  ];

  const totalItems = dailyItems.length + weeklyItems.length + monthlyItems.length + standingItems.length;
  const completedToday = dailyItems.filter((i) => i.completed).length;

  if (totalItems === 0) return null;

  return (
    <div
      className="rounded-xl border border-white/[0.08] bg-[#111113] overflow-hidden"
      data-testid="protocol-scroll"
    >
      <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Scroll data-icon-tone="neutral" className="w-4 h-4 text-[#FF6B57]" />
          <div>
            <h2 className="text-sm font-semibold text-zinc-100 leading-tight">Protocol Scroll</h2>
            <p className="text-[11px] text-zinc-500">
              {role === "dom" ? "Edicts & Mandates" : "Duties & Devotions"}
            </p>
          </div>
        </div>

        {dailyItems.length > 0 && (
          <div className="text-xs text-zinc-400 bg-zinc-900 border border-white/[0.06] rounded-md px-2.5 py-1">
            <span className={completedToday === dailyItems.length ? "text-[#FFB800] font-semibold" : "text-zinc-200 font-semibold"}>
              {completedToday}/{dailyItems.length}
            </span>
            <span className="text-zinc-500 ml-1">today</span>
          </div>
        )}
      </div>

      <div className="divide-y divide-white/[0.05]">
        {groups.map((group) => {
          if (group.items.length === 0) return null;
          const isExpanded = expandedGroup === group.key;
          const GroupIcon = group.icon;

          return (
            <div key={group.key} data-testid={`scroll-group-${group.key}`}>
              <button
                className="w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-white/[0.02] transition-colors cursor-pointer"
                onClick={() => setExpandedGroup(isExpanded ? null : group.key)}
                data-testid={`scroll-toggle-${group.key}`}
              >
                <GroupIcon className="w-3.5 h-3.5 shrink-0" style={{ color: group.color }} />
                <span className="flex-1 text-left text-xs font-medium text-zinc-200">
                  {group.label}
                </span>
                <span className="text-[11px] text-zinc-500 tabular-nums">
                  {group.items.length}
                </span>
                {isExpanded ? (
                  <ChevronUp data-icon-tone="neutral" className="w-3.5 h-3.5 text-zinc-500" />
                ) : (
                  <ChevronDown data-icon-tone="neutral" className="w-3.5 h-3.5 text-zinc-500" />
                )}
              </button>

              {isExpanded && (
                <div className="px-4 pb-3 space-y-1.5">
                  {group.items.map((item: any) => (
                    <ScrollItem
                      key={`${item.type}-${item.id}`}
                      item={item}
                      groupColor={group.color}
                      onComplete={onComplete}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ScrollItem({
  item,
  groupColor,
  onComplete,
}: {
  item: any;
  groupColor: string;
  onComplete?: (type: string, id: string) => void;
}) {
  const isCompleted = item.completed;
  const isRitual = item.type === "ritual";

  return (
    <div
      className={`flex items-start gap-2.5 px-3 py-2 rounded-lg border transition-colors ${
        isCompleted
          ? "bg-zinc-900/40 border-white/[0.04] opacity-65"
          : "bg-zinc-950/60 border-white/[0.06]"
      }`}
      data-testid={`scroll-item-${item.type}-${item.id}`}
    >
      {onComplete && isRitual && !isCompleted && (
        <button
          className="shrink-0 mt-0.5 text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer"
          onClick={() => onComplete(item.type, item.id)}
          data-testid={`scroll-complete-${item.id}`}
        >
          <Circle data-icon-tone="neutral" className="w-4 h-4" />
        </button>
      )}
      {isCompleted && (
        <CheckCircle2 data-icon-tone="neutral" className="w-4 h-4 shrink-0 mt-0.5" style={{ color: groupColor }} />
      )}
      {!isRitual && (
        <Shield data-icon-tone="neutral" className="w-3.5 h-3.5 shrink-0 mt-1 text-zinc-500" />
      )}

      <div className="flex-1 min-w-0">
        <div className={`text-sm leading-snug truncate ${isCompleted ? "line-through text-zinc-500" : "text-zinc-200"}`}>
          {item.title}
        </div>
        {item.description && (
          <p className="text-xs text-zinc-500 mt-0.5 truncate">{item.description}</p>
        )}
        <div className="flex items-center gap-2.5 mt-1">
          {item.timeOfDay && (
            <span className="flex items-center gap-1 text-[11px] text-zinc-500">
              <Clock data-icon-tone="neutral" className="w-3 h-3" />
              {item.timeOfDay}
            </span>
          )}
          {isRitual && item.streak === "active" && item.missedCount === 0 && (
            <span className="flex items-center gap-0.5 text-[11px] text-[#FF6B57]">
              <Flame data-icon-tone="ember" className="w-3 h-3" />
              streak
            </span>
          )}
          {item.priority && item.priority !== "standard" && (
            <span
              className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                item.priority === "critical"
                  ? "bg-red-950/70 text-red-400 border border-red-800/40"
                  : "bg-[#FFB800]/10 text-[#FFB800] border border-[#FFB800]/30"
              }`}
            >
              {item.priority}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
