CREATE TABLE `insight` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`periodKey` text NOT NULL,
	`kind` text NOT NULL,
	`payload` text NOT NULL,
	`createdAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updatedAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `insight_user_period_kind_uq` ON `insight` (`userId`,`periodKey`,`kind`);--> statement-breakpoint
CREATE TABLE `recurring_transaction` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`type` text NOT NULL,
	`amount` integer NOT NULL,
	`description` text,
	`categoryId` text,
	`fromAccountId` text,
	`toAccountId` text,
	`frequency` text NOT NULL,
	`interval` integer DEFAULT 1 NOT NULL,
	`nextDueAt` integer NOT NULL,
	`lastRunAt` integer,
	`autoPost` integer DEFAULT true NOT NULL,
	`isActive` integer DEFAULT true NOT NULL,
	`createdAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updatedAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`categoryId`) REFERENCES `category`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`fromAccountId`) REFERENCES `finance_account`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`toAccountId`) REFERENCES `finance_account`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `recurring_user_active_due_idx` ON `recurring_transaction` (`userId`,`isActive`,`nextDueAt`);--> statement-breakpoint
CREATE TABLE `tag` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`name` text NOT NULL,
	`color` text DEFAULT '#7786a5' NOT NULL,
	`createdAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tag_user_name_uq` ON `tag` (`userId`,`name`);--> statement-breakpoint
CREATE TABLE `transaction_tag` (
	`transactionId` text NOT NULL,
	`tagId` text NOT NULL,
	PRIMARY KEY(`transactionId`, `tagId`),
	FOREIGN KEY (`transactionId`) REFERENCES `transaction`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tagId`) REFERENCES `tag`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `user_achievement` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`key` text NOT NULL,
	`unlockedAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_achievement_user_key_uq` ON `user_achievement` (`userId`,`key`);--> statement-breakpoint
CREATE TABLE `user_preferences` (
	`userId` text PRIMARY KEY NOT NULL,
	`timezone` text DEFAULT 'Asia/Jakarta' NOT NULL,
	`dashboardWidgets` text DEFAULT '{"order":[],"hidden":[]}' NOT NULL,
	`recurringCheckedAt` integer,
	`updatedAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `user_stats` (
	`userId` text PRIMARY KEY NOT NULL,
	`currentStreak` integer DEFAULT 0 NOT NULL,
	`longestStreak` integer DEFAULT 0 NOT NULL,
	`lastActivityOn` text,
	`totalXp` integer DEFAULT 0 NOT NULL,
	`updatedAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `finance_account` ADD `color` text;--> statement-breakpoint
ALTER TABLE `transaction` ADD `notes` text;--> statement-breakpoint
ALTER TABLE `transaction` ADD `recurringId` text;--> statement-breakpoint
ALTER TABLE `transaction` ADD `recurrenceKey` text;--> statement-breakpoint
CREATE UNIQUE INDEX `transaction_user_recurrence_uq` ON `transaction` (`userId`,`recurrenceKey`);