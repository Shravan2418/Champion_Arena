-- Allow bcrypt hashes. Old MD5 hashes stay valid until each user's next login.
-- Safe to run more than once.
BEGIN;

ALTER TABLE users DROP CONSTRAINT IF EXISTS ck_users_password_hash_md5_hex;
ALTER TABLE users DROP CONSTRAINT IF EXISTS ck_users_password_hash_format;

ALTER TABLE users ALTER COLUMN password_hash TYPE VARCHAR(100);

ALTER TABLE users ADD CONSTRAINT ck_users_password_hash_format CHECK (
    password_hash ~ '^[a-f0-9]{32}$'
    OR password_hash ~ '^\$2[aby]\$[0-9]{2}\$[./A-Za-z0-9]{53}$'
);

COMMIT;
