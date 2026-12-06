"use client";

import { cn } from "@/lib/utils";

type Option<T extends string> = { value: T; label: string; icon?: React.ReactNode };

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  label,
  className,
}: {
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div aria-label={label} className={cn("inline-flex rounded-full bg-surface-2 p-1", className)} role="group">
      {options.map((option) => (
        <button
          aria-pressed={value === option.value}
          className={cn("flex min-h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition", value === option.value ? "bg-surface text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground")}
          key={option.value}
          onClick={() => onChange(option.value)}
          type="button"
        >{option.icon}{option.label}</button>
      ))}
    </div>
  );
}
