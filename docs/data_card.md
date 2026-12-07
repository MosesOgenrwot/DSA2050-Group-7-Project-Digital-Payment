# Data card

## Source and licence
The data are the labelled training files of the IEEE-CIS Fraud Detection competition, produced by Vesta Corporation. The competition rules allow use for the competition and for this course, and they do not allow the dataset to be redistributed. The files are therefore kept out of the repository.

## Content
The transaction file holds 590,540 payments with 394 columns. Many columns are masked by the producer, namely the counting fields C, the time-delta fields D, the match flags M and 339 fields named V. The identity file holds 144,233 records with 41 columns, and only about a quarter of the payments have one. The label isFraud marks payments later confirmed as fraud.

## Known issues
Missing values are widespread and carry information. TransactionDT is an offset from an unknown start time, so it gives positions in a daily and weekly cycle and not clock times. Field M4 holds the labels M0, M1 and M2 and not true and false. The fraud rate was lower in the first 30 days than later. Labels may arrive late. Product, card and device fields are proxies for customer and checkout mix.

## Processing
The transaction and identity tables are joined with a left join, so no transaction is lost. No rows are removed. Amounts get a log transform, rare card types are merged, email domains and device strings are reduced to families, match flags are converted to numbers, and missing values are kept. Every rule is listed in `docs/cleaning_decisions_log.md`, and none of them reads the label. A before and after view of a few rows is on the data page of the web app.

## Use in this project
The labelled rows are split by time into training, validation and test periods with seven-day gaps. Identifiers and the raw time field are never used as model features.
