import {
  Banknote,
  Building2,
  CreditCard,
  Landmark,
  Smartphone,
  type LucideIcon,
  WalletCards,
} from "lucide-react";

export type AccountType = "bank" | "cash" | "e-wallet" | "investment" | "credit-card" | "other";

const ACCOUNT_META: Record<AccountType, { label: string; Icon: LucideIcon; color: string; emoji: string }> = {
  bank: { label: "Bank account", Icon: Landmark, color: "#3156c8", emoji: "🏦" },
  cash: { label: "Cash", Icon: Banknote, color: "#27885f", emoji: "💵" },
  "e-wallet": { label: "E-wallet", Icon: Smartphone, color: "#8a62c9", emoji: "📱" },
  investment: { label: "Investment", Icon: Building2, color: "#bd7540", emoji: "📈" },
  "credit-card": { label: "Credit card", Icon: CreditCard, color: "#c8473c", emoji: "💳" },
  other: { label: "Other", Icon: WalletCards, color: "#607080", emoji: "👛" },
};

export function getAccountMeta(type: string) {
  return ACCOUNT_META[type as AccountType] ?? ACCOUNT_META.other;
}
