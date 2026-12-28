BEGIN;

DO $$
BEGIN
  IF current_database() !~ '^neolab018qa[a-f0-9]{12}$' THEN
    RAISE EXCEPTION '仅可在 018 验收库中创建样本';
  END IF;
END
$$;

SET LOCAL ROLE neolab_migrate;

CREATE TABLE IF NOT EXISTS neolab.qa_batch (
  id integer PRIMARY KEY CHECK (id > 0)
);

CREATE TABLE IF NOT EXISTS neolab.qa_entry (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  batch_id integer NOT NULL REFERENCES neolab.qa_batch(id),
  marker text UNIQUE NOT NULL CHECK (marker <> ''),
  sort_key integer NOT NULL
);

CREATE INDEX IF NOT EXISTS qa_entry_batch ON neolab.qa_entry (batch_id, id);
CREATE INDEX IF NOT EXISTS qa_entry_sort ON neolab.qa_entry (sort_key, id);
GRANT SELECT, INSERT, UPDATE, DELETE ON neolab.qa_batch, neolab.qa_entry TO neolab_app;
GRANT USAGE ON SEQUENCE neolab.qa_entry_id_seq TO neolab_app;

TRUNCATE neolab.qa_entry, neolab.qa_batch RESTART IDENTITY;
INSERT INTO neolab.qa_batch SELECT generate_series(1, 100);
INSERT INTO neolab.qa_entry (batch_id, marker, sort_key)
SELECT 1 + (n - 1) % 100, 'seed-' || n, (n - 1) / 7
FROM generate_series(1, :rows) AS n;

ANALYZE neolab.qa_entry;
COMMIT;
