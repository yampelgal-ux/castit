"use client";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

export function VerifiedBadge({ className }: { className?: string }) {
  const label = useT().lang === "he" ? "חשבון מאומת" : "Verified";
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center w-4 h-4 rounded-full bg-violet text-white shadow-[0_0_0_2px_rgba(124,92,255,0.2)]",
        className
      )}
      title={label}
      role="img"
      aria-label={label}
    >
      <Check className="w-2.5 h-2.5" strokeWidth={3.5} />
    </span>
  );
}
