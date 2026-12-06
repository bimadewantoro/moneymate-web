import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("inline-flex min-h-6 items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold text-foreground", className)} {...props} />;
}
