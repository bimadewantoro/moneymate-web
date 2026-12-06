"use client";

import { createContext, useContext, useState, useCallback } from "react";

export type TransactionType = "income" | "expense" | "transfer";

interface TransactionDrawerState {
  open: boolean;
  requestedType: TransactionType;
  openDrawer: (type?: TransactionType) => void;
  closeDrawer: () => void;
  setOpen: (open: boolean) => void;
}

const TransactionDrawerContext = createContext<TransactionDrawerState | null>(null);

export function TransactionDrawerProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [requestedType, setRequestedType] = useState<TransactionType>("expense");

  const openDrawer = useCallback((type: TransactionType = "expense") => {
    setRequestedType(type);
    setOpen(true);
  }, []);
  const closeDrawer = useCallback(() => setOpen(false), []);

  return (
    <TransactionDrawerContext.Provider
      value={{ open, requestedType, openDrawer, closeDrawer, setOpen }}
    >
      {children}
    </TransactionDrawerContext.Provider>
  );
}

export function useTransactionDrawer() {
  const ctx = useContext(TransactionDrawerContext);
  if (!ctx) {
    throw new Error("useTransactionDrawer must be used within TransactionDrawerProvider");
  }
  return ctx;
}
