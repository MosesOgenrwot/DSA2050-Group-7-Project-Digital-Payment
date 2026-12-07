# Data access and licence

No data are stored in this repository. Each user downloads the files.

The two files come from the IEEE-CIS Fraud Detection competition on Kaggle, produced by Vesta Corporation. Kaggle only hosts them, so cite Vesta Corporation and the competition.

To get the data, sign in to Kaggle, accept the competition rules, and download the competition archive. Extract only `train_transaction.csv` and `train_identity.csv` and place them in `data/raw/`. The test files have no labels and are not used. Read the rules for what is allowed, and use the files only for this course.

The folders `data/raw/`, `data/processed/` and `data/preview/` are ignored by git, and the licence does not allow the dataset to be redistributed.

Notebook 01 creates the derived files in `data/processed/`. They are `payments.sqlite`, which holds the transaction table with 55 curated columns and the identity table with all 41 columns, `analytic.pkl`, which holds the cleaned and joined table, and `missing_all_columns.csv`, which holds missing values for all 394 transaction columns. It also writes a 15-row preview for the instructor to `data/preview/`.
