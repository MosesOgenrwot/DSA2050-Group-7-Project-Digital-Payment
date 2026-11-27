# Data access and licence notes

No data are stored in this repository. The two source files must be downloaded by each user.

## Sources

| File | Original producer | Where to obtain it |
|---|---|---|
| `train_transaction.csv` | Vesta Corporation (data released for the IEEE Computational Intelligence Society Fraud Detection competition) | Kaggle competition page: https://www.kaggle.com/competitions/ieee-fraud-detection/data |
| `train_identity.csv` | Vesta Corporation (same release) | same page |

Kaggle hosts the files; it is the distribution platform, not the data producer. Cite Vesta Corporation and the IEEE-CIS competition.

## Permitted access
1. Sign in to Kaggle and accept the competition rules on the competition page. Access to the files is conditional on accepting those rules.
2. Read the rules for the permitted uses of the data (the rules govern use and redistribution). Use the files only for the academic purpose of this course.
3. Download `ieee-fraud-detection.zip`, extract **only** `train_transaction.csv` and `train_identity.csv`, and place them in `data/raw/`.
4. The competition `test_*` files are not used because they contain no `isFraud` label.

## Do not commit
`data/raw/`, `data/processed/` and `data/preview/` are git-ignored. The data are anonymised by the producer, but the licence does not permit redistribution, so no record-level extract is published here.

## Derived files created by the notebooks (local only)
| File | Created by | Content |
|---|---|---|
| `data/processed/payments.sqlite` | notebook 01 | `raw_transaction` (subset of 76 columns) and `raw_identity` (all 41 columns) |
| `data/processed/analytic.pkl` | notebook 01 | Cleaned, joined analytic table (one row per transaction) |
| `data/processed/missing_all_columns.csv` | notebook 01 | Missingness for all 394 transaction columns |
| `data/preview/analytic_preview_15_rows.csv` | notebook 01 | 15-row preview for the instructor (Week 1 deliverable) |

## Citation
Vesta Corporation / IEEE Computational Intelligence Society. IEEE-CIS Fraud Detection (Kaggle competition data), 2019. Accessed 16 November 2026.
