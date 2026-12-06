-- Chuẩn hóa dữ liệu mẫu theo slug; giữ nguyên ID, giá, số bàn và liên kết hợp đồng.
-- Chỉ đổi nhãn cũ đã biết, không ghi đè tên/phong cách/mô tả do Admin tự đặt khác mẫu.
UPDATE wedding_packages SET name = 'Gói Tiết kiệm'
WHERE slug = 'goi-tiet-kiem' AND name = 'Goi Tiet kiem';
UPDATE wedding_packages SET name = 'Gói Truyền thống'
WHERE slug = 'goi-truyen-thong' AND name = 'Goi Truyen thong';
UPDATE wedding_packages SET name = 'Gói Rustic'
WHERE slug = 'goi-rustic' AND name = 'Goi Rustic';
UPDATE wedding_packages SET name = 'Gói Hiện đại'
WHERE slug = 'goi-hien-dai' AND name = 'Goi Hien dai';
UPDATE wedding_packages SET name = 'Gói VIP'
WHERE slug = 'goi-vip' AND name = 'Goi VIP';

UPDATE wedding_packages SET style = 'Tối giản'
WHERE slug = 'goi-tiet-kiem' AND style = 'Toi gian';
UPDATE wedding_packages SET style = 'Truyền thống'
WHERE slug = 'goi-truyen-thong' AND style = 'Truyen thong';
UPDATE wedding_packages SET style = 'Hiện đại'
WHERE slug = 'goi-hien-dai' AND style = 'Hien dai';
UPDATE wedding_packages SET style = 'Sang trọng'
WHERE slug = 'goi-vip' AND style = 'Sang trong';
