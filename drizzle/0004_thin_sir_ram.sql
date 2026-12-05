ALTER TABLE `transaction` ADD `externalRef` text;--> statement-breakpoint
CREATE INDEX `transaction_user_external_ref_idx` ON `transaction` (`userId`,`externalRef`);