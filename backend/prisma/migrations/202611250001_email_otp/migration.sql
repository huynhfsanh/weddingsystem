ALTER TABLE `password_reset_tokens`
  ADD COLUMN `kind` VARCHAR(20) NOT NULL DEFAULT 'LINK',
  ADD COLUMN `attempts` INTEGER NOT NULL DEFAULT 0;

CREATE TABLE `email_notifications` (
  `id` VARCHAR(191) NOT NULL,
  `event_key` VARCHAR(191) NOT NULL,
  `recipient` VARCHAR(254) NOT NULL,
  `subject` VARCHAR(191) NOT NULL,
  `text` TEXT NOT NULL,
  `html` TEXT NOT NULL,
  `attempts` INTEGER NOT NULL DEFAULT 0,
  `next_attempt_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `locked_until` DATETIME(3) NULL,
  `sent_at` DATETIME(3) NULL,
  `last_error_code` VARCHAR(80) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  UNIQUE INDEX `email_notifications_event_key_key` (`event_key`),
  INDEX `email_notifications_sent_at_next_attempt_at_idx` (`sent_at`, `next_attempt_at`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
