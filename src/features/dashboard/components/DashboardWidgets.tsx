"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, LayoutDashboard } from "lucide-react";
import { toast } from "sonner";
import { saveDashboardWidgetsAction } from "@/app/(dashboard)/dashboard/actions";

type Widget = { id: string; label: string; content: React.ReactNode };
type Preferences = { order: string[]; hidden: string[] };

export function DashboardWidgets({ widgets, preferences }: { widgets: Widget[]; preferences: Preferences }) {
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [isSaving, startTransition] = useTransition();
  const defaultOrder = widgets.map((widget) => widget.id);
  const order = [...new Set([...preferences.order.filter((id) => defaultOrder.includes(id)), ...defaultOrder])];
  const [widgetOrder, setWidgetOrder] = useState(order);
  const [hiddenIds, setHiddenIds] = useState(preferences.hidden.filter((id) => defaultOrder.includes(id)));
  const widgetMap = new Map(widgets.map((widget) => [widget.id, widget]));

  const save = (nextOrder: string[], nextHidden: string[]) => {
    startTransition(async () => {
      const result = await saveDashboardWidgetsAction({ order: nextOrder, hidden: nextHidden });
      if (result.success) toast.success("Dashboard layout saved");
      else toast.error(result.error);
    });
  };

  const move = (id: string, direction: -1 | 1) => {
    const index = widgetOrder.indexOf(id);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= widgetOrder.length) return;
    const next = [...widgetOrder];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    setWidgetOrder(next);
    save(next, hiddenIds);
  };

  const toggleHidden = (id: string) => {
    const next = hiddenIds.includes(id) ? hiddenIds.filter((item) => item !== id) : [...hiddenIds, id];
    setHiddenIds(next);
    save(widgetOrder, next);
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button type="button" aria-expanded={isCustomizing} onClick={() => setIsCustomizing((value) => !value)} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-foreground hover:bg-surface-2">
          <LayoutDashboard className="h-4 w-4" /> {isCustomizing ? "Done" : "Customize dashboard"}
        </button>
      </div>
      {isCustomizing && (
        <section aria-label="Dashboard widget settings" className="surface-card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div><h2 className="font-display font-bold">Your dashboard, your way</h2><p className="mt-1 text-xs text-muted-foreground">Hide cards you don’t need, or move them up and down.</p></div>
            <span role="status" className="text-xs text-muted-foreground">{isSaving ? "Saving…" : "Saved automatically"}</span>
          </div>
          <ul className="space-y-2">
            {widgetOrder.map((id, index) => {
              const widget = widgetMap.get(id);
              if (!widget) return null;
              const hidden = hiddenIds.includes(id);
              return (
                <li key={id} className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2">
                  <input id={`widget-${id}`} checked={!hidden} onChange={() => toggleHidden(id)} type="checkbox" className="h-4 w-4 accent-brand" />
                  <label htmlFor={`widget-${id}`} className="min-w-0 flex-1 text-sm font-medium">{widget.label}</label>
                  <button type="button" aria-label={`Move ${widget.label} up`} disabled={index === 0 || isSaving} onClick={() => move(id, -1)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-surface-2 disabled:opacity-40"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" aria-label={`Move ${widget.label} down`} disabled={index === widgetOrder.length - 1 || isSaving} onClick={() => move(id, 1)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-surface-2 disabled:opacity-40"><ArrowDown className="h-4 w-4" /></button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {widgetOrder.map((id) => {
        const widget = widgetMap.get(id);
        if (!widget || hiddenIds.includes(id)) return null;
        return <div key={id}>{widget.content}</div>;
      })}
    </div>
  );
}
