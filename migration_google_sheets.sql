-- Ejecutar una sola vez en la base D1 sheriff-crm ya existente.
ALTER TABLE leads ADD COLUMN email TEXT DEFAULT '';
ALTER TABLE leads ADD COLUMN source_date TEXT DEFAULT '';
ALTER TABLE leads ADD COLUMN follow_up TEXT DEFAULT '';
ALTER TABLE leads ADD COLUMN sheet_status TEXT DEFAULT '';
CREATE TABLE IF NOT EXISTS sheet_imports (
  crm_id TEXT PRIMARY KEY,
  fingerprint TEXT NOT NULL,
  synced_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS integration_sync (
  name TEXT PRIMARY KEY,
  last_run TEXT,
  last_success TEXT,
  last_error TEXT DEFAULT '',
  imported_count INTEGER DEFAULT 0,
  updated_count INTEGER DEFAULT 0,
  skipped_count INTEGER DEFAULT 0
);
