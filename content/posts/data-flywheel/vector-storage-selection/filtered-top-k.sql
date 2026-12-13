-- Run with psql in a scratch database with pgvector >= 0.8.0 installed.
-- Only a temporary table is created. All settings are transaction-local.
BEGIN;
SELECT current_setting('server_version') AS postgres, extversion AS pgvector
FROM pg_extension WHERE extname = 'vector';

CREATE TEMP TABLE demo_chunks (
    id integer PRIMARY KEY,
    project_id integer NOT NULL,
    embedding vector(3) NOT NULL
) ON COMMIT DROP;

INSERT INTO demo_chunks
SELECT i, i % 10, ARRAY[i, 0, 0]::vector
FROM generate_series(1, 10000) AS i;
ANALYZE demo_chunks;

-- Exact reference, before the vector index exists.
SELECT 'exact' AS method, array_agg(id ORDER BY id) AS ids
FROM (
    SELECT id FROM demo_chunks WHERE project_id = 0
    ORDER BY embedding <-> '[0,0,0]' LIMIT 10
) AS hits;

CREATE INDEX demo_hnsw ON demo_chunks USING hnsw (embedding vector_l2_ops);
-- Prefer the index to illustrate this plan, not as production tuning.
SET LOCAL enable_seqscan = off;
SET LOCAL hnsw.ef_search = 40;
SET LOCAL hnsw.iterative_scan = off;
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id FROM demo_chunks WHERE project_id = 0
ORDER BY embedding <-> '[0,0,0]' LIMIT 10;

SELECT 'off' AS method, array_agg(id ORDER BY id) AS ids
FROM (
    SELECT id FROM demo_chunks WHERE project_id = 0
    ORDER BY embedding <-> '[0,0,0]' LIMIT 10
) AS hits;

SET LOCAL hnsw.iterative_scan = strict_order;
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id FROM demo_chunks WHERE project_id = 0
ORDER BY embedding <-> '[0,0,0]' LIMIT 10;

SELECT 'strict_order' AS method, array_agg(id ORDER BY id) AS ids
FROM (
    SELECT id FROM demo_chunks WHERE project_id = 0
    ORDER BY embedding <-> '[0,0,0]' LIMIT 10
) AS hits;
ROLLBACK;
