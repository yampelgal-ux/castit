"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import {
  Zap, X, Check, Clock as ClockIcon, Sparkles, ChevronLeft,
  Volume2, VolumeX, ExternalLink, Loader2,
} from "lucide-react";
import { Header } from "@/components/Header";
import { EmptyState } from "@/components/EmptyState";
import {
  loadTriageQueue, moveToCallback, moveToHold, rejectSubmission,
  type Submission, type Role, type Project,
} from "@/lib/projects-store";
import { cn } from "@/lib/utils";
import { notifyTalentStageChange } from "@/lib/notifications-store";
import { useT } from "@/lib/i18n";
import { haptic } from "@/lib/haptics";
import { useTapeSrc } from "@/lib/use-tape-src";

type QueueItem = { submission: Submission; role: Role; project: Project };

type Decision = "callback" | "hold" | "pass";

export default function ProTriagePage() {
  const { t, dir, lang } = useT();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [history, setHistory] = useState<{ id: string; decision: Decision; prev: Submission }[]>([]);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-15, 15]);
  const callbackOpacity = useTransform(x, [0, 100], [0, 1]);
  const passOpacity = useTransform(x, [-100, 0], [1, 0]);
  const holdOpacity = useTransform(y, [-100, 0], [1, 0]);

  useEffect(() => {
    setQueue(loadTriageQueue());
    setLoaded(true);
  }, []);

  const current = queue[idx];
  const remaining = queue.length - idx;

  function decide(decision: Decision) {
    if (!current) return;
    const sub = current.submission;
    haptic("medium");
    if (decision === "callback") moveToCallback(sub.id);
    else if (decision === "hold") moveToHold(sub.id, undefined, 48);
    else rejectSubmission(sub.id);
    // Let the talent know right away (a pass goes out with the polite default note).
    notifyTalentStageChange(
      decision === "callback" ? "callback" : decision === "hold" ? "hold" : "rejected",
      sub.talentName, current.project.title, current.role.name, sub.id,
    );

    setHistory((h) => [...h, { id: sub.id, decision, prev: sub }]);
    setIdx((i) => i + 1);
    x.set(0);
    y.set(0);
  }

  function undo() {
    const last = history.at(-1);
    if (!last) return;
    // Reload queue from store to get fresh state
    // Note: this won't put the talent back at the current position if they moved,
    // but the original-state submission is preserved in history for record purposes.
    haptic("light");
    setHistory((h) => h.slice(0, -1));
    setIdx((i) => Math.max(0, i - 1));
    // We rely on the page reload / next decision to refetch. For best UX,
    // immediately patch the local queue back.
    setQueue((q) => {
      const copy = [...q];
      // Replace the item that was at idx-1 with its original state so the
      // user sees what they had before deciding.
      const prevIdx = Math.max(0, idx - 1);
      copy[prevIdx] = { ...copy[prevIdx], submission: last.prev };
      return copy;
    });
  }

  // Reset video on card change
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  }, [idx]);

  const currentTapeSrc = useTapeSrc(current?.submission.tapes.at(-1));

  if (!loaded) return <div className="min-h-dvh bg-bg" />;

  if (queue.length === 0) {
    return (
      <div className="min-h-dvh bg-bg" dir={dir}>
        <Header back title={t("tri.title")} />
        <EmptyState
          icon={Zap}
          tone="gold"
          title={t("tri.empty")}
          description={t("tri.emptyDesc")}
          ctaLabel={t("tri.backDash")}
          ctaHref="/pro/dashboard"
        />
      </div>
    );
  }

  if (!current) {
    return (
      <div className="min-h-dvh bg-bg" dir={dir}>
        <Header back title={t("tri.title")} />
        <div className="px-4 mt-10 text-center">
          <Sparkles className="w-12 h-12 text-gold mx-auto" />
          <h2 className="font-display text-2xl mt-4">{t("tri.done")}</h2>
          <p className="text-sm text-text-muted mt-2">
            {t("tri.reviewed", { n: history.length })}
          </p>
          <div className="mt-6 grid grid-cols-3 gap-2 max-w-xs mx-auto">
            <div className="text-center p-3 rounded-2xl bg-success/10 border border-success/30">
              <div className="font-display text-2xl text-success font-bold">
                {history.filter((h) => h.decision === "callback").length}
              </div>
              <div className="text-[0.6875rem] text-text-muted mt-1">{t("tri.callback")}</div>
            </div>
            <div className="text-center p-3 rounded-2xl bg-sage/10 border border-sage/30">
              <div className="font-display text-2xl text-sage font-bold">
                {history.filter((h) => h.decision === "hold").length}
              </div>
              <div className="text-[0.6875rem] text-text-muted mt-1">{t("tri.hold")}</div>
            </div>
            <div className="text-center p-3 rounded-2xl bg-bg-elevated border border-border">
              <div className="font-display text-2xl text-text-muted font-bold">
                {history.filter((h) => h.decision === "pass").length}
              </div>
              <div className="text-[0.6875rem] text-text-muted mt-1">{t("tri.pass")}</div>
            </div>
          </div>
          <div className="mt-8 flex gap-2 justify-center">
            <Link href="/pro/inbox" className="px-4 h-10 rounded-full bg-bg-elevated border border-border text-xs font-semibold inline-flex items-center">
              {t("tri.actionInbox")}
            </Link>
            <Link href="/pro/dashboard" className="px-4 h-10 rounded-full bg-gold text-on-accent text-xs font-semibold inline-flex items-center">
              {t("tri.dashboard")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sub = current.submission;
  const lastTape = sub.tapes.at(-1);

  return (
    <div className="min-h-dvh bg-bg overflow-hidden">
      <Header
        back
        title={t("tri.titleCount", { a: idx + 1, b: queue.length })}
        right={
          <button
            onClick={undo}
            disabled={history.length === 0}
            className="h-10 px-2 -me-2 text-xs font-semibold disabled:opacity-40"
          >
            {t("tri.undo")}
          </button>
        }
      />

      {/* Progress bar */}
      <div className="px-4 mt-1">
        <div className="h-1 rounded-full bg-border overflow-hidden">
          <div
            className="h-full bg-gold transition-all duration-200"
            style={{ width: `${(idx / queue.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Card stack */}
      <div className="relative px-4 mt-4" style={{ height: "calc(100dvh - 256px)", minHeight: 360 }}>
        <AnimatePresence>
          <motion.div
            key={sub.id}
            className="absolute inset-x-4 top-0 rounded-3xl bg-bg-elevated border border-border overflow-hidden shadow-2xl"
            style={{ x, y, rotate, height: "100%" }}
            drag
            dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
            dragElastic={0.6}
            onDragEnd={(_, info) => {
              if (info.offset.x > 120) decide("callback");
              else if (info.offset.x < -120) decide("pass");
              else if (info.offset.y < -120) decide("hold");
              else { x.set(0); y.set(0); }
            }}
          >
            {/* Decision overlays */}
            <motion.div
              style={{ opacity: callbackOpacity }}
              className="absolute top-6 left-6 z-20 px-3 py-1.5 rounded-xl bg-success text-white font-display text-lg font-bold border-2 border-success rotate-[-12deg]"
            >
              {t("tri.callback")}
            </motion.div>
            <motion.div
              style={{ opacity: passOpacity }}
              className="absolute top-6 right-6 z-20 px-3 py-1.5 rounded-xl bg-danger text-white font-display text-lg font-bold border-2 border-danger rotate-[12deg]"
            >
              {t("tri.pass")}
            </motion.div>
            <motion.div
              style={{ opacity: holdOpacity }}
              className="absolute top-1/4 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 rounded-xl bg-sage text-white font-display text-lg font-bold border-2 border-sage"
            >
              {t("tri.hold")}
            </motion.div>

            {/* Video / poster */}
            <div className="relative w-full bg-black" style={{ aspectRatio: "9/16", maxHeight: "65%" }}>
              {currentTapeSrc ? (
                <video
                  ref={videoRef}
                  src={currentTapeSrc}
                  poster={lastTape?.posterUrl}
                  className="w-full h-full object-cover"
                  autoPlay
                  loop
                  muted={muted}
                  playsInline
                />
              ) : lastTape?.posterUrl ? (
                <img src={lastTape.posterUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full grid place-items-center text-text-subtle text-xs">
                  {t("tri.noTape")}
                </div>
              )}

              {/* Mute toggle */}
              {currentTapeSrc && (
                <button
                  onClick={() => setMuted((m) => !m)}
                  aria-label={lang === "he" ? (muted ? "הפעלת הקול" : "השתקה") : muted ? "Unmute" : "Mute"}
                  className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-black/60 backdrop-blur grid place-items-center text-white"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              )}

              {/* Round indicator */}
              {sub.tapes.length > 1 && (
                <div className="absolute top-3 right-3 text-[0.6875rem] px-2 py-0.5 rounded-full bg-black/60 backdrop-blur text-white font-semibold tracking-wider">
                  {t("tri.round", { n: sub.tapes.length })}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="p-4 flex-1 flex flex-col">
              <div className="flex items-center gap-3">
                <img
                  src={sub.talentPhoto}
                  alt={sub.talentName}
                  className="w-11 h-11 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-base font-semibold">{sub.talentName}</div>
                  <div className="text-[0.6875rem] text-text-muted truncate">
                    {current.project.title} · {current.role.name}
                  </div>
                </div>
                <Link
                  href={`/pro/projects/${current.project.id}/role/${current.role.id}/submission/${sub.id}`}
                  className="w-8 h-8 rounded-full bg-bg border border-border grid place-items-center text-text-muted shrink-0"
                  aria-label={lang === "he" ? "לכל הפרטים" : "Open full submission"}
                  onClick={(e) => e.stopPropagation()}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              {sub.tapes.at(-1)?.note && (
                <p className="text-[0.6875rem] text-text-muted leading-relaxed mt-3 line-clamp-3 utext">
                  &quot;{sub.tapes.at(-1)!.note}&quot;
                </p>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Decision buttons */}
      <div className="mt-4 px-8 flex items-center justify-center gap-8" dir="ltr">
        <button
          onClick={() => decide("pass")}
          className="w-14 h-14 rounded-full bg-bg-elevated border-2 border-danger/50 text-danger grid place-items-center shadow-lg active:scale-95 transition"
          aria-label={t("tri.pass")}
        >
          <X className="w-7 h-7" strokeWidth={2.5} />
        </button>
        <button
          onClick={() => decide("hold")}
          className="w-12 h-12 rounded-full bg-bg-elevated border-2 border-sage/50 text-sage grid place-items-center shadow-lg active:scale-95 transition"
          aria-label={t("tri.hold")}
        >
          <ClockIcon className="w-5 h-5" strokeWidth={2.5} />
        </button>
        <button
          onClick={() => decide("callback")}
          className="w-14 h-14 rounded-full bg-success text-white grid place-items-center shadow-xl active:scale-95 transition"
          aria-label={t("tri.callback")}
        >
          <Check className="w-7 h-7" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
