import { useEffect, useRef, useState } from "react";
import { Bell, Check, ChevronRight, X } from "lucide-react";

export interface NotificationCenterItem {
  id: string;
  text: string;
  type: string;
  read: boolean;
  createdAt: string | Date | null;
  targetPath?: string | null;
  resource?: string | null;
  resourceId?: string | null;
}

interface NotificationCenterProps {
  notifications: NotificationCenterItem[];
  onMarkRead: (id: string) => void;
  onDismiss: (id: string) => void;
  onOpenFeed: () => void;
  onOpenNotification: (notification: NotificationCenterItem) => void;
}

function getTimeLabel(createdAt: string | Date | null) {
  if (!createdAt) return "";
  const timestamp = new Date(createdAt).getTime();
  if (!Number.isFinite(timestamp)) return "";
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60_000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / (24 * 60))}d ago`;
}

function getNotificationTone(type: string) {
  if (type === "alert") return "alert";
  if (type === "partner_activity") return "activity";
  return "neutral";
}

export function NotificationCenter({
  notifications,
  onMarkRead,
  onDismiss,
  onOpenFeed,
  onOpenNotification,
}: NotificationCenterProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const unreadCount = notifications.filter((notification) => !notification.read).length;
  const recentNotifications = [
    ...notifications.filter((notification) => !notification.read),
    ...notifications.filter((notification) => notification.read),
  ].slice(0, 8);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div className="relative z-50" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="relative grid h-9 w-9 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.025] text-slate-300 transition-colors hover:border-sky-300/25 hover:bg-sky-300/[0.07] hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/50"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={open}
        aria-controls="global-notification-panel"
        data-testid="notification-center-toggle"
      >
        <Bell data-icon-tone="sky" size={16} />
        {unreadCount > 0 && (
          <span
            className="absolute -right-1 -top-1 min-w-[1.1rem] rounded-full border border-[#0b1220] bg-[#0ea5e9] px-1 text-center text-[9px] font-bold leading-[1.1rem] text-[#06121b]"
            data-testid="notification-unread-count"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          id="global-notification-panel"
          className="fixed right-3 top-[4.5rem] w-[min(23rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0b1220]/[0.98] shadow-[0_24px_70px_rgba(0,0,0,.62)] backdrop-blur-xl"
          role="dialog"
          aria-label="Notifications"
          data-testid="notification-center-panel"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Notifications</h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {unreadCount > 0 ? `${unreadCount} unread` : "You’re all caught up"}
              </p>
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-medium text-sky-300 transition-colors hover:bg-sky-300/[0.08] hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/50"
              onClick={() => {
                setOpen(false);
                onOpenFeed();
              }}
              data-testid="notification-open-feed"
            >
              Open Requests
              <ChevronRight size={13} />
            </button>
          </div>

          <div className="max-h-[min(65vh,24rem)] overflow-y-auto p-2">
            {recentNotifications.length === 0 ? (
              <div className="px-3 py-8 text-center">
                <Bell data-icon-tone="sky" className="mx-auto mb-2 text-slate-500" size={19} />
                <p className="text-xs text-slate-300">Nothing new right now.</p>
                <p className="mt-1 text-[11px] text-slate-500">New assignments and updates will appear here.</p>
              </div>
            ) : (
              <ul className="space-y-1">
                {recentNotifications.map((notification) => {
                  const tone = getNotificationTone(notification.type);
                  return (
                    <li
                      key={notification.id}
                      className={`notification-center-item ${notification.read ? "is-read" : "is-unread"}`}
                      data-tone={tone}
                    >
                      <button
                        type="button"
                        className="min-w-0 flex-1 px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/50"
                        aria-label={`Open notification: ${notification.text}`}
                        onClick={() => {
                          if (!notification.read) onMarkRead(notification.id);
                          setOpen(false);
                          onOpenNotification(notification);
                        }}
                      >
                        <span className="flex items-center gap-2">
                          {!notification.read && <span className="notification-center-dot" aria-hidden="true" />}
                          <span className="notification-center-label">
                            {notification.type === "alert"
                              ? "ACTION NEEDED"
                              : notification.type === "partner_activity"
                                ? "PARTNER UPDATE"
                                : "UPDATE"}
                          </span>
                          <time className="ml-auto shrink-0 text-[10px] text-slate-500">
                            {getTimeLabel(notification.createdAt)}
                          </time>
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-slate-200">
                          {notification.text}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="mr-2 grid h-7 w-7 shrink-0 place-items-center rounded-md text-slate-500 transition-colors hover:bg-white/[0.06] hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/50"
                        onClick={() => onDismiss(notification.id)}
                        aria-label="Dismiss notification"
                        data-testid={`notification-center-dismiss-${notification.id}`}
                      >
                        <X size={13} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          {unreadCount > 0 && (
            <div className="border-t border-white/[0.07] px-4 py-2.5">
              <p className="flex items-center gap-1.5 text-[10px] text-slate-500">
                <Check size={11} className="text-emerald-400" />
                Open an item to go straight to its request or response.
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
