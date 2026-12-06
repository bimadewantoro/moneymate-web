"use client";

import { MotionConfig } from "motion/react";
import { ThemeProvider, useTheme } from "next-themes";
import { Toaster } from "sonner";
import { useSyncExternalStore } from "react";
import { SecurityProvider } from "@/features/security/contexts/SecurityContext";
import { PinLockOverlay } from "@/features/security/components/PinLockOverlay";

function AppToaster() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  return (
    <Toaster
      position="top-right"
      theme={mounted && resolvedTheme === "dark" ? "dark" : "light"}
      toastOptions={{
        classNames: {
          toast: "!rounded-2xl !border !border-border !bg-surface !text-foreground !shadow-soft",
          title: "!font-semibold",
          description: "!text-muted-foreground",
          actionButton: "!bg-brand !text-white",
          cancelButton: "!bg-surface-2 !text-foreground",
        },
      }}
      closeButton
      richColors
    />
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <MotionConfig reducedMotion="user">
        <SecurityProvider>
          {children}
          <PinLockOverlay />
          <AppToaster />
        </SecurityProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
