# Contributions

Group 7, DSA 2050 Data Science Methodology. Repository: https://github.com/MosesOgenrwot/DSA2050-Group-7-Project-Digital-Payment

## Roles

Moses Ogenrwot, student ID 673380, is the project lead. He wrote the charter, the research questions and the assumptions, the ethics and limitations, the design of the randomised trial, the recommendations and the monitoring plan, and he put the report together. Rachel Momita reads his work for the modelling content.

Susan Wanjiru, student ID 673011, is the analyst. She produced the descriptive statistics and the exploratory charts, the bootstrap and day-clustered intervals, the sampling comparison and the interim findings memo. Sylvia Kaguuku reads her work for data quality.

Sylvia Kaguuku, student ID 672060, is the data engineer. She wrote the source register, the database and keys, the SQL queries and join checks, the quality audit, the cleaning rules and decisions log, and the data dictionary. Susan Wanjiru reads her work for the exploratory analysis.

Rachel Momita, student ID 665601, leads modelling and evaluation. She built the time-ordered split, the six models and the tuning, the capacity metrics, the subgroup audit, the sensitivity runs, the automated tests and the repository set-up. Moses Ogenrwot reads her work for the charter and ethics.

All four members share the presentation, the proofreading and the individual oral defence, and each presents the part they led.

## Individual contribution notes

Moses Ogenrwot. I led the planning and made sure each part matched the brief. I wrote the project charter, which sets out who the decision is for, the questions we ask and the assumptions we wrote down before looking at the data. I handled the ethics and limitations and designed the proposed randomised trial, including how we would randomise, what we would measure and how we would protect customers. I also wrote the recommendations and the monitoring plan, and I put the final report together from everyone's sections. I can explain why we order the review queue by a daily quota and what each recommendation rests on.

Susan Wanjiru. I explored the data to understand what fraud looks like. I made the charts of fraud by amount, product, time, device and email provider, and I checked how sure we can be about each pattern with bootstrap intervals. I tested our three starting assumptions and found that all three were wrong. I also compared ways of taking a sample and wrote the interim findings memo. I can explain what a confidence interval means and why we resample whole days and not single payments.

Sylvia Kaguuku. I brought the two data files into a database and made sure they joined correctly. I wrote the SQL queries, including the join on TransactionID, and checked every row count so that nothing was lost or duplicated. I audited the data for missing values, duplicates, data types and outliers, noticed that field M4 uses different labels from the other flag fields, and wrote the cleaning rules and decisions log. I also prepared the source register and the data dictionary. I can explain why we kept every row, why we did not fill in missing values and how the join was checked.

Rachel Momita. I built the six models we compare, from a simple lookup baseline to boosted trees, and I tuned the best one on validation days. I split the data by time with gaps, checked for leakage, and measured results at a fixed daily review capacity. I also audited results across customer groups, ran the extra checks and wrote the automated tests. I can explain why we use precision at a fixed capacity and not accuracy alone, how the targets were set before modelling, and what the masked C and D fields mean for our results.

## AI assistance

See `docs/ai_assistance_declaration.md`.
