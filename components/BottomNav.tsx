"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, MessageCircle, User, Users, PlayCircle, FolderOpen, Inbox } from "lucide-react";
import { useStore } from "@/lib/store";
import { useUnreadCount } from "@/lib/notifications-store";
import { useT } from "@/lib/i18n";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

const talentItems = [
  { href: "/feed", icon: Home, tkey: "nav.feed", badgeFor: undefined },
  { href: "/discover", icon: Search, tkey: "nav.discover", badgeFor: undefined },
  { href: "/inbox", icon: Inbox, tkey: "nav.auditions", badgeFor: "talent" as const },
  { href: "/messages", icon: MessageCircle, tkey: "nav.messages", badgeFor: undefined },
  { href: "/profile/me", icon: User, tkey: "nav.profile", badgeFor: undefined },
];

const proItems = [
  { href: "/pro/dashboard", icon: Home, tkey: "nav.studio", badgeFor: "pro" as const },
  { href: "/pro/projects", icon: FolderOpen, tkey: "nav.projects", badgeFor: undefined },
  { href: "/pro/search", icon: Users, tkey: "nav.search", badgeFor: undefined },
  { href: "/pro/reels", icon: PlayCircle, tkey: "nav.reels", badgeFor: undefined },
  { href: "/messages", icon: MessageCircle, tkey: "nav.messages", badgeFor: undefined },
  { href: "/profile/me", icon: User, tkey: "nav.profile", badgeFor: undefined },
];

export function BottomNav() {
  const pathname = usePathname();
  const storedRole = useStore((s) => s.profile.role);
  // Inside /pro always show the casting nav, whatever role this device remembers.
  const role = pathname === "/pro" || pathname?.startsWith("/pro/") ? "Casting Pro" : storedRole;
  const items = role === "Casting Pro" ? proItems : talentItems;
  const unreadTalent = useUnreadCount("talent");
  const unreadPro = useUnreadCount("pro");
  const unread = role === "Casting Pro" ? unreadPro : unreadTalent;
  const { t } = useT();

  return (
    <nav aria-label={t("nav.main")} className="fixed bottom-0 inset-x-0 z-30 max-w-[440px] mx-auto">
      <div className="glass border-t border-border px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="flex justify-around items-center">
          {items.map((item) => {
            const { href, icon: Icon, tkey } = item;
            const label = t(tkey);
            const showBadge = !!item.badgeFor;
            const active = !!pathname && (pathname === href || pathname.startsWith(href + "/") || (href === "/profile/me" && pathname.startsWith("/profile/")));
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                onClick={() => haptic("light")}
                className={cn(
                  "flex flex-col items-center gap-0.5 flex-1 min-w-0 min-h-[48px] justify-center rounded-xl transition-colors relative",
                  active ? "text-text" : "text-text-muted hover:text-text"
                )}
              >
                <div className={cn("relative grid place-items-center h-7 w-12 rounded-full transition-colors", active && "bg-hi text-on-hi")}>
                  <Icon
                    className={"w-5 h-5"}
                    strokeWidth={active ? 2.4 : 2}
                  />
                  {showBadge && unread > 0 && (
                    <span className="absolute -top-1 end-1.5 min-w-[14px] h-3.5 rounded-full bg-danger text-white text-[0.6875rem] font-bold grid place-items-center px-0.5">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </div>
                <span className={cn("text-[0.6875rem] font-medium", active && "font-bold")}>
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
