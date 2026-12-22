import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

export interface LiveNotification {
  text?: string;
  type?: string;
  resource?: string;
  resourceId?: string;
  targetPath?: string | null;
}

const notificationQueryKeys: Record<string, string[]> = {
  tasks: ["/api/tasks", "/api/partner/tasks"],
  dares: ["/api/dares"],
  rewards: ["/api/rewards"],
  punishments: ["/api/punishments"],
  journal: ["/api/journal", "/api/journal/shared"],
  pair: ["/api/pair/partner", "/api/pair/partner/stats"],
  rituals: ["/api/rituals", "/api/partner/rituals"],
  "standing-orders": ["/api/standing-orders", "/api/partner/standing-orders"],
  "permission-requests": ["/api/permission-requests"],
  "desired-changes": ["/api/desired-changes"],
  conflicts: ["/api/conflicts"],
  wagers: ["/api/wagers"],
  devotions: ["/api/devotions"],
  secrets: ["/api/secrets"],
  limits: ["/api/limits"],
  ratings: ["/api/ratings"],
  "countdown-events": ["/api/countdown-events"],
  "play-sessions": ["/api/play-sessions"],
  accusations: ["/api/accusations"],
  "demand-timers": ["/api/demand-timers"],
  "quick-commands": ["/api/quick-commands"],
  "obedience-trials": ["/api/obedience-trials"],
  "sealed-orders": ["/api/sealed-orders", "/api/sealed-orders/created"],
  "endurance-challenges": ["/api/endurance-challenges", "/api/endurance-challenges/created"],
  interrogations: ["/api/interrogation-sessions"],
  confessions: ["/api/confessions"],
  "intensity-sessions": ["/api/intensity-sessions"],
  checkins: ["/api/checkins"],
  simulation: ["/api/simulation/active"],
  whispers: ["/api/whispers", "/api/whispers/unread"],
  tribunals: ["/api/tribunals", "/api/tribunals/current"],
  media: ["/api/media/locked"],
  lockdown: ["/api/partner/lockdown"],
  streaks: ["/api/streaks", "/api/streaks/flames"],
  "live-sessions": ["/api/play-sessions/active-live", "/api/play-sessions"],
  contracts: ["/api/contracts"],
  "scene-scripts": ["/api/scene-scripts"],
  aftercare: ["/api/aftercare"],
  "sensation-spins": ["/api/sensation-spins"],
  stickers: ["/api/stickers", "/api/sticker-board"],
};

const sharedNotificationQueryKeys = [
  "/api/activity",
  "/api/partner/activity",
  "/api/user/stats",
  "/api/pair/partner/stats",
];

