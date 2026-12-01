-- Thu hồi JWT cũ khi thay đổi mật khẩu/quyền; giữ dữ liệu người dùng.
ALTER TABLE `users` ADD COLUMN `token_version` INTEGER NOT NULL DEFAULT 0;
