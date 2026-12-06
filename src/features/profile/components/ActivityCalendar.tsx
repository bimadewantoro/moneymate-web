import { formatDate } from "@/lib/format";

export function ActivityCalendar({ activity }: { activity: Array<{ date: string; count: number }> }) {
  const countByDate = new Map(activity.map((item) => [item.date, item.count]));
  const today = new Date();
  const days = Array.from({ length: 84 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (83 - index));
    const key = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
    return { key, count: countByDate.get(key) ?? 0, date };
  });
  return (
    <section className="surface-card p-5 sm:p-6">
      <h3 className="font-display text-lg font-bold">Your activity, lately</h3><p className="mt-1 text-sm text-muted-foreground">Each mark is a day you logged a transaction.</p>
      <div aria-label="Transaction activity over the last 12 weeks" className="mt-5 grid grid-flow-col grid-rows-7 gap-1.5 overflow-x-auto pb-1" role="img">
        {days.map(({ key, count, date }) => <span aria-label={`${formatDate(date)}: ${count} transactions`} className={`h-3.5 w-3.5 rounded-[4px] ${count >= 4 ? "bg-brand" : count >= 2 ? "bg-brand/65" : count ? "bg-brand/35" : "bg-surface-2"}`} key={key} title={`${formatDate(date)} · ${count} transaction${count === 1 ? "" : "s"}`} />)}
      </div>
    </section>
  );
}
