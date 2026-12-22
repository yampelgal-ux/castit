"use client";
import Link from "next/link";
import { Brand } from "@/components/Brand";
import { useT } from "@/lib/i18n";

export default function NotFound() {
  const { lang } = useT();
  const he = lang === "he";
  return (
    <main className="min-h-dvh bg-bg flex flex-col">
      <div className="h-4 clapper" aria-hidden />
      <div className="flex-1 flex flex-col justify-center px-8 pb-24">
        <Brand />
        <h1 className="font-display text-4xl tracking-editorial mt-10">
          {he ? <>הדף הזה <em className="text-gold-gradient not-italic">ירד מהסט</em>.</> : <>This page is <em className="text-gold-gradient not-italic">off set</em>.</>}
        </h1>
        <p className="text-text-muted mt-3 leading-relaxed">
          {he ? "הקישור לא נכון, או שהדף כבר לא קיים." : "The link is wrong, or the page no longer exists."}
        </p>
        <Link href="/" className="mt-8 h-14 rounded-2xl bg-gold text-on-accent font-semibold grid place-items-center">
          {he ? "חזרה לאפליקציה" : "Back to the app"}
        </Link>
      </div>
    </main>
  );
}
