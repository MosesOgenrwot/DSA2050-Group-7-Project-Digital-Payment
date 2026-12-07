# Cleaning decisions log

The table is generated from `reports/tables/cleaning_decisions_log.csv`. The row count is 590,540 before and after cleaning, because no rows are removed. No rule reads the fraud label.

| Rule | What it does | Rows affected | Rows after |
|---|---|---|---|
| R0 | Join transactions to identity records on TransactionID with a left join. | 0 | 590,540 |
| R1 | Drop rows with a duplicate TransactionID. None exist. | 0 | 590,540 |
| R2 | Drop rows with an amount of zero or less. None exist. | 0 | 590,540 |
| R3 | Keep amount outliers and apply a log transform instead of removing them. | 0 | 590,540 |
| R4 | Merge two near-empty card type levels into one other level and make missing values an explicit category. | 45 | 590,540 |
| R5 | Group email domains into provider families and flag purchaser and recipient domains that differ. | 496,084 | 590,540 |
| R6 | Reduce operating system, browser and device strings to a few families and read screen size from the resolution. | 144,233 | 590,540 |
| R7 | Convert match flags M1 to M3 and M5 to M9 from T and F to 1 and 0, and keep M4 as a category because it holds M0, M1 and M2. | 435,665 | 590,540 |
| R8 | Derive day, hour of cycle, weekday of cycle, log amount and amount decimal descriptors. | 590,540 | 590,540 |
| R9 | Leave missing values in place and do not impute them. | 0 | 590,540 |
| R10 | Keep TransactionID, raw TransactionDT and card1 out of the model features. | 0 | 590,540 |
