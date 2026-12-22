import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { ArrowUpRight, BellRing, Check, Clock3, Inbox, Send } from "lucide-react";
import { PageBreadcrumb } from "@/components/page-breadcrumb";
import { Button } from "@/components/ui/button";
import { useMarkNotificationRead, usePartnerRequests } from "@/lib/hooks";
import type { Notification } from "@shared/schema";

type RequestBox = "incoming" | "sent";

const fallbackPaths: Record<string, string> = {
  tasks: "/playroom?view=command-center",
  dares: "/playroom?view=command-center",
  rewards: "/playroom?view=command-center",
  punishments: "/playroom?view=command-center",
  rituals: "/rituals",
  "standing-orders": "/standing-orders",
  "permission-requests": "/permission-requests",
  "desired-changes": "/desired-changes",
  conflicts: "/conflicts",
  wagers: "/wagers",
  devotions: "/devotions",
  secrets: "/secrets",
  limits: "/limits",
  ratings: "/ratings",
  "countdown-events": "/countdown-events",
  "play-sessions": "/play-sessions",
  "obedience-trials": "/obedience-trials",
  "sealed-orders": "/protocol-lockbox",
  "endurance-challenges": "/endurance-challenges",
  "intensity-sessions": "/intensity-ladder",
  contracts: "/contracts",
  "scene-scripts": "/scene-scripts",
  media: "/locked-media",
  "sensation-spins": "/sensation-roulette",
};

function getTargetPath(notification: Notification) {
  if (notification.targetPath) return notification.targetPath;
  return notification.resource ? fallbackPaths[notification.resource] ?? "/requests" : "/requests";
}

function getStatus(notification: Notification, box: RequestBox) {
  if (box === "incoming") {
    return notification.read ? "Seen" : "New";
  }
  if (notification.requestStatus === "responded") return "Response received";
  if (notification.read) return "Seen";
  return "Sent";
}

function StatusIcon({ status }: { status: string }) {
  if (status === "Response received") return <Check className="text-emerald-300" size={14} />;
  if (status === "Seen") return <Check className="text-sky-300" size={14} />;
  return <Clock3 className="text-amber-300" size={14} />;
}

function RequestCard({
  notification,
  box,
  onOpen,
}: {
  notification: Notification;
  box: RequestBox;
  onOpen: (notification: Notification) => void;
}) {
  const status = getStatus(notification, box);
  const tone = notification.type === "alert"
    ? "border-orange-300/25 bg-orange-300/[0.035]"
    : notification.type === "partner_activity"
      ? "border-sky-300/20 bg-sky-300/[0.025]"
      : "border-white/[0.08] bg-white/[0.02]";
  const timestamp = notification.createdAt ? new Date(notification.createdAt).toLocaleString() : "";
  const label = notification.resource
    ? notification.resource.replace(/[-_]/g, " ")
    : "Partner update";

  return (
    <article
      className={`cursor-pointer rounded-xl border p-4 transition-colors ${tone} ${!notification.read && box === "incoming" ? "ring-1 ring-sky-300/15" : ""}`}
      data-request-id={notification.resourceId || undefined}
      data-notification-id={notification.id}
      tabIndex={-1}
      onClick={() => onOpen(notification)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
              {label}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
              <StatusIcon status={status} />
              {status}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-slate-100">{notification.text}</p>
          <time className="mt-2 block text-[11px] text-slate-500">{timestamp}</time>
        </div>
        <Button
          type="button"
          size="sm"
          className="shrink-0 bg-slate-100 text-slate-950 hover:bg-white"
          onClick={(event) => {
            event.stopPropagation();
            onOpen(notification);
          }}
        >
          Open
          <ArrowUpRight size={14} className="ml-1" />
        </Button>
      </div>
    </article>
  );
}

export default function RequestsPage() {
  const [, setLocation] = useLocation();
  const [box, setBox] = useState<RequestBox>("incoming");
  const { data, isLoading, isError } = usePartnerRequests();
  const markRead = useMarkNotificationRead();

  const items = useMemo(
    () => (box === "incoming" ? data?.incoming ?? [] : data?.sent ?? []),
    [box, data],
  );

  const openRequest = (notification: Notification) => {
    if (box === "incoming" && !notification.read) {
      markRead.mutate(notification.id);
    }
    setLocation(getTargetPath(notification));
    window.setTimeout(() => window.dispatchEvent(new Event("request-focus")), 80);
  };

  return (
    <main className="min-h-screen bg-[#09090B] px-4 py-5 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <PageBreadcrumb current="Requests" />

        <header className="mb-6 rounded-2xl border border-slate-700/70 bg-[#141418] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-300/10 text-sky-200 ring-1 ring-sky-300/15">
              <BellRing size={20} />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sky-200/80">Shared requests</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">Your request inbox</h1>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-400">
                See what your partner sent, open the exact item, and follow the response from either side.
              </p>
            </div>
          </div>
        </header>

        <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-white/[0.07] bg-[#111114] p-1">
          <button
            type="button"
            onClick={() => setBox("incoming")}
            aria-pressed={box === "incoming"}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              box === "incoming" ? "bg-sky-300/10 text-sky-100 ring-1 ring-sky-300/20" : "text-slate-400 hover:text-white"
            }`}
          >
            <Inbox size={16} />
            For me
            {!!data?.incoming.filter((item) => !item.read).length && (
              <span className="rounded-full bg-sky-300 px-1.5 text-[10px] font-bold leading-5 text-slate-950">
                {data.incoming.filter((item) => !item.read).length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setBox("sent")}
            aria-pressed={box === "sent"}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              box === "sent" ? "bg-violet-300/10 text-violet-100 ring-1 ring-violet-300/20" : "text-slate-400 hover:text-white"
            }`}
          >
            <Send size={15} />
            I sent
          </button>
        </div>

        <section aria-live="polite" className="space-y-3">
          {isLoading && <p className="py-10 text-center text-sm text-slate-500">Loading requests…</p>}
          {isError && (
            <div className="rounded-xl border border-orange-300/20 bg-orange-300/[0.04] p-4 text-sm text-orange-100">
              Requests could not be loaded. Refresh and try again.
            </div>
          )}
          {!isLoading && !isError && items.length === 0 && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#111114] px-5 py-12 text-center">
              <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-slate-300/[0.07] text-slate-400">
                {box === "incoming" ? <Inbox size={18} /> : <Send size={17} />}
              </div>
              <h2 className="text-sm font-medium text-slate-200">
                {box === "incoming" ? "Nothing waiting for you" : "Nothing sent yet"}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {box === "incoming"
                  ? "New requests and partner responses will stay here until you open them."
                  : "Requests and updates you send will appear here with delivery and response status."}
              </p>
            </div>
          )}
          {items.map((notification) => (
            <RequestCard
              key={notification.id}
              notification={notification}
              box={box}
              onOpen={openRequest}
            />
          ))}
        </section>
      </div>
    </main>
  );
}
