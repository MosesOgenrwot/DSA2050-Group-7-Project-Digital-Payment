# Dataset and source register

Two files from the IEEE-CIS Fraud Detection competition on Kaggle are used. Vesta Corporation produced the data and the competition rules govern their use. The files were accessed on 16 November 2026 after accepting the rules.

| File | Rows | Columns | Size in MB | SHA-256 |
|---|---|---|---|---|
| train_transaction.csv | 590,540 | 394 | 683.4 | 3a5c83ab6b3cc13dcabe5ffa9f522307fd5f7f7b6e6f6a60c32284ca6283d642 |
| train_identity.csv | 144,233 | 41 | 26.5 | b63c725d8377be90a995268d97f347c17d456b95db45807adcf9f59cd603c37c |

The transaction file is the fact table and holds the label isFraud. The identity file holds device and network details for some transactions. The files meet the brief because they hold well over 10,000 records and more than eight meaningful fields, they come from two tables, and a documented SQL join with row-count validation is in `sql/queries.sql`.

Kaggle is the host and not the producer, so the citation names Vesta Corporation and the IEEE Computational Intelligence Society. The competition test files and the sample submission are not used, because they carry no labels. The ULB credit card dataset was considered during source selection and dropped. It has a single table with masked components and a different population, so it shares no key with these files.

Citation: Vesta Corporation and IEEE Computational Intelligence Society, 2019. IEEE-CIS Fraud Detection, Kaggle competition data. https://www.kaggle.com/competitions/ieee-fraud-detection, accessed 16 November 2026.
