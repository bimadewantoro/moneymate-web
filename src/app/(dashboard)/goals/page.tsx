import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { GoalCard } from "@/features/goals/components/GoalCard";
import { CreateGoalModal } from "@/features/goals/components/CreateGoalModal";
import { AchievementsGrid } from "@/features/gamification/components/AchievementsGrid";
import { getGoals } from "@/server/db/queries/goals";
import { getUserStats } from "@/server/db/queries/stats";
import { Plus, Trophy } from "lucide-react";

export default async function GoalsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");
  const [goals, stats] = await Promise.all([getGoals(session.user.id), getUserStats(session.user.id)]);

  return (
    <div className="min-h-screen bg-background">
      <header className="page-titlebar hidden md:block">
        <h1 className="font-display text-2xl font-bold">Goals &amp; wins</h1>
        <p className="mt-1 text-sm text-muted-foreground">Small steps add up. Mochi is cheering you on.</p>
      </header>
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        <section className="flex flex-col justify-between gap-4 rounded-card bg-brand p-6 text-white sm:flex-row sm:items-end sm:p-8">
          <div><h2 className="font-display text-3xl font-bold">Give your money a mission.</h2><p className="mt-2 max-w-xl text-sm text-white/85">Pick a goal, keep it visible, and add to it whenever you can.</p></div>
          <CreateGoalModal><button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-brand transition active:scale-[0.98]"><Plus aria-hidden="true" className="h-4 w-4" />Create a goal</button></CreateGoalModal>
        </section>
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4"><div><h2 className="font-display text-2xl font-bold">Your goals</h2><p className="mt-1 text-sm text-muted-foreground">{goals.length} goal{goals.length === 1 ? "" : "s"} in progress</p></div><Link className="hidden items-center gap-2 text-sm font-semibold text-brand hover:underline sm:inline-flex" href="/profile?tab=achievements"><Trophy className="h-4 w-4" />Your achievements</Link></div>
          {goals.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{goals.map((goal) => <GoalCard goal={goal} key={goal.id} />)}</div> : <div className="surface-card px-6 py-12 text-center"><h3 className="font-display text-xl font-bold">No goals yet</h3><p className="mt-2 text-sm text-muted-foreground">Start with something you care about. There’s no perfect amount to begin.</p><CreateGoalModal><button className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-bold text-white"><Plus className="h-4 w-4" />Create your first goal</button></CreateGoalModal></div>}
        </section>
        <section className="space-y-4"><div><h2 className="font-display text-2xl font-bold">A few little wins</h2><p className="mt-1 text-sm text-muted-foreground">These unlock as you build steady money habits.</p></div><AchievementsGrid compact unlockedKeys={stats.achievements.map((item) => item.key)} /></section>
      </main>
    </div>
  );
}
