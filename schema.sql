-- =============================================================
-- Academic Certificate Verification System — SQL Schema
-- MySQL 8.0+
-- =============================================================

CREATE DATABASE IF NOT EXISTS cert_verify_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cert_verify_db;

-- ---------------------------------------------------------------
-- USERS
-- ---------------------------------------------------------------
CREATE TABLE users (
  id          CHAR(36)     NOT NULL,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(255) NOT NULL,
  password    VARCHAR(255) NOT NULL,
  role        ENUM('admin','user') NOT NULL DEFAULT 'user',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_users_email ON users (email);

-- ---------------------------------------------------------------
-- CERTIFICATES
-- ---------------------------------------------------------------
CREATE TABLE certificates (
  id                   CHAR(36)     NOT NULL,
  user_id              CHAR(36)     NOT NULL,
  file_url             TEXT         NOT NULL,
  cloudinary_public_id VARCHAR(255),
  certificate_id       VARCHAR(100),
  name                 VARCHAR(200),
  institution          VARCHAR(300),
  degree               VARCHAR(200),
  issue_date           DATE,
  raw_ocr_text         TEXT,
  ocr_confidence       FLOAT,
  status               ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  is_suspicious        TINYINT(1)   NOT NULL DEFAULT 0,
  fraud_flags          JSON,
  created_at           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_cert_certificate_id (certificate_id),
  CONSTRAINT fk_cert_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_certs_user_id    ON certificates (user_id);
CREATE INDEX idx_certs_cert_id    ON certificates (certificate_id);
CREATE INDEX idx_certs_status     ON certificates (status);
CREATE INDEX idx_certs_suspicious ON certificates (is_suspicious);

-- ---------------------------------------------------------------
-- VERIFICATION LOGS
-- ---------------------------------------------------------------
CREATE TABLE verification_logs (
  id             CHAR(36)    NOT NULL,
  certificate_id CHAR(36)    NOT NULL,
  verified_by    CHAR(36),
  result         ENUM('valid','invalid','suspicious') NOT NULL,
  method         ENUM('certificate_id','file_upload') NOT NULL,
  match_details  JSON,
  ip_address     VARCHAR(45),
  checked_at     DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_log_cert FOREIGN KEY (certificate_id)
    REFERENCES certificates (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_log_user FOREIGN KEY (verified_by)
    REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_logs_cert_id    ON verification_logs (certificate_id);
CREATE INDEX idx_logs_result     ON verification_logs (result);
CREATE INDEX idx_logs_checked_at ON verification_logs (checked_at);

-- ---------------------------------------------------------------
-- Seed: default admin  (password: Admin@1234 — run bcrypt in app)
-- ---------------------------------------------------------------
-- INSERT INTO users (id, name, email, password, role)
-- VALUES (UUID(), 'System Admin', 'admin@certverify.com', '<bcrypt_hash>', 'admin');
