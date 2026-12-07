# Data Dictionary

Producer: Vesta Corporation (IEEE-CIS Fraud Detection). Many fields are masked by the producer; descriptions are those the producer published, and where the meaning is undisclosed this is stated.

| Field | Source | Type | Description | Role |
|---|---|---|---|---|
| TransactionID | both | integer key | Unique transaction identifier; primary key of raw_transaction, foreign key of raw_identity | key (not a model feature) |
| isFraud | transaction | binary label | 1 = transaction later confirmed fraudulent, 0 = otherwise | target |
| TransactionDT | transaction | integer seconds | Time offset from an undisclosed reference instant (not a calendar date) | used to derive day / hour / weekday of cycle; raw value not a feature |
| TransactionAmt | transaction | float | Payment amount (documented by the producer as US dollars) | feature; also loss proxy in value analysis |
| ProductCD | transaction | categorical | Product code of the transaction (W, C, H, R, S; meaning not disclosed) | feature |
| card1 | transaction | categorical/numeric | Card identifier-like numeric code (13,553 distinct values) | excluded (entity identifier) |
| card2 | transaction | categorical/numeric | Card numeric code (masked) | feature |
| card3 | transaction | categorical/numeric | Card numeric code (masked) | feature |
| card4 | transaction | categorical/numeric | Card network (visa, mastercard, american express, discover) | feature |
| card5 | transaction | categorical/numeric | Card numeric code (masked) | feature |
| card6 | transaction | categorical/numeric | Card type (credit, debit, other) | feature |
| addr1 | transaction | numeric code | Billing region code (masked) | feature |
| addr2 | transaction | numeric code | Billing country code (masked) | feature |
| dist1 | transaction | float | Distance-type measure (masked) | feature |
| dist2 | transaction | float | Distance-type measure (masked) | feature |
| P_emaildomain | transaction | text | Purchaser email domain | mapped to p_email_family |
| R_emaildomain | transaction | text | Recipient email domain | mapped to r_email_family |
| C1 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| C2 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| C3 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| C4 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| C5 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| C6 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| C7 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| C8 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| C9 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| C10 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| C11 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| C12 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| C13 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| C14 | transaction | count (masked) | Counting feature, e.g. how many addresses are associated with the payment card; exact meaning masked by producer | feature |
| D1 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D2 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D3 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D4 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D5 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D6 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D7 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D8 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D9 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D10 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D11 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D12 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D13 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D14 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| D15 | transaction | timedelta (masked) | Time-delta feature, e.g. days between previous transactions; exact meaning masked by producer | feature |
| M1 | transaction | flag | Match flag (e.g. names on card and address match); T/F, except M4 with labels M0/M1/M2 | feature (M4 categorical) |
| M2 | transaction | flag | Match flag (e.g. names on card and address match); T/F, except M4 with labels M0/M1/M2 | feature (M4 categorical) |
| M3 | transaction | flag | Match flag (e.g. names on card and address match); T/F, except M4 with labels M0/M1/M2 | feature (M4 categorical) |
| M4 | transaction | flag | Match flag (e.g. names on card and address match); T/F, except M4 with labels M0/M1/M2 | feature (M4 categorical) |
| M5 | transaction | flag | Match flag (e.g. names on card and address match); T/F, except M4 with labels M0/M1/M2 | feature (M4 categorical) |
| M6 | transaction | flag | Match flag (e.g. names on card and address match); T/F, except M4 with labels M0/M1/M2 | feature (M4 categorical) |
| M7 | transaction | flag | Match flag (e.g. names on card and address match); T/F, except M4 with labels M0/M1/M2 | feature (M4 categorical) |
| M8 | transaction | flag | Match flag (e.g. names on card and address match); T/F, except M4 with labels M0/M1/M2 | feature (M4 categorical) |
| M9 | transaction | flag | Match flag (e.g. names on card and address match); T/F, except M4 with labels M0/M1/M2 | feature (M4 categorical) |
| V1-V339 | transaction | float (masked) | Vesta-engineered features; audited for missingness (mean 43% missing) but NOT loaded or modelled | not used |
| id_01 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_02 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_03 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_04 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_05 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_06 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_07 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_08 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_09 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_10 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_11 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_12 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_13 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_14 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_15 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_16 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_17 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_18 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_19 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_20 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_21 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_22 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_23 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_24 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_25 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_26 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_27 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_28 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_29 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_30 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_31 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_32 | identity | numeric | Identity / network / device attribute (masked by producer) | feature |
| id_33 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_34 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_35 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_36 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_37 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| id_38 | identity | categorical | Identity / network / device attribute (masked by producer) | feature |
| DeviceType | identity | categorical | desktop or mobile | feature (device_type) |
| DeviceInfo | identity | text | Raw device string (1,786 distinct values) | mapped to device_family |
| has_identity | derived | derived | 1 if an identity record exists for the transaction (derived by LEFT JOIN) | feature |
| n_identity_fields | derived | derived | Number of populated identity fields | feature |
| day | derived | derived | Day index = TransactionDT // 86400 | feature |
| hour_of_cycle | derived | derived | (TransactionDT // 3600) mod 24; cycle position, not clock time | feature |
| weekday_of_cycle | derived | derived | (day) mod 7; cycle position | feature |
| log_amt | derived | derived | log(1 + TransactionAmt) | feature |
| amt_has_cents / amt_decimal_digits | derived | derived | Amount decimal-pattern descriptors | feature |
| p_email_family / r_email_family | derived | derived | Provider family of email domains (gmail, yahoo, microsoft, apple, aol, anonymous, protonmail, us_isp, other, missing) | feature |
| email_mismatch | derived | derived | 1 if purchaser and recipient domains both exist and differ | feature |
| os_family / browser_family / device_family | derived | derived | Parsed from id_30 / id_31 / DeviceInfo | feature |
| screen_pixels | derived | derived | Width x height from id_33 | feature |
| n_missing_D | derived | derived | Count of missing D fields | feature |
