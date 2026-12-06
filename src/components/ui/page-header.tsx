import type { ReactNode } from "react";

export function PageHeader({ title, description, actions, mascot }: { title: string; description?: string; actions?: ReactNode; mascot?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-center gap-4">
        {mascot && <div className="shrink-0 rounded-2xl bg-surface-2 p-1">{mascot}</div>}
        <div><h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>{description && <p className="mt-2 max-w-[65ch] text-sm leading-6 text-muted-foreground">{description}</p>}</div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
