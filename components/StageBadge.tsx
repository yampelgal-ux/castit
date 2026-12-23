"use client";
import { STAGE_META, type Stage } from "@/lib/projects-store";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

const TONES = {
  gold:    "bg-hi/45 text-gold border-transparent",
  plum:    "bg-plum/20 text-plum-light border-plum-light/30",
  sage:    "bg-sage/15 text-sage border-sage/30",
  success: "bg-success/15 text-success border-success/30",
  muted:   "bg-bg text-text-muted border-border",
  violet:  "bg-violet/20 text-violet border-violet/40",
  danger:  "bg-danger/15 text-danger border-danger/30",
};

export function StageBadge({ stage, size = "sm" }: { stage: Stage; size?: "sm" | "md" }) {
  const m = STAGE_META[stage];
  const { lang } = useT();
  return (
    <span className={cn(
      "rounded-full border font-semibold uppercase tracking-wider whitespace-nowrap",
      TONES[m.tone],
      size === "sm" ? "text-[0.6875rem] px-1.5 py-0.5" : "text-[0.6875rem] px-2.5 py-1",
    )}>
      {lang === "he" ? m.he : m.label}
    </span>
  );
}
