"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  ArrowLeftRight,
  Plus,
  Wallet,
  MoreHorizontal,
  Target,
  Sparkles,
  Repeat2,
  UserCircle,
} from "lucide-react";
import * as Popover from "@radix-ui/react-popover";
import { useTransactionDrawer } from "@/features/transactions/contexts/TransactionDrawerContext";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/transactions", label: "Activity", icon: ArrowLeftRight },
  { href: "__add__", label: "Add", icon: Plus }, // center FAB — opens drawer
  { href: "/pockets", label: "Pockets", icon: Wallet },
  { href: "__more__", label: "More", icon: MoreHorizontal },
];

const MORE_ITEMS = [
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/insights", label: "Insights", icon: Sparkles },
  { href: "/recurring", label: "Recurring & bills", icon: Repeat2 },
  { href: "/profile", label: "Profile & settings", icon: UserCircle },
];

export function BottomNav() {
  const pathname = usePathname();
  const { openDrawer } = useTransactionDrawer();

  return (
    <nav aria-label="Main navigation" className="fixed bottom-2 inset-x-3 z-40 md:hidden">
      <div className="mobile-nav rounded-2xl border border-border pb-safe shadow-lift">
        <div className="flex items-end justify-around px-2 h-18">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href !== "__add__" && item.href !== "__more__" && pathname.startsWith(item.href);

            // ── Center FAB (Add Transaction) ──
            if (item.href === "__add__") {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => openDrawer("expense")}
                  aria-label="Add transaction"
                  className="relative -top-4 flex flex-col items-center"
                >
                  <span className="brand-gradient flex items-center justify-center size-13 rounded-2xl shadow-lift active:scale-95 transition-transform">
                    <Plus className="w-6 h-6 text-white" />
                  </span>
                  <span className="text-[10px] font-medium text-muted-foreground mt-0.5">
                    {item.label}
                  </span>
                </button>
              );
            }

            if (item.href === "__more__") {
              const isMoreActive = MORE_ITEMS.some(({ href }) => pathname.startsWith(href));
              return (
                <Popover.Root key={item.label}>
                  <Popover.Trigger asChild>
                    <button
                      aria-label="More navigation options"
                      className={`relative flex flex-col items-center justify-center gap-0.5 py-2 px-3 transition-colors ${isMoreActive ? "text-brand" : "text-muted-foreground active:text-foreground"}`}
                      type="button"
                    >
                      <MoreHorizontal className={`h-5 w-5 ${isMoreActive ? "stroke-[2.5]" : ""}`} />
                      <span className={`text-[10px] ${isMoreActive ? "font-semibold" : "font-medium"}`}>{item.label}</span>
                      {isMoreActive && <span aria-hidden="true" className="brand-gradient absolute top-1 h-1 w-5 rounded-full" />}
                    </button>
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Content
                      align="end"
                      className="animate-fade-in-up z-50 mb-2 w-60 rounded-2xl border border-border bg-surface p-2 shadow-lift"
                      side="top"
                      sideOffset={12}
                    >
                      <p className="px-3 pb-2 pt-2 text-xs font-semibold text-muted-foreground">More to explore</p>
                      <div className="space-y-1">
                        {MORE_ITEMS.map((moreItem) => {
                          const Icon = moreItem.icon;
                          const moreItemActive = pathname.startsWith(moreItem.href);
                          return (
                            <Popover.Close asChild key={moreItem.href}>
                              <Link
                                aria-current={moreItemActive ? "page" : undefined}
                                className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${moreItemActive ? "bg-surface-2 text-brand" : "text-foreground hover:bg-surface-2"}`}
                                href={moreItem.href}
                              >
                                <Icon aria-hidden="true" className="h-4 w-4" />
                                {moreItem.label}
                              </Link>
                            </Popover.Close>
                          );
                        })}
                      </div>
                      <Popover.Arrow className="fill-surface" />
                    </Popover.Content>
                  </Popover.Portal>
                </Popover.Root>
              );
            }

            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-2 px-3 transition-colors ${
                  isActive
                    ? "text-brand"
                    : "text-muted-foreground active:text-foreground"
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${isActive ? "stroke-[2.5]" : ""}`}
                />
                <span
                  className={`text-[10px] ${
                    isActive ? "font-semibold" : "font-medium"
                  }`}
                >
                  {item.label}
                </span>
                {isActive && (
                  <span aria-hidden="true" className="absolute top-1 h-1 w-5 rounded-full brand-gradient" />
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
