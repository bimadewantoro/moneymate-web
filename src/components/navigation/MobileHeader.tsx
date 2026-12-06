"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { StreakChip } from "@/features/gamification/components/StreakChip";

const PAGE_NAMES: Array<[string, string]> = [
  ["/dashboard", "Home"],
  ["/transactions", "Transactions"],
  ["/goals", "Goals"],
  ["/insights", "Insights"],
  ["/pockets", "Pockets"],
  ["/recurring", "Recurring"],
  ["/profile", "Profile"],
];

export function MobileHeader({
  userName,
  userImage,
  currentStreak = 0,
}: {
  userName?: string | null;
  userImage?: string | null;
  currentStreak?: number;
}) {
  const pathname = usePathname();
  const pageName = PAGE_NAMES.find(([href]) => pathname.startsWith(href))?.[1] ?? "MoneyMate";

  return (
    <header className="mobile-header sticky top-0 z-30 flex min-h-18 items-center justify-between gap-3 border-b border-border px-4 pt-safe md:hidden">
      <div className="flex min-w-0 items-center gap-3">
        <Link aria-label="MoneyMate home" className="shrink-0 rounded-xl" href="/dashboard">
          <Image
            alt="MoneyMate"
            className="h-9 w-9 rounded-xl object-contain"
            height={36}
            priority
            src="/moneymate-logo.png"
            width={36}
          />
        </Link>
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold text-muted-foreground">MoneyMate</p>
          <h1 className="truncate font-display text-base font-bold text-foreground">
            {pageName === "Home" ? `${userName?.split(" ")[0] || "Your"} overview` : pageName}
          </h1>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {pageName === "Home" && <StreakChip streak={currentStreak} />}
        <ThemeToggle className="scale-[0.72] origin-right" />
        {userImage ? (
          <Image
            alt={userName || "Your profile"}
            className="h-9 w-9 rounded-full ring-2 ring-border"
            height={36}
            src={userImage}
            width={36}
          />
        ) : (
          <div aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-mint text-sm font-bold text-foreground">
            {userName?.[0]?.toUpperCase() || "M"}
          </div>
        )}
      </div>
    </header>
  );
}
