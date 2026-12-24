"use client";

// One-tap demo for presentations: opens the app as a casting director or as an
// actor, with sample projects, people and tapes, and no account.
// It only runs on a build with no backend (DEMO_MODE), so it can never touch
// real users or real data. On the live app this page sends you to the demo site.

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clapperboard, Drama, Loader2 } from "lucide-react";
import { Brand } from "@/components/Brand";
import { DEMO_MODE } from "@/lib/cloud/config";
import { DEMO_SITE_URL, enterDemo, type DemoSide as Side } from "@/lib/demo-entry";

export default function DemoPage() {
  const router = useRouter();
  const [busy, setBusy] = useState<Side | null>(null);

  useEffect(() => {
    if (!DEMO_MODE) window.location.replace(DEMO_SITE_URL);
  }, []);

  const go = (side: Side) => {
    if (busy) return;
    setBusy(side);
    enterDemo(side);
    router.push(side === "Casting Pro" ? "/pro/dashboard" : "/feed");
  };

  if (!DEMO_MODE) {
    return (
      <div dir="rtl" className="min-h-dvh grid place-items-center p-8 text-center text-text-muted">
        <div className="inline-flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" aria-hidden /> עוברים לאתר ההדגמה…</div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-dvh flex flex-col px-6 pt-14 pb-10 max-w-md mx-auto">
      <Brand size="lg" />
      <h1 className="mt-8 text-2xl font-display leading-snug">הדגמה של CastIt</h1>
      <p className="mt-2 text-text-muted leading-relaxed">
        בלי הרשמה ובלי משתמש. הכל כאן נתוני דוגמה שנשמרים רק במכשיר הזה. בכל רגע אפשר לעבור צד מהכפתור בראש המסך.
      </p>

      <div className="mt-8 space-y-3">
        <button
          onClick={() => go("Casting Pro")}
          disabled={!!busy}
          className="w-full rounded-2xl bg-hi text-on-hi p-5 text-start flex items-center gap-4 disabled:opacity-60"
        >
          {busy === "Casting Pro" ? <Loader2 className="w-7 h-7 animate-spin shrink-0" aria-hidden /> : <Clapperboard className="w-7 h-7 shrink-0" aria-hidden />}
          <span>
            <span className="block text-lg font-semibold">הצד של המלהק</span>
            <span className="block text-sm opacity-80">פרויקטים, תפקידים, טייפים שהגיעו, קולבקים ושליחה לבמאי</span>
          </span>
        </button>

        <button
          onClick={() => go("Talent")}
          disabled={!!busy}
          className="w-full rounded-2xl border border-border bg-bg-elevated p-5 text-start flex items-center gap-4 disabled:opacity-60"
        >
          {busy === "Talent" ? <Loader2 className="w-7 h-7 animate-spin shrink-0" aria-hidden /> : <Drama className="w-7 h-7 shrink-0 text-gold" aria-hidden />}
          <span>
            <span className="block text-lg font-semibold">הצד של השחקן</span>
            <span className="block text-sm text-text-muted">פרופיל וריל, הזמנות לאודישן, הקלטת טייפ ויומן</span>
          </span>
        </button>
      </div>

      <p className="mt-auto pt-10 text-xs text-text-subtle text-center">
        זו גרסת הדגמה נפרדת. היא לא מחוברת לאפליקציה האמיתית ולא לנתונים של משתמשים.
      </p>
    </div>
  );
}
