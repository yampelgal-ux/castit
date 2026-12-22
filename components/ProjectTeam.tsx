"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users2, Plus, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

// Contact list for a project's crew (director, producer, agent). It stays on this
// device and grants nobody access; sharing tapes goes through /pro/approvals.

type Member = {
  id: string;
  name: string;
  email: string;
  role: "Director" | "Producer" | "Agent" | "Assistant" | "Other";
};

function loadMembers(projectId: string): Member[] {
  if (typeof window === "undefined") return [];
  try {
    const all = JSON.parse(localStorage.getItem("castit_project_team_v1") || "{}");
    return all[projectId] ?? [];
  } catch { return []; }
}
function saveMembers(projectId: string, list: Member[]) {
  if (typeof window === "undefined") return;
  const all = JSON.parse(localStorage.getItem("castit_project_team_v1") || "{}");
  all[projectId] = list;
  localStorage.setItem("castit_project_team_v1", JSON.stringify(all));
}

const ROLES: Member["role"][] = ["Director", "Producer", "Agent", "Assistant", "Other"];
const ROLE_HE: Record<Member["role"], string> = { Director: "במאי/ת", Producer: "מפיק/ה", Agent: "סוכן/ת", Assistant: "עוזר/ת ליהוק", Other: "אחר" };

export function ProjectTeam({ projectId }: { projectId: string }) {
  const he = useT().lang === "he";
  const L = (h: string, e: string) => (he ? h : e);
  const [open, setOpen] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [showInvite, setShowInvite] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Member["role"]>("Director");

  useEffect(() => { setMembers(loadMembers(projectId)); }, [projectId]);

  function addMember() {
    if (!name.trim() || !email.trim()) return;
    const next: Member = {
      id: Math.random().toString(36).slice(2, 9),
      name: name.trim(),
      email: email.trim(),
      role,
    };
    const list = [...members, next];
    setMembers(list);
    saveMembers(projectId, list);
    setName(""); setEmail(""); setRole("Director");
    setShowInvite(false);
  }

  function remove(id: string) {
    const list = members.filter((m) => m.id !== id);
    setMembers(list);
    saveMembers(projectId, list);
  }

  return (
    <div className="rounded-2xl border border-border bg-bg-elevated overflow-hidden">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="w-full flex items-center gap-2 p-3">
        <div className="w-8 h-8 rounded-lg bg-bg grid place-items-center shrink-0">
          <Users2 className="w-4 h-4 text-text-muted" />
        </div>
        <div className="flex-1 text-start">
          <div className="text-sm font-semibold">{L("אנשי הצוות", "Crew")}</div>
          <div className="text-[0.6875rem] text-text-muted">
            {members.length === 0
              ? L("במאי, מפיקה, סוכנת: מי עובד איתך על הפרויקט", "Director, producer, agent: who you work with here")
              : L(members.length === 1 ? "איש צוות אחד" : `${members.length} אנשי צוות`, `${members.length} ${members.length === 1 ? "person" : "people"}`)}
          </div>
        </div>
        {members.length > 0 && !open && (
          <div className="flex -space-x-1.5 rtl:space-x-reverse">
            {members.slice(0, 3).map((m) => (
              <div key={m.id} className="w-6 h-6 rounded-full bg-plum/30 border-2 border-bg-elevated text-[0.6875rem] grid place-items-center font-bold">
                {m.name[0]?.toUpperCase()}
              </div>
            ))}
          </div>
        )}
        <ChevronDown className={cn("w-4 h-4 text-text-muted transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="px-3 pb-3 border-t border-border pt-3 space-y-2">
              {members.length === 0 ? (
                <p className="text-xs text-text-muted px-1">
                  {L("רשימת קשר לשימושך, שמורה במכשיר הזה. כדי להראות טייפים לבמאי או למפיקה, שולחים קישור מ״אישורי במאי״.", "A contact list for you, kept on this device. To show tapes to a director or producer, send a link from Director Reviews.")}
                </p>
              ) : (
                members.map((m) => (
                  <div key={m.id} className="flex items-center gap-2.5 p-2 rounded-xl bg-bg border border-border">
                    <div className="w-8 h-8 rounded-full bg-plum/30 grid place-items-center font-bold text-xs shrink-0">
                      {m.name[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate">{m.name}</div>
                      <div className="text-[0.6875rem] text-text-muted truncate">
                        {he ? ROLE_HE[m.role] : m.role} · <bdi>{m.email}</bdi>
                      </div>
                    </div>
                    <button onClick={() => remove(m.id)} aria-label={L(`הסרת ${m.name}`, `Remove ${m.name}`)} className="w-9 h-9 grid place-items-center text-text-muted hover:text-danger">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}

              {!showInvite ? (
                <button
                  onClick={() => setShowInvite(true)}
                  className="w-full h-10 rounded-2xl border border-dashed border-border text-xs text-text-muted hover:text-gold hover:border-gold/40 inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> {L("הוספת איש צוות", "Add a person")}
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-bg border border-border space-y-2">
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder={L("שם", "Name")} aria-label={L("שם", "Name")} dir="auto"
                    className="w-full h-11 px-3 rounded-xl bg-bg-elevated border border-border text-xs outline-none focus:border-gold/60" />
                  <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder={L("מייל", "Email")} aria-label={L("מייל", "Email")} type="email" dir="ltr"
                    className="w-full h-11 px-3 rounded-xl bg-bg-elevated border border-border text-xs outline-none focus:border-gold/60" />
                  <div className="flex flex-wrap gap-1">
                    {ROLES.map((r) => (
                      <button key={r} onClick={() => setRole(r)}
                        className={cn(
                          "h-9 px-3 rounded-full text-xs font-semibold border",
                          role === r ? "bg-gold text-on-accent border-gold" : "bg-bg-elevated text-text border-border"
                        )}
                      >{he ? ROLE_HE[r] : r}</button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => { setShowInvite(false); setName(""); setEmail(""); }}
                      className="h-10 rounded-xl border border-border text-xs font-semibold">{L("ביטול", "Cancel")}</button>
                    <button onClick={addMember} disabled={!name.trim() || !email.trim()}
                      className={cn(
                        "h-10 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1",
                        name.trim() && email.trim() ? "bg-gold text-on-accent" : "bg-bg text-text-subtle"
                      )}
                    >
                      <Plus className="w-3.5 h-3.5" /> {L("הוספה", "Add")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
