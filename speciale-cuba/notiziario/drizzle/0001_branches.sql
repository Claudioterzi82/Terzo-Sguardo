CREATE TABLE IF NOT EXISTS branches (
  code TEXT PRIMARY KEY,
  parent TEXT REFERENCES branches(code) ON DELETE SET NULL,
  source TEXT NOT NULL,
  CHECK(length(code)=10 AND (parent IS NULL OR parent<>code))
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS branch_parent ON branches(parent);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS branch_daily (
  paris_day TEXT NOT NULL,
  code TEXT NOT NULL REFERENCES branches(code) ON DELETE CASCADE,
  country TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(paris_day,code,country)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS branch_by_code ON branch_daily(code);
