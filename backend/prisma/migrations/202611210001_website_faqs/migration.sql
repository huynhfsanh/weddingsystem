CREATE TABLE `website_faqs` (
  `id` VARCHAR(191) NOT NULL,
  `question` VARCHAR(500) NOT NULL,
  `answer` TEXT NOT NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT true,
  `sort_order` INTEGER NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  INDEX `website_faqs_is_active_sort_order_idx` (`is_active`, `sort_order`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

START TRANSACTION;

INSERT INTO `website_faqs` (`id`, `question`, `answer`, `is_active`, `sort_order`, `created_at`, `updated_at`)
SELECT `id`, `question`, `answer`, `is_active`, CASE `id`
    WHEN 'gw-customer-faq-package-includes' THEN 0
    WHEN 'gw-customer-faq-menu-combo' THEN 1
    WHEN 'gw-customer-faq-menu-search' THEN 2
    WHEN 'gw-customer-faq-dietary' THEN 3
    WHEN 'gw-customer-faq-table-count' THEN 4
    WHEN 'gw-customer-faq-check-date' THEN 5
    WHEN 'gw-customer-faq-daily-limit' THEN 6
    WHEN 'gw-customer-faq-booking-steps' THEN 7
    WHEN 'gw-customer-faq-another-contract' THEN 8
    WHEN 'gw-customer-faq-electronic-signature' THEN 9
    WHEN 'gw-customer-faq-contract-pdf' THEN 10
    WHEN 'gw-customer-faq-deposit' THEN 11
    WHEN 'gw-customer-faq-bank-transfer' THEN 12
    WHEN 'gw-customer-faq-cash' THEN 13
    WHEN 'gw-customer-faq-transfer-pending' THEN 14
    WHEN 'gw-customer-faq-settlement' THEN 15
    WHEN 'gw-customer-faq-damage' THEN 16
    WHEN 'gw-customer-faq-reschedule' THEN 17
    WHEN 'gw-customer-faq-cancel-refund' THEN 18
    WHEN 'gw-customer-faq-contact' THEN 19
    ELSE 0 END, `created_at`, `updated_at`
FROM `chatbot_faqs` WHERE `id` IN (
  'gw-customer-faq-package-includes',
  'gw-customer-faq-menu-combo',
  'gw-customer-faq-menu-search',
  'gw-customer-faq-dietary',
  'gw-customer-faq-table-count',
  'gw-customer-faq-check-date',
  'gw-customer-faq-daily-limit',
  'gw-customer-faq-booking-steps',
  'gw-customer-faq-another-contract',
  'gw-customer-faq-electronic-signature',
  'gw-customer-faq-contract-pdf',
  'gw-customer-faq-deposit',
  'gw-customer-faq-bank-transfer',
  'gw-customer-faq-cash',
  'gw-customer-faq-transfer-pending',
  'gw-customer-faq-settlement',
  'gw-customer-faq-damage',
  'gw-customer-faq-reschedule',
  'gw-customer-faq-cancel-refund',
  'gw-customer-faq-contact'
);

DELETE c FROM `chatbot_faqs` c INNER JOIN `website_faqs` w ON w.`id` = c.`id`
WHERE c.`id` IN (
  'gw-customer-faq-package-includes',
  'gw-customer-faq-menu-combo',
  'gw-customer-faq-menu-search',
  'gw-customer-faq-dietary',
  'gw-customer-faq-table-count',
  'gw-customer-faq-check-date',
  'gw-customer-faq-daily-limit',
  'gw-customer-faq-booking-steps',
  'gw-customer-faq-another-contract',
  'gw-customer-faq-electronic-signature',
  'gw-customer-faq-contract-pdf',
  'gw-customer-faq-deposit',
  'gw-customer-faq-bank-transfer',
  'gw-customer-faq-cash',
  'gw-customer-faq-transfer-pending',
  'gw-customer-faq-settlement',
  'gw-customer-faq-damage',
  'gw-customer-faq-reschedule',
  'gw-customer-faq-cancel-refund',
  'gw-customer-faq-contact'
);

UPDATE `website_faqs` SET `question` = 'Tôi có thể xem các món ăn trong từng thực đơn ở đâu?', `answer` = 'Trong bước chọn thực đơn khi tạo hợp đồng, bạn có thể xem danh sách món ăn và ảnh của từng combo nếu đã có ảnh. Hãy kiểm tra các món trước khi chọn; nếu muốn tìm món cụ thể như gà hoặc tôm, bạn có thể trao đổi với nhân viên để được giới thiệu combo phù hợp.'
WHERE `id` = 'gw-customer-faq-menu-search' AND `question` = 'Tôi muốn tìm thực đơn có món gà hoặc tôm thì xem ở đâu?' AND `answer` = 'Bạn có thể xem danh sách món trong từng combo khi tạo hợp đồng. Để tìm nhanh, hãy hỏi chatbot, chẳng hạn “Thực đơn nào có gà và tôm?” hoặc “Cho tôi xem ảnh món tôm”. Chatbot sẽ tìm trong thực đơn hiện có và gửi ảnh nếu món đó đã có ảnh.';

COMMIT;
