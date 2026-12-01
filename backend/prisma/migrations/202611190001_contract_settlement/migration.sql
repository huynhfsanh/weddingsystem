ALTER TABLE `wedding_contracts`
  ADD COLUMN `damage_amount` DECIMAL(14, 2) NOT NULL DEFAULT 0,
  ADD COLUMN `handed_over_at` DATETIME(3) NULL,
  ADD COLUMN `settlement` JSON NULL;
