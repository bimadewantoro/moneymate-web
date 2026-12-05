"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface PdfPasswordDialogProps {
  open: boolean;
  /** "incorrect" shows an inline error after a failed attempt */
  reason: "need" | "incorrect";
  fileName?: string;
  onSubmit: (password: string) => void;
  onCancel: () => void;
}

export function PdfPasswordDialog({
  open,
  reason,
  fileName,
  onSubmit,
  onCancel,
}: PdfPasswordDialogProps) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    onSubmit(password);
    setPassword("");
  };

  const handleCancel = () => {
    setPassword("");
    onCancel();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && handleCancel()}>
      <DialogContent className="sm:w-[420px]" hideCloseButton>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-lg">Password required</DialogTitle>
              <DialogDescription className="truncate">
                {fileName ? `${fileName} is protected` : "This PDF is protected"}
              </DialogDescription>
            </div>
          </div>

          <div>
            <label
              htmlFor="pdf-password"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Enter the PDF password
            </label>
            <div className="relative">
              <input
                id="pdf-password"
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                autoComplete="off"
                aria-invalid={reason === "incorrect"}
                aria-describedby={reason === "incorrect" ? "pdf-password-error" : undefined}
                className={`w-full pl-3 pr-10 py-2 border rounded-lg focus:ring-2 bg-white text-slate-900 ${
                  reason === "incorrect"
                    ? "border-red-300 focus:ring-red-500 focus:border-red-500"
                    : "border-slate-200 focus:ring-blue-600 focus:border-blue-600"
                }`}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {reason === "incorrect" && (
              <p id="pdf-password-error" role="alert" className="mt-1.5 text-sm text-red-600">
                Incorrect password. Please try again.
              </p>
            )}
            <p className="mt-1.5 text-xs text-slate-500">
              The password is only used on your device to open the file. It is never uploaded or saved.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!password}
              className="px-5 py-2 brand-gradient text-white rounded-lg font-medium hover:shadow-md transition-shadow disabled:opacity-50"
            >
              Unlock
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
