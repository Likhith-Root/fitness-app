"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dumbbell, Flame, Heart, LineChart, User, UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home", icon: Flame },
  { href: "/food", label: "Food", icon: UtensilsCrossed },
  { href: "/workout", label: "Workout", icon: Dumbbell },
  { href: "/trends", label: "Trends", icon: LineChart },
  { href: "/habits", label: "Habits", icon: Heart },
  { href: "/profile", label: "Profile", icon: User },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <>
      {/* Top brand bar */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2 text-foreground">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/15 text-primary">
              <Flame className="h-4 w-4" />
            </span>
            <span className="text-base font-bold tracking-tight">HostelFit</span>
          </Link>
          <Link href="/favorites" className="text-xs font-medium text-muted-foreground hover:text-foreground">
            Favorites
          </Link>
        </div>
      </header>

      {/* Bottom tab nav, mobile-first since this is a PWA */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-2xl items-stretch justify-between px-2">
          {links.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
