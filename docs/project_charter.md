# Project charter

Course DSA 2050 Data Science Methodology. Project: capacity-constrained triage of card payments. Option 10, digital payments anomaly and service reliability.

## Stakeholder and decision
The stakeholder is the payments operations and fraud review team of an online payment processor. Merchants, cardholders and the compliance office are affected by the decision. The team can review only a small, fixed share of transactions each day, so the decision is the order in which the day's payments are reviewed and the daily capacity the team should plan for.

## Unit of analysis
One payment transaction, observed over 182 days, with an optional linked device and network record.

## Research questions
1. Which transaction, card, email and device attributes are associated with confirmed fraud, and how certain are those associations?
2. Does a multivariate model order transactions better than a transparent rule on later, unseen days at a fixed daily review capacity?
3. What is the net value of different review capacities, and which customer groups carry the extra review burden?
4. How much do the conclusions depend on the evaluation design and on data that may not be available in production?

## Assumptions written before the analysis
We assumed that fraud risk rises with amount, that a missing identity record says nothing about fraud, and that the fraud rate is stable over time. We also assumed that the label isFraud is reliable, although labels may arrive late, and that the transaction amount is an acceptable stand-in for the loss avoided by catching a fraud. The exploratory work rejected the first three assumptions. The last two are listed as limitations.

## Success measure
The main measures are precision and fraud value caught at a fixed daily review quota, estimated on a later test period with intervals that resample whole days. Six models are compared against acceptance targets fixed in `src/config.py` before modelling: a ROC-AUC of at least 0.85, a PR-AUC of at least 0.40, an accuracy of at least 0.97, and a precision of at least 0.60 and a recall of at least 0.30 when the top 2% of each day is reviewed. Accuracy is reported next to the score of the rule that calls every payment legitimate, because only about 3.5% of payments are fraud.

## Scope
In scope are descriptive analysis, SQL integration of two tables, a transparent baseline, five further models, capacity-based evaluation, a subgroup audit, a design for a randomised experiment, a monitoring plan and a web app that shows the results. Out of scope are deployment, real-time scoring, automatic declines, causal claims and the competition test files.

## Ethical risks and safeguards
Re-identification is limited by using only the anonymised files, linking them to nothing else and keeping record-level data out of the repository. Unequal review burden is checked with a subgroup audit and a guardrail on false alerts. Automation bias is reduced because the models order a queue for human review and never decline a payment. Proxy discrimination through email provider, device or card type is treated as association and monitored. Over-claiming is limited by time-ordered tests, intervals that resample days and an explicit list of limits. The data licence is respected by not redistributing the files.

## Team
Moses Ogenrwot, student ID 673380, is the project lead. Susan Wanjiru, 673011, is the analyst. Sylvia Kaguuku, 672060, is the data engineer. Rachel Momita, 665601, leads modelling and evaluation. Repository: https://github.com/MosesOgenrwot/DSA2050-Group-7-Project-Digital-Payment
