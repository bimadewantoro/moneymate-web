"use client";

import type { ReactNode } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { BadgeCheck, Eye, Shield, Sparkles, UserRound, Wallet } from "lucide-react";

const ITEMS = [
  ["overview", "Overview", UserRound],
  ["achievements", "Achievements", BadgeCheck],
  ["appearance", "Appearance", Eye],
  ["security", "Security", Shield],
  ["mcp", "MCP & API", Sparkles],
  ["data", "Data", Wallet],
] as const;

type TabName = (typeof ITEMS)[number][0];

export function ProfileTabs({
  overview,
  achievements,
  appearance,
  security,
  mcp,
  data,
  initialTab = "overview",
}: {
  overview: ReactNode;
  achievements: ReactNode;
  appearance: ReactNode;
  security: ReactNode;
  mcp: ReactNode;
  data: ReactNode;
  initialTab?: string;
}) {
  const selected = ITEMS.some(([value]) => value === initialTab) ? initialTab as TabName : "overview";
  const content: Record<TabName, ReactNode> = { overview, achievements, appearance, security, mcp, data };
  return (
    <Tabs.Root className="space-y-5" defaultValue={selected}>
      <Tabs.List aria-label="Profile sections" className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-surface-2 p-1">
        {ITEMS.map(([value, label, Icon]) => <Tabs.Trigger className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold text-muted-foreground transition data-[state=active]:bg-surface data-[state=active]:text-foreground data-[state=active]:shadow-soft" key={value} value={value}><Icon aria-hidden="true" className="h-4 w-4" /><span>{label}</span></Tabs.Trigger>)}
      </Tabs.List>
      {ITEMS.map(([value]) => <Tabs.Content className="animate-fade-in-up outline-none" key={value} value={value}>{content[value]}</Tabs.Content>)}
    </Tabs.Root>
  );
}
