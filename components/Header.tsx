"use client";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { useT } from "@/lib/i18n";

export function Header({
  title,
  back,
  right,
  transparent,
}: {
  title?: React.ReactNode;
  back?: boolean;
  right?: React.ReactNode;
  transparent?: boolean;
}) {
  const router = useRouter();
  const { lang } = useT();
  // Opened from a link (WhatsApp, a notification) there is nothing to go back to.
  const goBack = () => { if (window.history.length > 1) router.back(); else router.push("/"); };
  return (
    <header
      className={`sticky top-0 z-40 px-4 h-14 flex items-center justify-between ${
        transparent ? "" : "glass border-b border-border"
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {back && (
          <button
            onClick={goBack}
            className="-ms-2 w-10 h-10 grid place-items-center shrink-0 rounded-full hover:bg-bg-muted"
            aria-label={lang === "he" ? "חזרה" : "Back"}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        <h1 className="font-display text-lg truncate">{title}</h1>
      </div>
      <div className="flex items-center gap-2 shrink-0 [&>:is(a,button)]:min-h-10">{right}</div>
    </header>
  );
}