export function useSSE(
  enabled: boolean = true,
  onNotification?: (notification: LiveNotification) => void,
) {
  const qc = useQueryClient();
  const esRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notificationHandlerRef = useRef(onNotification);
  notificationHandlerRef.current = onNotification;

  useEffect(() => {
    if (!enabled) return;

    let attempts = 0;

    function connect() {
      if (esRef.current) {
        esRef.current.close();
      }

      const es = new EventSource("/api/sse", { withCredentials: true });
      esRef.current = es;

      es.onopen = () => {
        attempts = 0;
        qc.invalidateQueries({ queryKey: ["/api/practice-focus"] });
        qc.invalidateQueries({ queryKey: ["/api/void"] });
      };

      for (const eventName of ["void-state", "void-item", "void-item-status", "void-cleared"]) {
        es.addEventListener(eventName, () => {
          qc.invalidateQueries({ queryKey: ["/api/void"] });
          qc.invalidateQueries({ queryKey: ["/api/obedience-trials"] });
          qc.invalidateQueries({ queryKey: ["/api/tasks"] });
          qc.invalidateQueries({ queryKey: ["/api/partner/tasks"] });
        });
      }

      es.addEventListener("live-session-started", () => {
        qc.invalidateQueries({ queryKey: ["/api/play-sessions/active-live"] });
        qc.invalidateQueries({ queryKey: ["/api/play-sessions"] });
      });

      es.addEventListener("live-session-updated", () => {
        qc.invalidateQueries({ queryKey: ["/api/play-sessions/active-live"] });
      });

      es.addEventListener("live-session-ended", () => {
        qc.invalidateQueries({ queryKey: ["/api/play-sessions/active-live"] });
        qc.invalidateQueries({ queryKey: ["/api/play-sessions"] });
      });

      es.addEventListener("interrogation-started", () => {
        qc.invalidateQueries({ queryKey: ["/api/interrogation-sessions"] });
        qc.invalidateQueries({ queryKey: ["/api/interrogation-sessions/active"] });
      });

      es.addEventListener("interrogation-answered", () => {
        qc.invalidateQueries({ queryKey: ["/api/interrogation-sessions"] });
        qc.invalidateQueries({ queryKey: ["/api/interrogation-sessions/active"] });
      });

      es.addEventListener("interrogation-graded", () => {
        qc.invalidateQueries({ queryKey: ["/api/interrogation-sessions"] });
        qc.invalidateQueries({ queryKey: ["/api/interrogation-sessions/active"] });
      });

      es.addEventListener("whisper-received", () => {
        qc.invalidateQueries({ queryKey: ["/api/whispers"] });
        qc.invalidateQueries({ queryKey: ["/api/whispers/unread"] });
      });

      es.addEventListener("summon-received", () => {
        qc.invalidateQueries({ queryKey: ["/api/whispers"] });
        qc.invalidateQueries({ queryKey: ["/api/whispers/unread"] });
      });

      es.addEventListener("notification", (event) => {
        qc.invalidateQueries({ queryKey: ["/api/notifications"] });
        qc.invalidateQueries({ queryKey: ["/api/requests"] });
        qc.invalidateQueries({ queryKey: ["/api/dashboard-init"] });
        for (const queryKey of sharedNotificationQueryKeys) {
          qc.invalidateQueries({ queryKey: [queryKey] });
        }
        try {
          const notification = JSON.parse((event as MessageEvent<string>).data) as LiveNotification;
          for (const queryKey of notificationQueryKeys[notification.resource ?? ""] ?? []) {
            qc.invalidateQueries({ queryKey: [queryKey] });
          }
          notificationHandlerRef.current?.(notification);
        } catch {
          // Keep query refreshes working even if a future event payload is malformed.
        }
      });

      es.addEventListener("practice-focus-updated", () => {
        qc.invalidateQueries({ queryKey: ["/api/practice-focus"] });
      });

      es.addEventListener("presence", () => {
        qc.invalidateQueries({ queryKey: ["/api/presence"] });
      });

      es.addEventListener("simulation-activated", () => {
        qc.invalidateQueries({ queryKey: ["/api/simulation/active"] });
        qc.invalidateQueries({ queryKey: ["/api/tasks"] });
        qc.invalidateQueries({ queryKey: ["/api/partner/tasks"] });
        qc.invalidateQueries({ queryKey: ["/api/rituals"] });
        qc.invalidateQueries({ queryKey: ["/api/standing-orders"] });
        qc.invalidateQueries({ queryKey: ["/api/dares"] });
        qc.invalidateQueries({ queryKey: ["/api/punishments"] });
        qc.invalidateQueries({ queryKey: ["/api/rewards"] });
        qc.invalidateQueries({ queryKey: ["/api/wagers"] });
        qc.invalidateQueries({ queryKey: ["/api/devotions"] });
        qc.invalidateQueries({ queryKey: ["/api/sealed-orders"] });
        qc.invalidateQueries({ queryKey: ["/api/countdown-events"] });
        qc.invalidateQueries({ queryKey: ["/api/endurance-challenges"] });
        qc.invalidateQueries({ queryKey: ["/api/obedience-trials"] });
        qc.invalidateQueries({ queryKey: ["/api/sensation-cards"] });
        qc.invalidateQueries({ queryKey: ["/api/accusations"] });
        qc.invalidateQueries({ queryKey: ["/api/desired-changes"] });
        qc.invalidateQueries({ queryKey: ["/api/confessions"] });
        qc.invalidateQueries({ queryKey: ["/api/aftercare-items"] });
        qc.invalidateQueries({ queryKey: ["/api/permission-requests"] });
        qc.invalidateQueries({ queryKey: ["/api/dashboard-init"] });
      });

      es.addEventListener("simulation-deactivated", () => {
        qc.invalidateQueries({ queryKey: ["/api/simulation/active"] });
        qc.invalidateQueries({ queryKey: ["/api/tasks"] });
        qc.invalidateQueries({ queryKey: ["/api/partner/tasks"] });
        qc.invalidateQueries({ queryKey: ["/api/rituals"] });
        qc.invalidateQueries({ queryKey: ["/api/standing-orders"] });
        qc.invalidateQueries({ queryKey: ["/api/dares"] });
        qc.invalidateQueries({ queryKey: ["/api/punishments"] });
        qc.invalidateQueries({ queryKey: ["/api/rewards"] });
        qc.invalidateQueries({ queryKey: ["/api/wagers"] });
        qc.invalidateQueries({ queryKey: ["/api/devotions"] });
        qc.invalidateQueries({ queryKey: ["/api/sealed-orders"] });
        qc.invalidateQueries({ queryKey: ["/api/countdown-events"] });
        qc.invalidateQueries({ queryKey: ["/api/endurance-challenges"] });
        qc.invalidateQueries({ queryKey: ["/api/obedience-trials"] });
        qc.invalidateQueries({ queryKey: ["/api/sensation-cards"] });
        qc.invalidateQueries({ queryKey: ["/api/accusations"] });
        qc.invalidateQueries({ queryKey: ["/api/desired-changes"] });
        qc.invalidateQueries({ queryKey: ["/api/confessions"] });
        qc.invalidateQueries({ queryKey: ["/api/aftercare-items"] });
        qc.invalidateQueries({ queryKey: ["/api/permission-requests"] });
        qc.invalidateQueries({ queryKey: ["/api/dashboard-init"] });
      });

      es.onerror = () => {
        es.close();
        esRef.current = null;
        attempts++;
        const delay = Math.min(1000 * Math.pow(2, attempts), 30000);
        reconnectTimeoutRef.current = setTimeout(connect, delay);
      };
    }

    connect();

    return () => {
      if (esRef.current) {
        esRef.current.close();
        esRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [enabled, qc]);
}
