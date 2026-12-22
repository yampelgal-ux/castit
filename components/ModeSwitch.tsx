"use client";

// Lets an admin jump between the actor side and the casting director side of
// the app from one account (for demos and QA). Switching to casting director
// also approves the account, since admins may approve casting directors.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clapperboard, Drama, Loader2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMyReels } from "@/lib/reels-store";
import { useTrust, refreshTrust, adminSetProStatus, useTrustStore } from "@/lib/cloud/trust";
import { publishMyProfile } from "@/lib/cloud/profile";
import { isCloudConfigured, isRealUserId } from "@/lib/cloud/config";
import { useT } from "@/lib/i18n";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

/** Admins (or anyone in demo mode) may switch modes. */
export function useCanSwitchMode(): boolean {
  const trust = useTrust();
  return !isCloudConfigured() || trust.isAdmin;
}

export async function switchMode(to: "Talent" | "Casting Pro"): Promise<boolean> {
  const st = useStore.getState();
  if (st.profile.role === to) return true;
  st.setProfile({ role: to });
  if (!st.onboarded) st.completeOnboarding();
  const userId = st.userId;
  if (!isCloudConfigured() || !isRealUserId(userId)) return true;
  // Save the new role right away (the background sync would do it a bit later),
  // then approve this admin as a casting director so invites and messages work.
  await publishMyProfile(userId, useStore.getState().profile, useMyReels.getState().reels);
  if (to === "Casting Pro" && useTrustStore.getState().isAdmin) {
    const ok = await adminSetProStatus(userId, "approved");
    if (!ok) console.warn("[mode] could not approve");
  }
  useTrustStore.setState({ loadedFor: null });
  await refreshTrust();
  return true;
}

export function ModeSwitch({ variant = "pill", className }: { variant?: "pill" | "card"; className?: string }) {
  const can = useCanSwitchMode();
  const role = useStore((s) => s.profile.role);
  const router = useRouter();
  const { lang } = useT();
  const L = (he: string, en: string) => (lang === "he" ? he : en);
  const [busy, setBusy] = useState(false);
  if (!can) return null;

  const isPro = role === "Casting Pro";
  const to = isPro ? "Talent" : "Casting Pro";
  const label = isPro ? L("מעבר למוד שחקן", "Switch to actor mode") : L("מעבר למוד מלהק", "Switch to casting director mode");
  const Icon = isPro ? Drama : Clapperboard;

  const go = async () => {
    if (busy) return;
    setBusy(true);
    haptic("medium");
    await switchMode(to);
    setBusy(false);
    router.push(to === "Casting Pro" ? "/pro/dashboard" : "/feed");
  };

  if (variant === "card") {
    return (
      <div className={cn("rounded-2xl border border-border bg-bg-elevated p-4", className)}>
        <div className="text-sm font-semibold">{L("מוד שימוש", "App mode")}</div>
        <p className="text-xs text-text-muted mt-1">
          {isPro
            ? L("את/ה עכשיו במוד מלהק. אפשר לחזור לצד של השחקנים בכל רגע.", "You're in casting director mode. You can go back to the actor side any time.")
            : L("את/ה עכשיו במוד שחקן. אפשר לעבור לצד של המלהקים ולראות את האפליקציה כמו מלהק.", "You're in actor mode. Switch to see the app as a casting director.")}
        </p>
        <button onClick={() => void go()} disabled={busy}
          className="mt-3 w-full h-12 rounded-full bg-hi text-on-hi font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden /> : <Icon className="w-4 h-4" aria-hidden />} {label}
        </button>
      </div>
    );
  }

  return (
    <button onClick={() => void go()} disabled={busy} aria-label={label} title={label}
      className={cn("h-9 px-3 rounded-full text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60",
        isPro ? "bg-bg-elevated border border-border" : "bg-white/15 text-white backdrop-blur", className)}>
      {busy ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden /> : <Icon className="w-4 h-4" aria-hidden />}
      {isPro ? L("מוד שחקן", "Actor mode") : L("מוד מלהק", "Casting mode")}
    </button>
  );
}
