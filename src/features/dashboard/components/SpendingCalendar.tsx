"use client";

import { useState, useTransition } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { formatMonth, formatCurrency } from "@/lib/format";
import { getSpendingCalendarForMonth } from "@/features/dashboard/actions";

type SpendingDay = { day: number; total: number };
type SpendingCalendarData = {
  days: SpendingDay[];
  monthKey: string;
  currentMonthKey: string;
  firstWeekday: number;
  daysInMonth: number;
};

function monthFromKey(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 15, 12);
}

export function SpendingCalendar({
  days,
  monthKey,
  currentMonthKey,
  firstWeekday,
  daysInMonth,
}: SpendingCalendarData) {
  const [calendar, setCalendar] = useState<SpendingCalendarData>({
    days,
    monthKey,
    currentMonthKey,
    firstWeekday,
    daysInMonth,
  });
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const activeDay = hoveredDay ?? selectedDay;
  const byDay = new Map(calendar.days.map((day) => [day.day, day.total]));
  const max = Math.max(0, ...calendar.days.map((day) => day.total));
  const cells = Array.from(
    { length: calendar.firstWeekday + calendar.daysInMonth },
    (_, index) => index < calendar.firstWeekday ? null : index - calendar.firstWeekday + 1,
  );
  const weekDays = ["S", "M", "T", "W", "T", "F", "S"];
  const isCurrentMonth = calendar.monthKey === calendar.currentMonthKey;
  const selectedDate = monthFromKey(calendar.monthKey);
  const color = (amount: number) => {
    if (!amount || !max) return "bg-surface-2";
    const intensity = amount / max;
    return intensity > 0.72 ? "bg-brand" : intensity > 0.42 ? "bg-brand/70" : intensity > 0.18 ? "bg-brand/40" : "bg-brand/20";
  };

  function showMonth(monthKey: string) {
    if (monthKey > calendar.currentMonthKey || monthKey === calendar.monthKey) return;
    const [year, month] = monthKey.split("-").map(Number);
    setError(null);
    setHoveredDay(null);
    setSelectedDay(null);
    startTransition(async () => {
      try {
        const nextCalendar = await getSpendingCalendarForMonth(year, month - 1);
        setCalendar(nextCalendar);
      } catch {
        setError("Couldn’t load that month. Please try again.");
      }
    });
  }

  function moveMonth(offset: number) {
    const target = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + offset, 1);
    const targetKey = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, "0")}`;
    showMonth(targetKey);
  }

  return (
    <section className="surface-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays aria-hidden="true" className="h-4 w-4 text-brand" />
            <h2 className="font-display text-lg font-bold">Spending calendar</h2>
          </div>
          <p aria-live="polite" className="mt-1 text-sm text-muted-foreground">
            {formatMonth(selectedDate)} · darker days mean more spending
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            aria-label="Previous month"
            className="grid h-10 w-10 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            disabled={isPending}
            onClick={() => moveMonth(-1)}
            type="button"
          >
            <ChevronLeft aria-hidden="true" className="h-4 w-4" />
          </button>
          {!isCurrentMonth && (
            <button
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2 text-xs font-semibold text-brand transition-colors hover:bg-surface-2 disabled:opacity-50 sm:px-3"
              disabled={isPending}
              onClick={() => showMonth(calendar.currentMonthKey)}
              type="button"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              This month
            </button>
          )}
          <button
            aria-label="Next month"
            className="grid h-10 w-10 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            disabled={isPending || isCurrentMonth}
            onClick={() => moveMonth(1)}
            type="button"
          >
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex min-h-5 items-center justify-between gap-3">
        <p aria-live="polite" className="text-xs text-muted-foreground">
          {isPending ? "Loading spending…" : error}
        </p>
        <div className="hidden shrink-0 items-center gap-1 text-[10px] text-muted-foreground sm:flex">
          <span>Less</span>
          {["bg-surface-2", "bg-brand/20", "bg-brand/40", "bg-brand/70", "bg-brand"].map((value, index) => (
            <span aria-hidden="true" className={`h-3 w-3 rounded-sm ${value}`} key={`${value}-${index}`} />
          ))}
          <span>More</span>
        </div>
      </div>

      <div
        aria-label={`Daily spending for ${formatMonth(selectedDate)}`}
        aria-busy={isPending}
        className={`mt-2 grid grid-cols-7 gap-1.5 transition-opacity duration-200 sm:gap-2 ${isPending ? "opacity-55" : "opacity-100"}`}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setHoveredDay(null);
            setSelectedDay(null);
          }
        }}
        role="group"
      >
        {weekDays.map((day, index) => (
          <span className="pb-1 text-center text-[10px] font-bold text-muted-foreground" key={`${day}-${index}`}>
            {day}
          </span>
        ))}
        {cells.map((day, index) => {
          if (day === null) return <span aria-hidden="true" key={`empty-${index}`} />;

          const amount = byDay.get(day) ?? 0;
          const isActive = activeDay === day;
          const isSelected = selectedDay === day;
          const column = (calendar.firstWeekday + day - 1) % 7;
          const tooltipAlignment = column === 0
            ? "left-0"
            : column === 6
              ? "right-0"
              : "left-1/2 -translate-x-1/2";
          const tooltipId = `spending-day-${calendar.monthKey}-${day}`;

          return (
            <button
              aria-describedby={isActive ? tooltipId : undefined}
              aria-label={`${day}: ${formatCurrency(amount)} spent`}
              aria-pressed={isSelected}
              className={`relative grid aspect-square place-items-center rounded-lg text-[10px] font-semibold tabular-nums transition-[background-color,color,box-shadow,transform] duration-200 hover:z-20 hover:scale-[1.06] hover:ring-2 hover:ring-brand/30 focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-brand/50 sm:rounded-xl sm:text-xs ${color(amount)} ${amount > max * 0.72 && max > 0 ? "text-white" : "text-foreground"}`}
              key={day}
              onBlur={() => {
                if (selectedDay !== day) setHoveredDay((current) => current === day ? null : current);
              }}
              onClick={() => {
                const nextSelectedDay = selectedDay === day ? null : day;
                setSelectedDay(nextSelectedDay);
                setHoveredDay(nextSelectedDay);
              }}
              onFocus={() => setHoveredDay(day)}
              onPointerEnter={() => setHoveredDay(day)}
              onPointerLeave={() => {
                if (selectedDay !== day) setHoveredDay((current) => current === day ? null : current);
              }}
              type="button"
            >
              {day}
              {isActive && (
                <span
                  className={`pointer-events-none absolute bottom-full z-30 mb-2 min-w-max rounded-xl bg-foreground px-3 py-2 text-left text-background shadow-lift ${tooltipAlignment}`}
                  id={tooltipId}
                  role="tooltip"
                >
                  <span className="block text-[10px] font-medium opacity-75">Day {day}</span>
                  <span className="mt-0.5 block whitespace-nowrap text-sm font-bold tabular-nums">{formatCurrency(amount)}</span>
                  <span className="block text-[10px] opacity-75">spent</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
