"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar as CalIcon, Clock, Film, CheckCircle2, AlertTriangle, CalendarPlus } from "lucide-react";
import { addToCalendar, absUrl } from "@/lib/ics";
import { Header } from "@/components/Header";
import { EmptyState } from "@/components/EmptyState";
import { StageBadge } from "@/components/StageBadge";
import {
  loadProjects, loadRoles, loadSubmissions,
  type Project, type Role, type Submission,
} from "@/lib/projects-store";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

type Event = {
  date: Date;
  kind: "deadline" | "shoot" | "callback" | "booked";
  title: string;
  subtitle: string;
  href: string;
  urgent?: boolean;
};

// Optional planning view — pulls deadlines, shoot dates, callbacks, bookings.
export default function ProCalendarPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [subs, setSubs] = useState<Submission[]>([]);
  const { lang } = useT();
  const he = lang === "he";
  const L = (h: string, e: string) => (he ? h : e);

  useEffect(() => {
    setProjects(loadProjects());
    setRoles(loadRoles());
    setSubs(loadSubmissions());
  }, []);

  const events: Event[] = useMemo(() => {
    const out: Event[] = [];
    const projById: Record<string, Project> = Object.fromEntries(projects.map((p) => [p.id, p]));
    const roleById: Record<string, Role> = Object.fromEntries(roles.map((r) => [r.id, r]));

    // Role deadlines + shoot dates
    roles.forEach((r) => {
      const p = projById[r.projectId];
      if (!p) return;
      if (r.deadline) {
        const d = new Date(r.deadline);
        if (!isNaN(+d)) {
          out.push({
            date: d,
            kind: "deadline",
            title: `${L("הגשת טייפ", "Tape due")} — ${r.name}`,
            subtitle: p.title,
            href: `/pro/projects/${p.id}/role/${r.id}`,
            urgent: d.getTime() - Date.now() < 86400000 * 3,
          });
        }
      }
      // shootDates can be free-form; try to parse start date if it looks ISO-ish
      if (r.shootDates) {
        const isoMatch = r.shootDates.match(/\d{4}-\d{2}-\d{2}/);
        const d = isoMatch ? new Date(isoMatch[0]) : null;
        if (d && !isNaN(+d)) {
          out.push({
            date: d,
            kind: "shoot",
            title: `${L("צילומים", "Shoot")} — ${r.name}`,
            subtitle: `${p.title} · ${r.shootDates}`,
            href: `/pro/projects/${p.id}/role/${r.id}`,
          });
        }
      }
    });

    // Callbacks + bookings — pinned to decidedAt for ordering
    subs.forEach((s) => {
      const r = roleById[s.roleId];
      const p = r ? projById[r.projectId] : null;
      if (!p || !r) return;
      if (s.stage === "callback" && s.decidedAt) {
        out.push({
          date: new Date(s.decidedAt),
          kind: "callback",
          title: `${L("קולבק", "Callback")} — ${s.talentName}`,
          subtitle: `${r.name} · ${p.title}`,
          href: `/pro/projects/${p.id}/role/${r.id}/submission/${s.id}`,
        });
      }
      if (s.stage === "booked" && s.decidedAt) {
        out.push({
          date: new Date(s.decidedAt),
          kind: "booked",
          title: `${L("נבחר/ה", "Booked")} — ${s.talentName}`,
          subtitle: `${r.name} · ${p.title}`,
          href: `/pro/projects/${p.id}/role/${r.id}/submission/${s.id}`,
        });
      }
    });

    return out.sort((a, b) => +a.date - +b.date);
  }, [projects, roles, subs]);

  // Group by date label
  const grouped = useMemo(() => {
    const map = new Map<string, Event[]>();
    events.forEach((e) => {
      const key = e.date.toDateString();
      const arr = map.get(key) ?? [];
      arr.push(e);
      map.set(key, arr);
    });
    return [...map.entries()];
  }, [events]);

  const upcoming = events.filter((e) => +e.date >= Date.now() - 86400000).length;

  return (
    <div className="min-h-dvh bg-bg pb-24">
      <Header back title={L("יומן", "Calendar")} />

      <div className="px-5 pt-3 space-y-4">
        <div>
          <h1 className="font-display text-3xl tracking-editorial">{L("לוח הזמנים שלך", "Your schedule")}</h1>
          <p className="text-text-muted text-sm mt-1">
            {L("דדליינים, צילומים, קולבקים ובחירות. נמשכים אוטומטית מהפרויקטים שלך.", "Deadlines, shoots, callbacks and bookings — auto-pulled from your projects.")}
          </p>
        </div>

        {events.length === 0 ? (
          <EmptyState
            icon={CalIcon}
            title={L("אין כלום ביומן", "Nothing scheduled")}
            description={L("הוסיפו דדליין לטייפ או תאריכי צילום לתפקידים, והם יופיעו כאן אוטומטית.", "Add tape deadlines or shoot dates to your roles — they'll appear here automatically.")}
          />
        ) : (
          <>
            <div className="rounded-2xl bg-bg-elevated p-3 text-xs text-text-muted">
              <strong className="tnum">{upcoming}</strong> {L("קרובים", "upcoming")} · {events.length} {L("סה״כ", "total")}
            </div>
            <div className="space-y-4">
              {grouped.map(([day, evs]) => (
                <DayGroup key={day} day={day} events={evs} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function DayGroup({ day, events }: { day: string; events: Event[] }) {
  const { lang } = useT();
  const d = new Date(day);
  const isToday = d.toDateString() === new Date().toDateString();
  const isPast = +d < Date.now() - 86400000;
  return (
    <div>
      <div className="flex items-center gap-2 mb-2 px-1">
        <div className={cn(
          "text-xs font-semibold uppercase tracking-wider",
          isToday ? "text-gold" : isPast ? "text-text-subtle" : "text-text-muted"
        )}>
          {d.toLocaleDateString(lang === "he" ? "he-IL" : "en-US", { weekday: "short", month: "short", day: "numeric" })}
          {isToday && (lang === "he" ? " · היום" : " · Today")}
        </div>
      </div>
      <div className="space-y-1.5">
        {events.map((e, i) => <EventRow key={`${e.title}-${i}`} e={e} i={i} />)}
      </div>
    </div>
  );
}

const localDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function EventRow({ e, i }: { e: Event; i: number }) {
  const he = useT().lang === "he";
  const tone = {
    deadline: { icon: Clock,         dot: "bg-hi" },
    shoot:    { icon: Film,          dot: "bg-text" },
    callback: { icon: CheckCircle2,  dot: "bg-text" },
    booked:   { icon: CheckCircle2,  dot: "bg-success" },
  }[e.kind];
  const Icon = tone.icon;
  return (
    <motion.div initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
      <div className="flex items-center rounded-xl sheet">
        <Link href={e.href} className="flex items-center gap-2.5 p-2.5 flex-1 min-w-0">
          <span className="relative w-8 h-8 rounded-lg bg-bg-muted grid place-items-center shrink-0">
            <Icon className="w-4 h-4 text-text-muted" strokeWidth={1.75} />
            <span className={cn("absolute -top-0.5 -end-0.5 w-2 h-2 rounded-full ring-2 ring-bg-elevated", tone.dot)} aria-hidden />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold truncate">{e.title}</div>
            <div className="text-xs text-text-muted truncate">{e.subtitle}</div>
          </div>
          {e.urgent && <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-danger" />}
        </Link>
        <button
          onClick={() => addToCalendar([{
            uid: `${e.kind}_${e.href}_${e.date.getTime()}`, title: e.title, description: e.subtitle, url: absUrl(e.href),
            start: e.kind === "callback" ? e.date.toISOString() : localDay(e.date),
          }], e.title)}
          aria-label={he ? "הוספה ליומן של הטלפון" : "Add to my phone's calendar"}
          className="w-11 h-11 grid place-items-center shrink-0 text-text-muted"
        >
          <CalendarPlus className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
