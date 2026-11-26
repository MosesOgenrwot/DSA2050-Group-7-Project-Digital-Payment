# Dataset and Source Register

| # | Source | Original producer | Access route | Licence / terms | Used for |
|---|---|---|---|---|---|
| 1 | `train_transaction.csv` | Vesta Corporation, released via IEEE-CIS Fraud Detection | Kaggle competition page (login and acceptance of the competition rules required) | Governed by the competition rules; for use under those rules and for this course; not redistributed | Primary fact table |
| 2 | `train_identity.csv` | Vesta Corporation, same release | same | same | Reference table joined on `TransactionID` |

**Verification record (from notebook 01, `reports/tables/raw_manifest.csv`)**

| File | Size (MB) | Data rows | Columns | SHA-256 |
|---|---|---|---|---|
| train_transaction.csv | 683.35 | 590,540 | 394 | 3a5c83ab6b3cc13dcabe5ffa9f522307fd5f7f7b6e6f6a60c32284ca6283d642 |
| train_identity.csv | 26.53 | 144,233 | 41 | b63c725d8377be90a995268d97f347c17d456b95db45807adcf9f59cd603c37c |

## Requirement check

* At least 10,000 records and 8 meaningful fields after integration: met (590,540 rows; more than 100 analysed fields).
* At least two source tables and one documented SQL join with row-count validation: met (see `sql/queries.sql` and `reports/tables/join_validation.csv`).
* Dataset platform vs original producer: Kaggle is cited as host only; the producer is Vesta Corporation / IEEE-CIS.
* Files not used: `test_transaction.csv`, `test_identity.csv` and `sample_submission.csv` (no labels; competition scoring files).
* Not used by design: the ULB credit-card fraud dataset considered during source selection (no shared key, PCA-masked features, different population; see the Week 1 feasibility note in the final report).

**Citation (to be completed with the access date by the group):** Vesta Corporation / IEEE Computational Intelligence Society (2019). IEEE-CIS Fraud Detection. Kaggle competition data. https://www.kaggle.com/competitions/ieee-fraud-detection
