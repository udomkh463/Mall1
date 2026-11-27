CREATE TABLE `telegram_customer_sessions` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`display_name` text NOT NULL,
	`client_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `telegram_customer_sessions_expiry` ON `telegram_customer_sessions` (`expires_at`);--> statement-breakpoint
CREATE TABLE `telegram_login_challenges` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`nonce` text NOT NULL,
	`client_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `telegram_login_challenges_expiry` ON `telegram_login_challenges` (`expires_at`);