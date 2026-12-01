ALTER TABLE `chatbot_messages` ADD COLUMN `client_request_id` VARCHAR(64) NULL;
CREATE UNIQUE INDEX `chatbot_messages_conversation_id_client_request_id_role_key` ON `chatbot_messages` (`conversation_id`, `client_request_id`, `role`);
ALTER TABLE `chatbot_faqs`
  ADD COLUMN `source` VARCHAR(500) NULL,
  ADD COLUMN `approved_at` DATETIME(3) NULL,
  ADD COLUMN `effective_from` DATETIME(3) NULL,
  ADD COLUMN `effective_until` DATETIME(3) NULL;
