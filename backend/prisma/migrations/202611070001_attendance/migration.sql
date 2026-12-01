-- Bổ sung chấm công; giữ nguyên dữ liệu phân ca và lương cũ.
CREATE TABLE `attendances` (
  `id` VARCHAR(191) NOT NULL,
  `assignment_id` VARCHAR(191) NOT NULL,
  `work_date` DATE NOT NULL,
  `status` ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  `reviewer_id` VARCHAR(191) NULL,
  `reviewed_at` DATETIME(3) NULL,
  `rejection_reason` VARCHAR(1000) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `attendances_assignment_id_key` (`assignment_id`),
  INDEX `attendances_work_date_status_idx` (`work_date`, `status`),
  CONSTRAINT `attendances_assignment_id_fkey` FOREIGN KEY (`assignment_id`) REFERENCES `staff_assignments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `attendances_reviewer_id_fkey` FOREIGN KEY (`reviewer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
