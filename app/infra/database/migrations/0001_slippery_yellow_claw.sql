CREATE TABLE `cr_metrics` (
	`metrics_id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`cr_id` text NOT NULL,
	`metrics_date` text NOT NULL,
	`imp` integer,
	`click` integer,
	`cv` integer,
	`cost` real,
	`ctr` real,
	`cpc` real,
	`cvr` real,
	`cpa` real,
	`roas` real,
	FOREIGN KEY (`cr_id`) REFERENCES `creatives`(`cr_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_cr_metrics_cr_id` ON `cr_metrics` (`cr_id`);--> statement-breakpoint
CREATE INDEX `idx_cr_metrics_ctr` ON `cr_metrics` (`ctr`);--> statement-breakpoint
CREATE INDEX `idx_cr_metrics_cvr` ON `cr_metrics` (`cvr`);--> statement-breakpoint
CREATE INDEX `idx_cr_metrics_imp` ON `cr_metrics` (`imp`);--> statement-breakpoint
CREATE INDEX `idx_cr_metrics_cpa` ON `cr_metrics` (`cpa`);--> statement-breakpoint
CREATE TABLE `cr_tags` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`cr_id` text NOT NULL,
	`tag_id` integer NOT NULL,
	`analyzed_at` integer NOT NULL,
	FOREIGN KEY (`cr_id`) REFERENCES `creatives`(`cr_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`tag_id`) REFERENCES `tags`(`tag_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_cr_tags_cr_id` ON `cr_tags` (`cr_id`);--> statement-breakpoint
CREATE INDEX `idx_cr_tags_tag_id` ON `cr_tags` (`tag_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_cr_tag` ON `cr_tags` (`cr_id`,`tag_id`);--> statement-breakpoint
CREATE TABLE `creatives` (
	`cr_id` text PRIMARY KEY NOT NULL,
	`cr_name` text NOT NULL,
	`media_type` text NOT NULL,
	`data_source` text NOT NULL,
	`image_url` text,
	`delivery_start_date` text,
	`delivery_end_date` text
);
--> statement-breakpoint
CREATE INDEX `idx_creatives_delivery` ON `creatives` (`delivery_start_date`,`delivery_end_date`);--> statement-breakpoint
CREATE TABLE `tags` (
	`tag_id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`axis_name` text NOT NULL,
	`value_name` text NOT NULL,
	`media_type` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tags_axis_name` ON `tags` (`axis_name`);--> statement-breakpoint
DROP TABLE `users`;