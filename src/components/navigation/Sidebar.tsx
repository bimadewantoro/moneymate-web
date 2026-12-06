"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Home,
  ArrowLeftRight,
  Wallet,
  LogOut,
  Plus,
  Target,
  Sparkles,
  Repeat2,
} from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { StreakChip } from "@/features/gamification/components/StreakChip";
import { useTransactionDrawer } from "@/features/transactions/contexts/TransactionDrawerContext";

const SIDEBAR_ITEMS = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/insights", label: "Insights", icon: Sparkles },
  { href: "/pockets", label: "Pockets", icon: Wallet },
  { href: "/recurring", label: "Recurring", icon: Repeat2 },
];

interface SidebarProps {
  userName?: string | null;
  userImage?: string | null;
  currentStreak?: number;
}

export function Sidebar({ userName, userImage, currentStreak = 0 }: SidebarProps) {
  const pathname = usePathname();
  const { openDrawer } = useTransactionDrawer();

  return (
    <aside className="desktop-sidebar sticky top-0 hidden h-dvh max-h-dvh min-h-0 shrink-0 flex-col overflow-hidden border-r border-border bg-surface md:flex md:w-64 lg:w-72">
      {/* Brand */}
      <div className="desktop-sidebar-brand flex shrink-0 items-center gap-3 border-b border-border px-5 py-5">
        <Image
          src="/moneymate-logo.png"
          alt=""
          width={42}
          height={42}
          priority
          className="h-10 w-10 rounded-xl object-contain"
        />
        <div>
          <span className="block font-display text-xl font-bold tracking-tight text-foreground">MoneyMate</span>
          <span className="block text-[11px] font-medium text-muted-foreground">Money, made manageable</span>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="desktop-sidebar-nav flex min-h-0 flex-1 flex-col gap-1 overflow-hidden px-3 py-3">
        {/* Scan CTA */}
        <button
          type="button"
          onClick={() => openDrawer("expense")}
          className="sidebar-add-action brand-gradient mt-1 flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-soft transition-all hover:-translate-y-px hover:shadow-lift active:scale-[0.98]"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          Add transaction
        </button>

        {SIDEBAR_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.label + item.href}
              href={item.href}
              className={`sidebar-nav-link group flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-[background-color,color,transform] duration-200 ${
                isActive
                  ? "bg-surface-2 text-brand"
                  : "text-muted-foreground hover:bg-surface-2 hover:text-foreground"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "stroke-[2.5]" : ""}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="desktop-sidebar-footer shrink-0 space-y-2 border-t border-border px-4 py-3">
        <StreakChip streak={currentStreak} />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-muted-foreground">Appearance</span>
          <ThemeToggle className="scale-[0.86] origin-right" />
        </div>
        <div className="flex items-center gap-3">
        <Link href="/profile" className="flex items-center gap-3 flex-1 min-w-0 rounded-xl hover:bg-surface-2 transition-colors -m-1 p-1">
          {userImage ? (
            <Image
              src={userImage}
              alt={userName || "User"}
              width={36}
              height={36}
              className="sidebar-user-avatar h-9 w-9 rounded-full ring-2 ring-border"
            />
          ) : (
            <div className="sidebar-user-avatar grid h-9 w-9 place-items-center rounded-full bg-mint text-sm font-semibold text-foreground">
              {userName?.[0] || "U"}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">
              {userName || "User"}
            </p>
          </div>
        </Link>
        <form action="/api/auth/signout" method="POST">
          <button
            type="submit"
            className="grid h-10 w-10 place-items-center text-muted-foreground hover:text-foreground rounded-full hover:bg-surface-2 transition-colors"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </form>
        </div>
      </div>
    </aside>
  );
}
