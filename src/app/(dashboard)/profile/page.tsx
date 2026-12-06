import Image from "next/image";
import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";
import { BadgeCheck, Flame, Shield } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { PinSettings } from "@/features/security/components/PinSettings";
import { ApiKeySettings } from "@/features/security/components/ApiKeySettings";
import { McpTutorial } from "@/features/security/components/McpTutorial";
import { AchievementsGrid } from "@/features/gamification/components/AchievementsGrid";
import { XpBar } from "@/features/gamification/components/XpBar";
import { ProfileTabs } from "@/features/profile/components/ProfileTabs";
import { ActivityCalendar } from "@/features/profile/components/ActivityCalendar";
import { DataExportButton } from "@/features/profile/components/DataExportButton";
import { getUserStats } from "@/server/db/queries/stats";
import { getActivityCalendar } from "@/server/db/queries/stats";
import { getUserTransactions } from "@/server/db/queries/transactions";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");
  const params = await searchParams;
  const [stats, activity, transactions] = await Promise.all([
    getUserStats(session.user.id),
    getActivityCalendar(session.user.id),
    getUserTransactions(session.user.id),
  ]);
  const unlockedKeys = stats.achievements.map((achievement) => achievement.key);

  return (
    <div className="min-h-screen bg-background">
      <header className="page-titlebar hidden md:block"><h1 className="font-display text-2xl font-bold">Your profile</h1><p className="mt-1 text-sm text-muted-foreground">Your account, your settings, your pace.</p></header>
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="md:hidden"><p className="text-sm text-muted-foreground">Your account, your settings, your pace.</p></div>
        <ProfileTabs
          initialTab={params.tab}
          overview={
            <div className="space-y-5">
              <section className="surface-card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
                {session.user.image ? <Image alt={session.user.name || "Your profile"} className="h-16 w-16 rounded-full ring-2 ring-border" height={64} src={session.user.image} width={64} /> : <div className="grid h-16 w-16 place-items-center rounded-full bg-mint text-xl font-bold">{session.user.name?.[0] || "M"}</div>}
                <div className="min-w-0 flex-1"><h2 className="font-display text-2xl font-bold">{session.user.name || "MoneyMate member"}</h2><p className="mt-1 truncate text-sm text-muted-foreground">{session.user.email}</p><span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-mint/45 px-3 py-1 text-xs font-semibold text-income"><Shield className="h-3.5 w-3.5" />Google sign-in connected</span></div>
                <a className="text-sm font-semibold text-brand underline-offset-4 hover:underline" href="/dashboard">Back to home</a>
              </section>
              <XpBar totalXp={stats.totalXp} />
              <section className="grid gap-3 sm:grid-cols-3"><div className="surface-card p-4"><p className="text-xs font-semibold text-muted-foreground">Current streak</p><p className="mt-1 flex items-center gap-2 font-display text-2xl font-bold"><Flame className="h-5 w-5 text-coral" />{stats.currentStreak} days</p></div><div className="surface-card p-4"><p className="text-xs font-semibold text-muted-foreground">Longest streak</p><p className="mt-1 font-display text-2xl font-bold">{stats.longestStreak} days</p></div><div className="surface-card p-4"><p className="text-xs font-semibold text-muted-foreground">Achievements</p><p className="mt-1 flex items-center gap-2 font-display text-2xl font-bold"><BadgeCheck className="h-5 w-5 text-brand" />{stats.achievements.length} / 10</p></div></section>
              <ActivityCalendar activity={activity} />
            </div>
          }
          achievements={<section className="surface-card p-5 sm:p-6"><div className="mb-5"><h2 className="font-display text-xl font-bold">Your achievements</h2><p className="mt-1 text-sm text-muted-foreground">Every badge is a habit you built, not a score to chase.</p></div><AchievementsGrid unlockedKeys={unlockedKeys} /></section>}
          appearance={<section className="surface-card space-y-5 p-5 sm:p-6"><div><h2 className="font-display text-xl font-bold">Make it comfortable</h2><p className="mt-1 text-sm text-muted-foreground">Choose the theme that works for your space. System follows your device setting.</p></div><ThemeToggle /><p className="border-t border-border pt-4 text-sm leading-6 text-muted-foreground">MoneyMate respects your device&apos;s reduced-motion preference. Some animated celebrations are skipped when reduced motion is enabled.</p></section>}
          security={<div className="space-y-5"><PinSettings /><section className="surface-card p-5 sm:p-6"><h2 className="font-display text-lg font-bold">Sign out</h2><p className="mt-1 text-sm text-muted-foreground">End this session on this device.</p><form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}><button className="mt-4 min-h-11 rounded-full bg-expense px-5 text-sm font-bold text-white transition hover:opacity-90" type="submit">Sign out</button></form></section></div>}
          mcp={<div className="space-y-5"><McpTutorial /><ApiKeySettings /></div>}
          data={<section className="surface-card space-y-5 p-5 sm:p-6"><div><h2 className="font-display text-xl font-bold">Your data</h2><p className="mt-1 text-sm text-muted-foreground">Keep a copy of the transactions you have recorded.</p></div><DataExportButton transactions={transactions} /><p className="border-t border-border pt-4 text-xs leading-5 text-muted-foreground">Receipt image attachments are not stored by MoneyMate. You can manage saved categories and pockets from the Pockets page.</p></section>}
        />
      </main>
    </div>
  );
}
