-- Separate administrator credentials, not commercial data.
CREATE TABLE IF NOT EXISTS admin_credentials (
  email TEXT NOT NULL,
  bootstrap_fingerprint TEXT NOT NULL,
  salt TEXT,
  password_hash TEXT,
  reset_hash TEXT,
  reset_expires_at INTEGER,
  reset_requested_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (email, bootstrap_fingerprint)
);
