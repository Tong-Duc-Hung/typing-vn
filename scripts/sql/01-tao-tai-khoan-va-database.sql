-- ============================================================================
-- GõViệt — tạo tài khoản và database PostgreSQL trên máy của bạn.
-- Chạy bằng tài khoản quản trị "postgres" (mật khẩu bạn đặt lúc cài PostgreSQL).
--
-- TRƯỚC KHI CHẠY: thay MAT_KHAU_CUA_BAN (ở 1 chỗ bên dưới) bằng mật khẩu bạn tự chọn.
--   Khuyến nghị chỉ dùng chữ, số, "_" và "-" để khỏi phải mã hóa phần trăm trong DATABASE_URL.
--   Mật khẩu này phải GIỐNG HỆT mật khẩu trong DATABASE_URL của file .env.
--
-- Cách chạy:
--   * psql:   psql -U postgres -h 127.0.0.1 -f scripts/sql/01-tao-tai-khoan-va-database.sql
--   * pgAdmin 4: mở Query Tool trên database "postgres", chạy TỪNG câu lệnh một
--                (bôi đen một câu rồi nhấn F5), vì CREATE DATABASE không chạy được chung với câu lệnh khác.
--
-- Script này chỉ TẠO MỚI; không xóa gì. Nếu tài khoản/database đã có, câu lệnh sẽ báo lỗi "already exists"
-- và dừng ở câu đó — dữ liệu hiện có không bị đụng tới.
-- ============================================================================

-- 1) Tài khoản riêng cho ứng dụng: chỉ đăng nhập được, KHÔNG có quyền quản trị.
CREATE ROLE typing_local WITH LOGIN PASSWORD 'MAT_KHAU_CUA_BAN'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;

-- 2) Database dùng hằng ngày. Chủ sở hữu là typing_local nên migration của Prisma
--    tạo được bảng mà không cần quyền quản trị (PostgreSQL 15 trở lên: chủ database sở hữu schema public).
CREATE DATABASE typing_vn OWNER typing_local ENCODING 'UTF8' TEMPLATE template0
  LC_COLLATE 'C' LC_CTYPE 'C';

-- 3) Không cho tài khoản khác tự kết nối vào database ứng dụng.
REVOKE ALL ON DATABASE typing_vn FROM PUBLIC;
