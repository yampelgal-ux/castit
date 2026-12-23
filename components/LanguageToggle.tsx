"use client";
import { Globe } from "lucide-react";
import { useLangStore, useHydrateLang } from "@/lib/i18n";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

// Mount-once hydrator — place in root layout so the chosen language
// is restored and reflected on <html lang> across the whole app.
export function LanguageHydrator() {
  useHydrateLang();
  return null;
}

// Pill toggle: עב / EN. Drop anywhere (welcome, profile, settings).
export function LanguageToggle({ className }: { className?: string }) {
  const lang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);

  function pick(l: "he" | "en") {
    if (l === lang) return;
    setLang(l);
    haptic("light");
  }

  return (
    <div className={cn("inline-flex items-center gap-1 rounded-full bg-bg-elevated/70 backdrop-blur border border-border p-0.5", className)}>
      <Globe className="w-3.5 h-3.5 text-text-subtle ms-2 me-1" aria-hidden />
      <button
        onClick={() => pick("he")} aria-label="עברית" aria-pressed={lang === "he"}
        className={cn(
          "px-3 h-9 rounded-full text-xs font-semibold transition-colors",
          lang === "he" ? "bg-gold text-on-accent" : "text-text-muted"
        )}
      >
        עב
      </button>
      <button
        onClick={() => pick("en")} aria-label="English" aria-pressed={lang === "en"}
        className={cn(
          "px-3 h-9 rounded-full text-xs font-semibold transition-colors",
          lang === "en" ? "bg-gold text-on-accent" : "text-text-muted"
        )}
      >
        EN
      </button>
    </div>
  );
}
