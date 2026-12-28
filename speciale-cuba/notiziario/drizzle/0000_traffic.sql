CREATE TABLE IF NOT EXISTS reading_counts (
  utc_hour INTEGER NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('mobile','standard','wa','news','clip','radio','tv','notice','press')),
  edition TEXT NOT NULL CHECK (edition IN ('es','fr','it','en','ru')),
  total INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(utc_hour, category, edition)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS visible_minutes (
  utc_minute INTEGER PRIMARY KEY,
  total INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS daily_totals (
  paris_day TEXT NOT NULL,
  dimension TEXT NOT NULL CHECK (dimension IN ('country','origin','device','depth','outlet')),
  bucket TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(paris_day, dimension, bucket)
);
