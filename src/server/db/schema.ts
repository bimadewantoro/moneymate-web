import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, primaryKey, uniqueIndex } from "drizzle-orm/sqlite-core";
import type { AdapterAccountType } from "next-auth/adapters";

// Auth.js required tables
export const users = sqliteTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique().notNull(),
  emailVerified: integer("emailVerified", { mode: "timestamp_ms" }),
  image: text("image"),
});

export const accounts = sqliteTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => ({
    compoundKey: primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  })
);

export const sessions = sqliteTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
});

export const verificationTokens = sqliteTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
  },
  (verificationToken) => ({
    compositePk: primaryKey({
      columns: [verificationToken.identifier, verificationToken.token],
    }),
  })
);

// MoneyMate application tables

// Finance Accounts (BCA, Wallet, Investments, etc.)
export const financeAccounts = sqliteTable("finance_account", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type", { enum: ["bank", "cash", "e-wallet", "investment", "credit-card", "other"] }).notNull(),
  initialBalance: integer("initialBalance").notNull().default(0), // Store as cents/smallest unit
  currency: text("currency").notNull().default("IDR"),
  icon: text("icon"), // Optional icon identifier
  color: text("color"),
  isActive: integer("isActive", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("createdAt", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: integer("updatedAt", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

// Categories for transactions (Food, Transport, Salary, etc.)
export const categories = sqliteTable("category", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type", { enum: ["income", "expense"] }).notNull(),
  color: text("color").notNull().default("#6366f1"), // Hex color for UI
  icon: text("icon"), // Optional icon identifier
  monthlyBudget: integer("monthlyBudget"), // Monthly budget limit in cents (null = no budget)
  isActive: integer("isActive", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("createdAt", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: integer("updatedAt", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const transactions = sqliteTable(
  "transaction",
  {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(), // Store as cents/smallest unit
  description: text("description"),
  // Stable fingerprint for imported transactions (e.g. e-statement rows), used to detect duplicates
  externalRef: text("externalRef"),
  notes: text("notes"),
  recurringId: text("recurringId"),
  recurrenceKey: text("recurrenceKey"),
  categoryId: text("categoryId")
    .references(() => categories.id, { onDelete: "set null" }),
  type: text("type", { enum: ["income", "expense", "transfer"] }).notNull(),
  // For transfers: fromAccountId is source, toAccountId is destination
  // For income: toAccountId is where money goes
  // For expense: fromAccountId is where money comes from
  fromAccountId: text("fromAccountId")
    .references(() => financeAccounts.id, { onDelete: "set null" }),
  toAccountId: text("toAccountId")
    .references(() => financeAccounts.id, { onDelete: "set null" }),
  date: integer("date", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  createdAt: integer("createdAt", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: integer("updatedAt", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [
    index("transaction_user_external_ref_idx").on(table.userId, table.externalRef),
    uniqueIndex("transaction_user_recurrence_uq").on(table.userId, table.recurrenceKey),
  ]
);

// Savings Goals (Sinking Funds)
export const goals = sqliteTable("goal", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  targetAmount: integer("targetAmount").notNull(), // Store as cents/smallest unit
  currentAmount: integer("currentAmount").notNull().default(0), // Store as cents/smallest unit
  targetDate: integer("targetDate", { mode: "timestamp_ms" }).notNull(),
  icon: text("icon"), // Optional emoji or icon identifier
  createdAt: integer("createdAt", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: integer("updatedAt", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

// MCP Auth API Keys
export const apiKeys = sqliteTable("api_key", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  keyHash: text("key_hash").unique().notNull(),
  name: text("name").notNull().default("MCP Agent"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  lastUsedAt: integer("last_used_at", { mode: "timestamp_ms" }),
});

// Type exports for use in application
export type FinanceAccount = typeof financeAccounts.$inferSelect;
export type NewFinanceAccount = typeof financeAccounts.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
export type Goal = typeof goals.$inferSelect;
export type NewGoal = typeof goals.$inferInsert;

export const recurringTransactions = sqliteTable(
  "recurring_transaction",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
    type: text("type", { enum: ["income", "expense", "transfer"] }).notNull(),
    amount: integer("amount").notNull(),
    description: text("description"),
    categoryId: text("categoryId").references(() => categories.id, { onDelete: "set null" }),
    fromAccountId: text("fromAccountId").references(() => financeAccounts.id, { onDelete: "set null" }),
    toAccountId: text("toAccountId").references(() => financeAccounts.id, { onDelete: "set null" }),
    frequency: text("frequency", { enum: ["daily", "weekly", "monthly", "yearly"] }).notNull(),
    interval: integer("interval").notNull().default(1),
    nextDueAt: integer("nextDueAt", { mode: "timestamp_ms" }).notNull(),
    lastRunAt: integer("lastRunAt", { mode: "timestamp_ms" }),
    autoPost: integer("autoPost", { mode: "boolean" }).notNull().default(true),
    isActive: integer("isActive", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
    updatedAt: integer("updatedAt", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => [index("recurring_user_active_due_idx").on(table.userId, table.isActive, table.nextDueAt)]
);

export const userStats = sqliteTable("user_stats", {
  userId: text("userId").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  currentStreak: integer("currentStreak").notNull().default(0),
  longestStreak: integer("longestStreak").notNull().default(0),
  lastActivityOn: text("lastActivityOn"),
  totalXp: integer("totalXp").notNull().default(0),
  updatedAt: integer("updatedAt", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
});

export const userAchievements = sqliteTable(
  "user_achievement",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    unlockedAt: integer("unlockedAt", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => [uniqueIndex("user_achievement_user_key_uq").on(table.userId, table.key)]
);

export const insights = sqliteTable(
  "insight",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
    periodKey: text("periodKey").notNull(),
    kind: text("kind", { enum: ["weekly", "monthly"] }).notNull(),
    payload: text("payload", { mode: "json" }).$type<Record<string, unknown>>().notNull(),
    createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
    updatedAt: integer("updatedAt", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => [uniqueIndex("insight_user_period_kind_uq").on(table.userId, table.periodKey, table.kind)]
);

export const userPreferences = sqliteTable("user_preferences", {
  userId: text("userId").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  timezone: text("timezone").notNull().default("Asia/Jakarta"),
  dashboardWidgets: text("dashboardWidgets", { mode: "json" })
    .$type<{ order: string[]; hidden: string[] }>()
    .notNull()
    .default(sql`'{"order":[],"hidden":[]}'`),
  recurringCheckedAt: integer("recurringCheckedAt", { mode: "timestamp_ms" }),
  updatedAt: integer("updatedAt", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
});

export const tags = sqliteTable(
  "tag",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    color: text("color").notNull().default("#7786a5"),
    createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => [uniqueIndex("tag_user_name_uq").on(table.userId, table.name)]
);

export const transactionTags = sqliteTable(
  "transaction_tag",
  {
    transactionId: text("transactionId").notNull().references(() => transactions.id, { onDelete: "cascade" }),
    tagId: text("tagId").notNull().references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.transactionId, table.tagId] })]
);
