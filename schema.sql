PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS trips (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT '€',
  budget_target REAL DEFAULT 0,
  days_count INTEGER NOT NULL DEFAULT 1,
  is_curated INTEGER NOT NULL DEFAULT 0,
  category TEXT DEFAULT 'Escapada',
  participants TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS stops (
  id TEXT PRIMARY KEY,
  trip_id TEXT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  time_label TEXT,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'Plan',
  note TEXT DEFAULT '',
  cost REAL NOT NULL DEFAULT 0,
  paid_by TEXT,
  split_between TEXT NOT NULL DEFAULT '[]',
  author_name TEXT,
  votes INTEGER NOT NULL DEFAULT 0,
  visited INTEGER NOT NULL DEFAULT 0,
  affiliate_type TEXT CHECK (affiliate_type IN ('tickets','hotel','transfer') OR affiliate_type IS NULL)
);
CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  trip_id TEXT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  amount REAL NOT NULL,
  paid_by TEXT NOT NULL,
  split_between TEXT NOT NULL DEFAULT '[]',
  is_settlement INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS checklist_items (
  id TEXT PRIMARY KEY,
  trip_id TEXT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  author_name TEXT,
  is_essential INTEGER NOT NULL DEFAULT 0,
  affiliate_url TEXT
);
CREATE INDEX IF NOT EXISTS stops_trip_day_order ON stops(trip_id, day_number, sort_order);
CREATE INDEX IF NOT EXISTS expenses_trip ON expenses(trip_id);
CREATE INDEX IF NOT EXISTS checklist_trip ON checklist_items(trip_id);