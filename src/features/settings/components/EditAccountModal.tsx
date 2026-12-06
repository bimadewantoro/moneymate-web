"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { X, Trash2 } from "lucide-react";
import { updateAccountAction, deleteAccountAction } from "@/features/settings/actions";

interface Account {
  id: string;
  name: string;
  type: "bank" | "cash" | "e-wallet" | "investment" | "credit-card" | "other";
  initialBalance: number;
  currency: string;
  icon: string | null;
  color: string | null;
  isActive: boolean;
}

interface EditAccountModalProps {
  account: Account;
  isOpen: boolean;
  onClose: () => void;
}

const ACCOUNT_TYPES = [
  { value: "bank", label: "Bank", icon: "🏦" },
  { value: "cash", label: "Cash", icon: "💵" },
  { value: "e-wallet", label: "E-Wallet", icon: "📱" },
  { value: "investment", label: "Investment", icon: "📈" },
  { value: "credit-card", label: "Credit Card", icon: "💳" },
  { value: "other", label: "Other", icon: "🗂️" },
] as const;

export function EditAccountModal({
  account,
  isOpen,
  onClose,
}: EditAccountModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [formData, setFormData] = useState({
    name: account.name,
    type: account.type,
    initialBalance: account.initialBalance.toString(),
    currency: account.currency,
    color: account.color || "#f4b942",
    isActive: account.isActive,
  });

  // Reset form when account changes
  useEffect(() => {
    setFormData({
      name: account.name,
      type: account.type,
      initialBalance: account.initialBalance.toString(),
      currency: account.currency,
      color: account.color || "#f4b942",
      isActive: account.isActive,
    });
  }, [account]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const result = await updateAccountAction(account.id, {
        name: formData.name,
        type: formData.type,
        initialBalance: parseFloat(formData.initialBalance) || 0,
        currency: "IDR",
        color: formData.color,
        isActive: formData.isActive,
      });

      if (result.success) {
        onClose();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error updating account:", error);
      toast.error("Could not save this pocket. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const result = await deleteAccountAction(account.id);
      if (result.success) {
        onClose();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error deleting account:", error);
      toast.error("Could not delete this pocket. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">
              Edit Account
            </h2>
            <button
              onClick={onClose}
              className="p-2 min-h-11 min-w-11 flex items-center justify-center text-slate-400 hover:text-slate-500 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
            {/* Account Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Account Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
                placeholder="e.g., BCA, OVO, Cash"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white text-slate-900"
              />
            </div>

            {/* Account Type */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Type
              </label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    type: e.target.value as typeof formData.type,
                  })
                }
                required
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white text-slate-900"
              >
                {ACCOUNT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.icon} {type.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Initial Balance */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Initial Balance
              </label>
              <input
                type="number"
                value={formData.initialBalance}
                onChange={(e) =>
                  setFormData({ ...formData, initialBalance: e.target.value })
                }
                step="1"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="account-color" className="mb-1 block text-sm font-medium text-slate-700">Pocket color</label>
              <div className="flex items-center gap-3">
                <input id="account-color" type="color" value={formData.color} onChange={(event) => setFormData({ ...formData, color: event.target.value })} className="h-11 w-16 cursor-pointer rounded-lg border border-slate-200 bg-white p-1" />
                <span className="text-sm text-slate-500">A little color to spot this pocket quickly.</span>
              </div>
            </div>

            {/* Active Status */}
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className="w-4 h-4 text-blue-600 border-slate-200 rounded focus:ring-blue-600"
              />
              <label
                htmlFor="isActive"
                className="text-sm font-medium text-slate-700"
              >
                Active Account
              </label>
            </div>

            {/* Footer */}
            <div className="flex justify-between items-center pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-11 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                {isDeleting ? "Deleting..." : "Delete Account"}
              </button>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 min-h-11 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2.5 min-h-11 brand-gradient text-white rounded-lg hover:shadow-md disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
      {confirmDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4">
          <section role="alertdialog" aria-modal="true" aria-labelledby="delete-account-title" className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 id="delete-account-title" className="text-lg font-semibold text-slate-900">Delete {account.name}?</h3>
            <p className="mt-2 text-sm text-slate-600">This removes the pocket. Transactions linked to it will remain in your history without an account.</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmDelete(false)} className="min-h-11 rounded-lg border border-slate-200 px-4 text-sm font-medium">Keep pocket</button>
              <button type="button" onClick={handleDelete} disabled={isDeleting} className="min-h-11 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white disabled:opacity-60">{isDeleting ? "Deleting…" : "Delete pocket"}</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
