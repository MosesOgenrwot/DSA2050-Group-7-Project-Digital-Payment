-- DSA 2050 | Payments review-queue triage | SQL query library (SQLite)
-- Primary key : raw_transaction.TransactionID (unique, one row per transaction)
-- Foreign key : raw_identity.TransactionID -> raw_transaction.TransactionID (0..1 identity row per transaction)
-- Queries are tagged '-- name: <id>' and are executed by notebooks/01_acquisition_quality.ipynb.

-- name: q01_row_counts
-- Row-count reconciliation of the two source tables against the raw CSV line counts.
SELECT 'raw_transaction' AS table_name, COUNT(*) AS n_rows, COUNT(DISTINCT TransactionID) AS n_distinct_keys FROM raw_transaction
UNION ALL
SELECT 'raw_identity', COUNT(*), COUNT(DISTINCT TransactionID) FROM raw_identity;

-- name: q02_join_integrity
-- Join integrity: matched keys, unmatched transactions (no identity row) and orphan identity rows.
SELECT
  (SELECT COUNT(*) FROM raw_transaction)                                                        AS txn_rows,
  (SELECT COUNT(*) FROM raw_transaction t JOIN raw_identity i ON i.TransactionID = t.TransactionID) AS inner_join_rows,
  (SELECT COUNT(*) FROM raw_transaction t LEFT JOIN raw_identity i ON i.TransactionID = t.TransactionID
    WHERE i.TransactionID IS NULL)                                                              AS txn_without_identity,
  (SELECT COUNT(*) FROM raw_identity i LEFT JOIN raw_transaction t ON t.TransactionID = i.TransactionID
    WHERE t.TransactionID IS NULL)                                                              AS orphan_identity_rows;

-- name: q03_left_join_rowcount
-- A LEFT JOIN on a 0..1 relationship must preserve the transaction row count exactly.
SELECT COUNT(*) AS left_join_rows
FROM raw_transaction t
LEFT JOIN raw_identity i ON i.TransactionID = t.TransactionID;

-- name: q04_fraud_by_identity_presence
-- GROUP BY after a LEFT JOIN: fraud rate with and without an identity record.
SELECT CASE WHEN i.TransactionID IS NULL THEN 'no_identity_record' ELSE 'identity_record' END AS identity_status,
       COUNT(*)                         AS n_transactions,
       SUM(t.isFraud)                   AS n_fraud,
       ROUND(AVG(t.isFraud) * 100, 3)   AS fraud_rate_pct,
       ROUND(AVG(t.TransactionAmt), 2)  AS mean_amount
FROM raw_transaction t
LEFT JOIN raw_identity i ON i.TransactionID = t.TransactionID
GROUP BY identity_status
ORDER BY identity_status;

-- name: q05_fraud_by_product
-- Aggregation by product code with volume share.
SELECT ProductCD,
       COUNT(*)                                                    AS n_transactions,
       ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM raw_transaction), 2) AS share_pct,
       SUM(isFraud)                                                AS n_fraud,
       ROUND(AVG(isFraud) * 100, 3)                                AS fraud_rate_pct,
       ROUND(AVG(TransactionAmt), 2)                               AS mean_amount
FROM raw_transaction
GROUP BY ProductCD
ORDER BY fraud_rate_pct DESC;

-- name: q06_daily_volume
-- Filtering plus aggregation: daily volume and fraud rate over the observation window.
SELECT CAST(TransactionDT / 86400 AS INTEGER) AS day_index,
       COUNT(*)                               AS n_transactions,
       SUM(isFraud)                           AS n_fraud,
       ROUND(AVG(isFraud) * 100, 3)           AS fraud_rate_pct
FROM raw_transaction
WHERE TransactionAmt > 0
GROUP BY day_index
ORDER BY day_index;

-- name: q07_device_join
-- Inner join: fraud rate by device type for transactions that have an identity record.
SELECT COALESCE(i.DeviceType, 'unknown') AS device_type,
       COUNT(*)                          AS n_transactions,
       ROUND(AVG(t.isFraud) * 100, 3)    AS fraud_rate_pct
FROM raw_transaction t
JOIN raw_identity i ON i.TransactionID = t.TransactionID
GROUP BY device_type
ORDER BY n_transactions DESC;

-- name: q08_email_domain_support
-- HAVING clause enforces a minimum support so rates are not driven by tiny groups.
SELECT COALESCE(P_emaildomain, 'missing') AS purchaser_email_domain,
       COUNT(*)                           AS n_transactions,
       ROUND(AVG(isFraud) * 100, 3)       AS fraud_rate_pct
FROM raw_transaction
GROUP BY purchaser_email_domain
HAVING COUNT(*) >= 5000
ORDER BY fraud_rate_pct DESC;

-- name: q09_entity_overlap
-- Entity overlap diagnostic: share of late-period transactions whose card1 value also appears early.
-- Used to justify excluding card1 (an entity identifier) from the candidate model.
WITH early AS (SELECT DISTINCT card1 FROM raw_transaction WHERE TransactionDT < 86400 * 100),
     late  AS (SELECT card1, isFraud FROM raw_transaction WHERE TransactionDT >= 86400 * 150)
SELECT COUNT(*)                                                       AS late_transactions,
       SUM(CASE WHEN e.card1 IS NOT NULL THEN 1 ELSE 0 END)           AS late_with_card1_seen_early,
       ROUND(100.0 * SUM(CASE WHEN e.card1 IS NOT NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_overlap
FROM late l
LEFT JOIN early e ON e.card1 = l.card1;
