# Cleaning Decisions Log

Generated from `reports/tables/cleaning_decisions_log.csv` (notebook 01). Row counts before and after cleaning are identical (590,540): no rows were excluded. No rule reads the label `isFraud`.

| Rule | Description | Rows affected | Rows before | Rows after | Justification |
|---|---|---|---|---|---|
| R0 | LEFT JOIN transaction -> identity on TransactionID | 0 | 590,540 | 590,540 | Preserves every transaction; join is 0..1 so no fan-out (validated in section 3) |
| R1 | Exclude rows with duplicate TransactionID | 0 | 590,540 | 590,540 | No duplicates exist; nothing excluded |
| R2 | Exclude rows with TransactionAmt <= 0 | 0 | 590,540 | 590,540 | None found; amounts are strictly positive |
| R3 | Exclude statistical outliers in TransactionAmt | 0 | 590,540 | 590,540 | Tail values are legitimate high-value purchases and are relevant to loss; transformed (log1p), not removed |
| R4 | Collapse card6 levels 'charge card' and 'debit or credit' into 'other'; missing -> 'missing' | 45 | 590,540 | 590,540 | 45 rows in two near-empty levels; merged for stability, not excluded |
| R5 | Map email domains to provider families; flag purchaser/recipient mismatch | 496,084 | 590,540 | 590,540 | Hundreds of rare domains are collapsed so the model learns provider-level patterns, not single domains |
| R6 | Parse OS, browser and device families from id_30, id_31, DeviceInfo; screen pixels from id_33 | 144,233 | 590,540 | 590,540 | Free-text device strings (1,786 DeviceInfo values) are reduced to interpretable families |
| R7 | Convert M1-M3 and M5-M9 flags T/F -> 1/0; keep M4 (labels M0/M1/M2) as a categorical field | 435,665 | 590,540 | 590,540 | Numeric encoding for binary flags; M4 was found by the value-set audit to be non-binary; missing stays missing |
| R8 | Derive day, hour_of_cycle, weekday_of_cycle, log_amt, amount-decimal descriptors | 590,540 | 590,540 | 590,540 | Time axes are relative to an undisclosed reference instant, so they describe cycles, not calendar dates |
| R9 | Do not impute missing values | 0 | 590,540 | 590,540 | Missingness is informative; gradient-boosted trees handle it natively; imputing would hide the signal |
| R10 | Exclude TransactionID, raw TransactionDT and card1 from model features | 0 | 590,540 | 590,540 | ID and DT encode time; card1 is an entity identifier (leakage / generalisation risk, see notebook 03) |
