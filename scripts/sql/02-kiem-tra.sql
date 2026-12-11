-- Chỉ ĐỌC, không sửa gì. Chạy sau khi tạo tài khoản/database (bằng tài khoản postgres):
--   psql -U postgres -h 127.0.0.1 -f scripts/sql/02-kiem-tra.sql
SELECT rolname, rolsuper, rolcreatedb, rolcreaterole, rolcanlogin FROM pg_roles WHERE rolname = 'typing_local';
SELECT d.datname, pg_get_userbyid(d.datdba) AS chu_so_huu, pg_encoding_to_char(d.encoding) AS ma_hoa
  FROM pg_database d WHERE d.datname = 'typing_vn';
-- Kỳ vọng: typing_local có rolsuper = false; database có chủ sở hữu typing_local và mã hóa UTF8.
