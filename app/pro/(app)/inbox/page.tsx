"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Inbox, Clock, AlertTriangle, PlayCircle, Send, ChevronRight,
  Calendar as CalendarIcon, Sparkles, Filter, Zap,
} from "lucide-react";
import { Header } from "@/components/Header";
import { EmptyState } from "@/components/EmptyState";
import {
  loadInbox, type InboxItem,
} from "@/lib/projects-store";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import { duration } from "@/lib/time";

const REASON_META: Record<InboxItem["reason"], {
  he: string;
  en: string;
  icon: typeof Inbox;
  tone: "danger" | "gold" | "plum" | "sage" | "violet";
}> = {
  hold_expired:    { he: "ההחזקה נגמרה", en: "Hold expired",            icon: AlertTriangle, tone: "danger" },
  deadline_passed: { he: "הדדליין עבר", en: "Deadline passed",         icon: AlertTriangle, tone: "danger" },
  hold_expiring:   { he: "ההחזקה נגמרת היום", en: "Hold ends today",      icon: Clock,         tone: "gold" },
  deadline_today:  { he: "דדליין היום", en: "Due today",        icon: Clock,         tone: "gold" },
  to_review:       { he: "טייפ לצפייה", en: "Tape to review",        icon: PlayCircle,    tone: "plum" },
  avail_waiting:   { he: "מחכה לזמינות", en: "Awaiting availability",       icon: CalendarIcon,  tone: "violet" },
  offer_pending:   { he: "הצעה מחכה", en: "Offer pending",        icon: Send,          tone: "sage" },
};

const TONE_CLS: Record<string, string> = {
  danger:  "bg-danger/15 text-danger border-danger/30",
  gold:    "bg-hi/45 text-gold border-transparent",
  plum:    "bg-plum/15 text-plum-light border-plum/30",
  sage:    "bg-sage/15 text-sage border-sage/30",
  violet:  "bg-violet/15 text-violet border-violet/30",
};

function formatUrgency(reason: InboxItem["reason"], ms: number | undefined, he: boolean): string {
  if (!ms) return "";
  const span = duration(ms, he);
  if (reason === "hold_expired" || reason === "deadline_passed") {
    return he ? `לפני ${span || "רגע"}` : `${span || "moments"} ago`;
  }
  if (reason === "hold_expiring" || reason === "deadline_today") {
    if (Math.abs(ms) < 3600_000) return he ? "בשעה הקרובה" : "within the hour";
    return he ? `עוד ${span}` : `${span} left`;
  }
  if (Math.abs(ms) < 3600_000) return he ? "חדש" : "New";
  return he ? `מחכה ${span}` : `waiting ${span}`;
}

export default function ProInboxPage() {
  const { lang } = useT();
  const he = lang === "he";
  const L = (h: string, e: string) => (he ? h : e);
  const [items, setItems] = useState<InboxItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<"all" | "urgent" | "review">("all");

  useEffect(() => {
    setItems(loadInbox());
    setLoaded(true);
  }, []);

  const filtered = useMemo(() => {
    if (filter === "urgent") {
      return items.filter((i) =>
        i.reason === "hold_expired" ||
        i.reason === "deadline_passed" ||
        i.reason === "hold_expiring" ||
        i.reason === "deadline_today"
      );
    }
    if (filter === "review") {
      return items.filter((i) => i.reason === "to_review");
    }
    return items;
  }, [items, filter]);

  const counts = useMemo(() => ({
    all: items.length,
    urgent: items.filter((i) =>
      i.reason === "hold_expired" ||
      i.reason === "deadline_passed" ||
      i.reason === "hold_expiring" ||
      i.reason === "deadline_today"
    ).length,
    review: items.filter((i) => i.reason === "to_review").length,
  }), [items]);

  return (
    <div className="min-h-dvh bg-bg pb-24">
      <Header
        back
        title={`${lang === "he" ? "תיבת פעולות" : "Action Inbox"} (${counts.all})`}
        right={counts.review > 0 && (
          <Link
            href="/pro/triage"
            className="text-[0.6875rem] text-gold font-semibold inline-flex items-center gap-1"
          >
            <Zap className="w-3 h-3" /> {L("סקירה מהירה", "Quick review")}
          </Link>
        )}
      />

      {/* Filter pills */}
      <div className="px-4 mt-2 flex gap-1.5">
        {([
          { k: "all" as const, label: L("הכל", "All"), n: counts.all },
          { k: "urgent" as const, label: L("דחוף", "Urgent"), n: counts.urgent },
          { k: "review" as const, label: L("לצפייה", "To review"), n: counts.review },
        ]).map((f) => (
          <button
            key={f.k}
            onClick={() => setFilter(f.k)}
            className={cn(
              "px-3.5 h-9 rounded-full text-xs font-semibold transition",
              filter === f.k
                ? "bg-gold text-on-accent"
                : "bg-bg-elevated border border-border text-text-muted"
            )}
          >
            {f.label} <span className="tnum opacity-70">{f.n}</span>
          </button>
        ))}
      </div>

      {loaded && filtered.length === 0 ? (
        <EmptyState
          icon={Inbox}
          tone="gold"
          title={items.length === 0 ? L("הכל מטופל", "All caught up") : L("אין כאן כלום כרגע", "Nothing here right now")}
          description={items.length === 0
            ? L("טייפים חדשים, החזקות שעומדות להיגמר והצעות שמחכות לתשובה יופיעו כאן.", "New tapes, holds about to end and pending offers show up here.")
            : L("אפשר לבדוק בקטגוריה אחרת.", "Try another filter.")}
          ctaLabel={L("חזרה לסטודיו", "Back to studio")}
          ctaHref="/pro/dashboard"
        />
      ) : (
        <div className="px-4 pt-4 space-y-2">
          {filtered.map((item, i) => {
            const meta = REASON_META[item.reason];
            const Icon = meta.icon;
            const cls = TONE_CLS[meta.tone];
            const href = `/pro/projects/${item.project.id}/role/${item.role.id}/submission/${item.submission.id}`;
            return (
              <motion.div
                key={item.submission.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Link
                  href={href}
                  className="block rounded-2xl bg-bg-elevated border border-border overflow-hidden hover:border-gold/30 transition"
                >
                  <div className="flex items-center gap-3 p-3">
                    <img
                      src={item.submission.talentPhoto}
                      alt={item.submission.talentName}
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={cn("inline-flex items-center gap-1 text-[0.6875rem] px-1.5 py-0.5 rounded-full border font-semibold whitespace-nowrap", cls)}>
                          <Icon className="w-2.5 h-2.5" /> {L(meta.he, meta.en)}
                        </span>
                        <span className="text-[0.6875rem] text-text-subtle tnum">
                          {formatUrgency(item.reason, item.urgencyMs, he)}
                        </span>
                      </div>
                      <div className="text-sm font-semibold mt-1 truncate">
                        {item.submission.talentName}
                      </div>
                      <div className="text-[0.6875rem] text-text-muted mt-0.5 truncate">
                        {item.project.title} · {item.role.name}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-text-muted shrink-0" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
