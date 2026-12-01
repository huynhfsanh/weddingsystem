CREATE TABLE `bank_transactions` (
 `id` VARCHAR(191) NOT NULL,
 `provider_reference` VARCHAR(191) NOT NULL,
 `provider` VARCHAR(191) NOT NULL,
 `amount` DECIMAL(14,2) NULL,
 `payment_id` VARCHAR(191) NULL,
 `requires_review` BOOLEAN NOT NULL DEFAULT false,
 `review_reason` VARCHAR(1000) NULL,
 `payload` JSON NOT NULL,
 `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 PRIMARY KEY (`id`),
 UNIQUE INDEX `bank_transactions_provider_reference_key` (`provider_reference`),
 INDEX `bank_transactions_requires_review_created_at_idx` (`requires_review`, `created_at`),
 CONSTRAINT `bank_transactions_payment_id_fkey` FOREIGN KEY (`payment_id`) REFERENCES `contract_payments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
