import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAuth as useClerkAuth } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Clock3, ImagePlus, LoaderCircle, LockKeyhole, Send, ShieldAlert, Unlock, X } from "lucide-react";
import {
  useAuth,
  useClearVoidItems,
  useEnterVoid,
  useMedia,
  useReleaseVoid,
  useRespondToVoidItem,
  useSendVoidItem,
  useUploadMedia,
  useVoidSession,
  type VoidItemRecord,
} from "@/lib/hooks";

const voidScreenStyles = `
@keyframes void-whiteout {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes void-message-in {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes void-release {
  from { opacity: 1; }
  to { opacity: 0; }
}
.void-whiteout { animation: void-whiteout 4s ease-in-out both; }
.void-release { animation: void-release 2.5s ease-in-out forwards; pointer-events: none; }
.void-message-in { animation: void-message-in 350ms ease-out both; }
@media (prefers-reduced-motion: reduce) {
  .void-whiteout { animation-duration: 1ms; }
  .void-release { animation-duration: 1ms; }
  .void-message-in { animation-duration: 1ms; }
}
`;

function formatElapsed(startedAt: string | null, now: number) {
  if (!startedAt) return "0:00";
  const seconds = Math.max(0, Math.floor((now - new Date(startedAt).getTime()) / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`
    : `${minutes}:${String(remainder).padStart(2, "0")}`;
}

function getInstructions(item: VoidItemRecord): Array<{ id: string; instruction: string; status: string }> {
  const raw = item.payload?.instructions;
  if (!Array.isArray(raw)) return [];
  return raw.filter((step): step is { id: string; instruction: string; status: string } =>
    Boolean(step && typeof step === "object" &&
      typeof (step as any).id === "string" &&
      typeof (step as any).instruction === "string" &&
      typeof (step as any).status === "string"),
  );
}

function VoidItemCard({ item, onRespond, disabled }: {
  item: VoidItemRecord;
  onRespond: (action: "acknowledge" | "complete" | "complete_step", stepId?: string, response?: string) => void;
  disabled: boolean;
}) {
  const instructions = getInstructions(item);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const mediaUrl = typeof item.payload?.mediaUrl === "string" ? item.payload.mediaUrl : null;
  const mediaType = item.payload?.mediaType === "video" ? "video" : "image";
  const durationSeconds = typeof item.payload?.durationSeconds === "number" ? item.payload.durationSeconds : null;
  const startedAt = typeof item.payload?.startedAt === "string" ? item.payload.startedAt : null;
  const instructionText = typeof item.payload?.instructions === "string" ? item.payload.instructions : null;
  const trialIsActive = item.payload?.trialStatus === "active";
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!durationSeconds || !startedAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [durationSeconds, startedAt]);

  const remaining = durationSeconds && startedAt
    ? Math.max(0, durationSeconds - Math.floor((now - new Date(startedAt).getTime()) / 1000))
    : null;

  return (
    <article
      className="void-message-in w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_70px_rgba(20,30,45,0.08)] sm:p-7"
      data-void-item-id={item.id}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          {item.sourceFeature === "manual" ? "From your Dom" : item.sourceFeature.replace(/[-_]/g, " ")}
        </p>
        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
          item.status === "completed" ? "bg-emerald-50 text-emerald-800" :
          item.status === "acknowledged" ? "bg-sky-50 text-sky-800" :
          "bg-slate-100 text-slate-600"
        }`}>{item.status}</span>
      </div>
      <h2 className="font-serif text-2xl font-semibold leading-tight text-slate-950 sm:text-3xl">{item.title}</h2>
      {item.content && <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">{item.content}</p>}
      {instructionText && instructionText !== item.title && instructionText !== item.content && (
        <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-800">{instructionText}</p>
      )}

      {remaining !== null && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950">
          <Clock3 size={16} aria-hidden="true" />
          <span>{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")} remaining</span>
        </div>
      )}

      {mediaUrl && mediaType === "image" && (
        <img src={mediaUrl} alt={item.title} className="mt-4 max-h-[42dvh] w-full rounded-xl object-contain" />
      )}
      {mediaUrl && mediaType === "video" && (
        <video src={mediaUrl} controls playsInline className="mt-4 max-h-[42dvh] w-full rounded-xl bg-black" />
      )}

      {instructions.length > 0 && (
        <ol className="mt-5 space-y-2">
          {instructions.map((step, index) => (
            <li key={step.id} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
              <span className="mt-0.5 text-xs font-bold text-slate-500">{index + 1}.</span>
              <div className="min-w-0 flex-1">
                <p className={`text-sm leading-6 ${step.status === "completed" ? "text-slate-400 line-through" : "text-slate-800"}`}>
                  {step.instruction}
                </p>
                {item.sourceFeature === "interrogations" && item.status === "active" && (
                  <textarea
                    value={answers[step.id] || ""}
                    onChange={(event) => setAnswers((current) => ({ ...current, [step.id]: event.target.value }))}
                    placeholder="Your answer"
                    rows={2}
                    maxLength={1000}
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-900 outline-none focus:border-slate-500"
                  />
                )}
              </div>
              {item.sourceFeature === "obedience-trials" && trialIsActive && step.status !== "completed" && item.status !== "completed" && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onRespond("complete_step", step.id)}
                  className="shrink-0 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 disabled:opacity-50"
                >
                  Done
                </button>
              )}
            </li>
          ))}
        </ol>
      )}
      {item.sourceFeature === "obedience-trials" && !trialIsActive && item.status === "active" && (
        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
          Waiting for your Dom to start this trial.
        </p>
      )}

      {item.response && <p className="mt-4 text-xs font-medium text-slate-500">Your response: {item.response}</p>}
      {item.actionRequired && item.status === "active" && (
        <div className="mt-5 flex flex-wrap gap-2">
          {item.itemType === "task" ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onRespond("complete")}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {disabled ? <LoaderCircle className="animate-spin" size={16} /> : <Check size={16} />}
              Complete task
            </button>
          ) : item.sourceFeature === "rituals" ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onRespond("complete")}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {disabled ? <LoaderCircle className="animate-spin" size={16} /> : <Check size={16} />}
              Mark ritual complete
            </button>
          ) : item.sourceFeature === "interrogations" ? (
            <button
              type="button"
              disabled={disabled || instructions.some((step) => !answers[step.id]?.trim())}
              onClick={() => onRespond("complete", undefined, JSON.stringify(answers))}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {disabled ? <LoaderCircle className="animate-spin" size={16} /> : <Send size={16} />}
              Submit answers
            </button>
          ) : item.sourceFeature !== "obedience-trials" ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onRespond("acknowledge")}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {disabled ? <LoaderCircle className="animate-spin" size={16} /> : <Check size={16} />}
              Acknowledge
            </button>
          ) : null}
        </div>
      )}
    </article>
  );
}

export function VoidModeGate({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useClerkAuth();
  const { data: user, isLoading: userLoading } = useAuth();
  const enabled = isLoaded && Boolean(isSignedIn && user);
  const { data: session, isLoading: sessionLoading } = useVoidSession(enabled);
  const queryClient = useQueryClient();
  const responseMutation = useRespondToVoidItem();
  const releaseMutation = useReleaseVoid();
  const hasCheckedSession = useRef(false);
  const wasBlocking = useRef(false);
  const [releaseVisible, setReleaseVisible] = useState(false);
  const [clock, setClock] = useState(Date.now());

  useEffect(() => {
    if (!enabled) return;
    const eventSource = new EventSource("/api/sse", { withCredentials: true });
    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ["/api/void"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    };
    for (const name of ["void-state", "void-item", "void-item-status", "void-cleared"]) {
      eventSource.addEventListener(name, refresh);
    }
    return () => eventSource.close();
  }, [enabled, queryClient]);

  useEffect(() => {
    if (!sessionLoading && session) hasCheckedSession.current = true;
  }, [sessionLoading, session]);

  const shouldBlock = Boolean(user?.voidActive || (session?.active && session.subId === user?.id));
  const subStillChecking = Boolean(user?.role === "sub" && sessionLoading && !hasCheckedSession.current);
  const showVoid = shouldBlock || releaseVisible;
  useEffect(() => {
    if (shouldBlock) {
      wasBlocking.current = true;
      setReleaseVisible(false);
      return;
    }
    if (!wasBlocking.current) return;
    setReleaseVisible(true);
    const timer = window.setTimeout(() => {
      setReleaseVisible(false);
      wasBlocking.current = false;
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [shouldBlock]);

  useEffect(() => {
    if (!showVoid) return;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.clearInterval(timer);
    };
  }, [showVoid]);

  if (!isLoaded || (isSignedIn && userLoading)) return <div className="fixed inset-0 z-[9999] bg-white" aria-hidden="true" />;
  if (!isSignedIn || !user) return <>{children}</>;
  if (subStillChecking && !user.voidActive) return <div className="fixed inset-0 z-[9999] bg-white" aria-label="Checking private mode" />;
  if (!showVoid) {
    return (
      <>
        {children}
        <VoidActivationButton />
      </>
    );
  }

  const visibleItems = (session?.items || []).filter((item) => item.status !== "cleared");
  return (
    <>
      {!shouldBlock && <div className="relative">{children}</div>}
      <main className={`${shouldBlock ? "void-whiteout" : "void-release"} fixed inset-0 z-[9999] flex h-[100dvh] min-h-[100dvh] flex-col overflow-y-auto bg-white text-slate-950`} aria-label="Void" aria-hidden={!shouldBlock}>
        <style>{voidScreenStyles}</style>
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))] sm:px-8">
        <div className="mb-8 flex w-full max-w-2xl items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            <LockKeyhole size={14} aria-hidden="true" />
            <span>The Void</span>
          </div>
          {session?.startedAt && (
            <p className="text-xs tabular-nums text-slate-500" aria-label="Time in the Void">
              {formatElapsed(session.startedAt, clock)}
            </p>
          )}
        </div>

        {visibleItems.length > 0 ? (
          <div className="flex w-full flex-col items-center gap-4">
            {visibleItems.slice().reverse().map((item) => (
              <VoidItemCard
                key={item.id}
                item={item}
                disabled={responseMutation.isPending}
                onRespond={(action, stepId, response) => responseMutation.mutate({ id: item.id, action, stepId, response })}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="mb-5 grid h-14 w-14 place-items-center rounded-full border border-slate-200 bg-slate-50">
              <LockKeyhole size={20} className="text-slate-500" />
            </div>
            <h1 className="font-serif text-3xl text-slate-900">Quiet, for now.</h1>
            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">Your Dom’s next message or request will appear here.</p>
          </div>
        )}

        <div className="mt-auto w-full max-w-2xl pt-8">
          <button
            type="button"
            onClick={() => releaseMutation.mutate({})}
            disabled={releaseMutation.isPending || !shouldBlock}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-950 transition hover:bg-rose-100 disabled:opacity-60"
            aria-label="Safeword: immediately leave the Void"
            data-testid="button-void-safeword"
          >
            <ShieldAlert size={17} />
            {releaseMutation.isPending ? "Releasing…" : "Safeword · Leave the Void"}
          </button>
          {releaseMutation.isError && <p className="mt-2 text-center text-xs text-rose-800">Could not reach the server. Try again; your state remains saved.</p>}
        </div>
      </div>
      </main>
    </>
  );
}

export function VoidActivationButton() {
  const { data: user } = useAuth();
  const enterMutation = useEnterVoid();
  if (user?.role !== "sub" || !user.partnerId || user.voidActive) return null;
  return (
    <button
      type="button"
      onClick={() => enterMutation.mutate({})}
      disabled={enterMutation.isPending}
      className="fixed bottom-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))] right-4 z-[70] inline-flex min-h-11 items-center gap-2 rounded-full border border-violet-300/30 bg-slate-950 px-4 text-xs font-semibold text-violet-100 shadow-xl shadow-black/30 transition hover:bg-slate-900 disabled:opacity-60 sm:bottom-6 sm:right-6"
      data-testid="button-enter-void"
    >
      {enterMutation.isPending ? <LoaderCircle className="animate-spin" size={14} /> : <LockKeyhole size={14} />}
      Void
    </button>
  );
}

export function VoidControlPanel() {
  const { data: user } = useAuth();
  const { data: session } = useVoidSession(Boolean(user?.role === "dom"));
  const sendMutation = useSendVoidItem();
  const releaseMutation = useReleaseVoid();
  const clearMutation = useClearVoidItems();
  const uploadMutation = useUploadMedia();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [requiresResponse, setRequiresResponse] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<{ url: string; type: "image" | "video"; name: string } | null>(null);
  const [now, setNow] = useState(Date.now());
  const fileRef = useRef<HTMLInputElement>(null);
  const subId = session?.subId || "";
  const { data: uploadedMedia = [] } = useMedia("void", subId);
  const visibleItems = useMemo(() => (session?.items || []).filter((item) => item.status !== "cleared"), [session?.items]);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  if (user?.role !== "dom" || !user.partnerId) return null;
  const elapsed = session?.active ? formatElapsed(session.startedAt, now) : null;

  const send = () => {
    if (!title.trim() || (!content.trim() && !selectedMedia)) return;
    sendMutation.mutate({
      title: title.trim(),
      content: content.trim(),
      mediaUrl: selectedMedia?.url,
      mediaType: selectedMedia?.type,
      actionRequired: requiresResponse,
    }, {
      onSuccess: () => {
        setTitle("");
        setContent("");
        setSelectedMedia(null);
        setRequiresResponse(false);
      },
    });
  };

  return (
    <section className="rounded-2xl border border-violet-300/20 bg-violet-300/[0.04] p-4 shadow-[0_16px_45px_rgba(0,0,0,0.18)] sm:p-5" data-testid="void-dom-panel">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <LockKeyhole className="text-violet-200" size={17} />
            <h2 className="text-sm font-semibold text-white">The Void</h2>
            <span className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-wide ${
              session?.active ? "bg-emerald-300/10 text-emerald-200" : "bg-slate-300/10 text-slate-300"
            }`}>
              {session?.active ? "Sub is inside" : "Waiting"}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {session?.active
              ? `${session.subName || "Your partner"} · ${elapsed} elapsed`
              : "When your Sub enters, requests and messages will appear on their white screen."}
          </p>
        </div>
        {session?.active && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => clearMutation.mutate({})}
              disabled={clearMutation.isPending || visibleItems.length === 0}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300/15 px-3 text-xs font-medium text-slate-200 hover:bg-white/[0.06] disabled:opacity-40"
              data-testid="button-clear-void"
            >
              <X size={14} /> Clear screen
            </button>
            <button
              type="button"
              onClick={() => releaseMutation.mutate({})}
              disabled={releaseMutation.isPending}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-violet-200 px-3 text-xs font-semibold text-slate-950 hover:bg-white disabled:opacity-50"
              data-testid="button-release-void"
            >
              <Unlock size={14} /> Release
            </button>
          </div>
        )}
      </div>

      {session?.active && (
        <>
          <div className="mt-4 grid gap-3 rounded-xl border border-white/[0.07] bg-black/20 p-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="space-y-2">
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={160}
                placeholder="Message or request title"
                className="min-h-10 w-full rounded-lg border border-white/10 bg-black/25 px-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-violet-300/40"
              />
              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                maxLength={8000}
                rows={3}
                placeholder="Write the message or instructions…"
                className="w-full resize-y rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-sm leading-6 text-white outline-none placeholder:text-slate-500 focus:border-violet-300/40"
              />
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex min-h-9 items-center gap-2 pr-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={requiresResponse}
                    onChange={(event) => setRequiresResponse(event.target.checked)}
                    className="accent-violet-300"
                  />
                  Request acknowledgment
                </label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file && subId) {
                      uploadMutation.mutate({ file, entityType: "void", entityId: subId });
                    }
                    event.currentTarget.value = "";
                  }}
                  data-testid="input-void-media"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploadMutation.isPending}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-xs text-slate-300 hover:bg-white/[0.05] disabled:opacity-50"
                >
                  <ImagePlus size={14} /> {uploadMutation.isPending ? "Uploading…" : "Attach media"}
                </button>
                {selectedMedia && (
                  <button type="button" onClick={() => setSelectedMedia(null)} className="text-xs text-violet-200 hover:text-white">
                    Remove {selectedMedia.name}
                  </button>
                )}
                {uploadedMedia.map((media) => (
                  <button
                    type="button"
                    key={media.id}
                    onClick={() => setSelectedMedia({
                      url: media.url,
                      type: media.mimeType.startsWith("video/") ? "video" : "image",
                      name: media.originalName,
                    })}
                    className={`max-w-[150px] truncate rounded-md border px-2 py-1 text-[10px] ${
                      selectedMedia?.url === media.url
                        ? "border-violet-200/50 bg-violet-200/10 text-violet-100"
                        : "border-white/10 text-slate-400 hover:text-white"
                    }`}
                    title={media.originalName}
                  >
                    {media.originalName}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={send}
              disabled={sendMutation.isPending || !title.trim() || (!content.trim() && !selectedMedia)}
              className="inline-flex min-h-11 items-center justify-center gap-2 self-end rounded-xl bg-violet-200 px-4 text-sm font-semibold text-slate-950 hover:bg-white disabled:opacity-40 sm:self-auto"
              data-testid="button-send-to-void"
            >
              {sendMutation.isPending ? <LoaderCircle className="animate-spin" size={16} /> : <Send size={16} />}
              Send
            </button>
          </div>
          {visibleItems.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">On the Sub’s screen</p>
              {visibleItems.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-black/15 px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-200">{item.title}</p>
                    <p className="truncate text-[10px] text-slate-500">{item.content || item.sourceFeature}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white/[0.05] px-2 py-1 text-[9px] uppercase tracking-wide text-slate-300">{item.status}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
      {(sendMutation.isError || uploadMutation.isError || releaseMutation.isError || clearMutation.isError) && (
        <p role="alert" className="mt-3 text-xs text-rose-200">The last Void action did not complete. Check your connection and try again.</p>
      )}
    </section>
  );
}
