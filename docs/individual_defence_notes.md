# Individual Defence Preparation Notes

These notes are written from how the analysis actually went. Each member should be able to answer every question in the shared section and their own section in their own words. Run the notebooks yourself before the oral defence.

## Shared: the story in 60 seconds
A review team can inspect about 2% of the day's transactions. We ordered the day's transactions by a model and compared it with a transparent baseline and two simple rules on 34 later, unseen days. The candidate found fraud in 65.1% of reviewed items (baseline 19.8%, amount-first 4.9%, random 3.6%). We then showed that the choice of objective (cases versus money), the evaluation design, and one undisclosed feature family change the conclusions.

## Shared questions
1. **Why not report accuracy?** Fraud is 3.5% of transactions, so predicting "legitimate" always scores 96.5%. We use PR-AUC and precision, recall and value at a fixed daily review quota.
2. **Why a daily quota rather than a threshold?** A fixed validation threshold meant to flag 2% flagged 1.78% overall, with weekly rates from 1.57% to 2.10%. A quota keeps reviewer workload constant.
3. **What would make you distrust the headline numbers?** The masked C and D fields: without them PR-AUC falls from 0.501 to 0.287. We cannot verify they are available at decision time. Also one 34-day window, label delay and assumed loss and review-cost values.
4. **What did you assume and test?** A1 (risk rises with amount): rejected, U-shaped. A2 (missing identity uninformative): rejected, risk ratio 3.75. A3 (stable rate): rejected, 2.5% in the first 30 days versus 3.8% later.
5. **Is this causal?** No. Every finding is an association; product, email, device and card type are proxies for customer and checkout mix.

## Moses Ogenrwot (673380) Project lead: framing, ethics, experiment, recommendations
* **Why this decision problem?** Option 10 asks which transactions merit investigation; the real constraint is reviewer capacity, so ranking under a quota is the decision.
* **Why was ULB dropped?** One table, PCA-masked features, different population and time base, no shared key. Joining them would have been a union, not a relational integration.
* **Explain the A/B design.** Unit is the analyst-shift in a crossover, blocked by weekday, arms concurrent, human review only. Primary outcome: confirmed fraud per 100 reviews. Sizing uses 25%, 50% and 100% of the observed precision gain because test gains rarely survive deployment; 25% retention needs about 342 reviews per arm. Shift size (25) and intra-shift correlation (0.02) are assumptions.
* **Ethics.** The model orders a queue; it never declines. Groups above twice the overall false-positive rate (for example product C at 3.9% against 0.73% overall; credit cards, identity-present and mobile) are monitored. The guardrail is illustrative, not a legal standard.
* **Recommendations.** Quota-based model ordering; decide the objective; a lane for product W and no-identity (recall 6.8% and 7.9%); verify C and D availability; time-ordered validation only.

## Sylvia Kaguuku (672060) Data engineer: acquisition, SQL, quality
* **Describe the join.** `raw_transaction.TransactionID` is the unique primary key; `raw_identity.TransactionID` is a foreign key with 0..1 rows per transaction. Inner join 144,233; unmatched 446,307; orphans 0; LEFT JOIN preserves 590,540 rows. The SQLite foreign key is not enforced on bulk load, so we verify it with an anti-join.
* **Why LEFT JOIN?** We keep transactions without identity data because the absence is itself informative (2.09% fraud without a record versus 7.85% with).
* **What exclusions did you make?** None: duplicate keys 0, non-positive amounts 0, orphans 0. Before and after counts are both 590,540. Outliers are transformed (log1p), not removed.
* **What did the audit catch?** M4 holds M0/M1/M2 rather than T/F. Our first mapping emptied it, and the model failed on an all-missing column. We fixed the rule and re-ran everything.
* **Why no imputation?** Missingness is structural and informative, and gradient-boosted trees handle it natively.
* **Why was card1 excluded?** 98.4% of late-period transactions share a card1 value with early ones, so it behaves as an entity identifier. Adding it changed PR-AUC only from 0.501 to 0.504, so exclusion costs nothing.

## Susan Wanjiru (673011) Analyst: EDA, sampling, uncertainty
* **What is a bootstrap interval and why day-clustered?** Resampling gives a distribution for a statistic. Transactions within a day are correlated, so resampling whole days widened the overall-rate interval from 0.09 to 0.32 percentage points (3.5 times).
* **How did you challenge an assumption?** A1: the lowest amount decile has 5.59% fraud, decile 4 has 1.94% and the highest 5.09%.
* **Sampling comparison.** Simple random, stratified and fraud-enriched with weights, 300 replications. At 1% the huawei-segment relative error is 39%, 39% and 27%. Stratifying on product and identity gave no material gain here.
* **Observation versus inference.** Example: 7.85% versus 2.09% is an observation; "identity data cause fraud" is not supported; identity coverage reflects the capture pipeline.
* **What surprised you?** Purchaser/recipient email mismatch is not a red flag (2.9% versus 9.3% when domains match).

## Rachel Momita (665601) Modelling and evaluation: baseline, candidate, leakage, reproducibility
* **Defend the baseline.** A smoothed fraud rate by product x card type x identity coverage x device type, fitted on train only. It is transparent and gives about 5.7x lift over random at 2%, so the candidate must beat something real.
* **Defend the split.** EDA showed drift, so we train on days 1 to 105, validate on 113 to 141 and test on 149 to 182, with 7-day gaps. A random split reports PR-AUC 0.692 against 0.501, an optimism of 0.19.
* **Leakage controls.** No TransactionID or raw time, no card1, encodings and baseline fitted on train only, boosting rounds chosen on validation only, no cleaning rule reads the label.
* **Why gradient boosting?** Mixed types, heavy missingness and interactions suit trees; the candidate reaches PR-AUC 0.501 versus 0.107, difference 0.394 (95% day-clustered CI 0.367 to 0.424).
* **Value versus precision.** Amount-first catches 23.1% of fraud value at 4.9% precision; probability ordering catches 25.0% at 65.1%; expected-loss ordering (p x amount) catches 48.5% at 40.7%. Net value was still rising at 5% capacity for every review cost tried.
* **Failure cases.** Product W recall 6.8% and no-identity recall 7.9% (about 63% to 64% of missed fraud); daily precision ranges from 31.8% to 100% and tracks the day's fraud rate (Spearman 0.76).
* **How do you reproduce it?** Follow the README; seeds are fixed (SEED = 2050); about 12 minutes for notebook 03 on one core.

## Extension questions (notebook 04; shared, with Rachel Momita (665601) and Moses Ogenrwot (673380) as leads)
1. **What are the history features and why are they leakage-safe?** Seven features per card-address entity (card1, card2, card3, card5, addr1): prior transaction count, seconds since the previous one, mean prior amount, amount ratio, transactions in the last 24 hours, and the entity's past fraud count and rate. Only rows with a strictly earlier time are used, and fraud labels only if the earlier transaction is at least 30 days old (label delay). A brute-force reference check on 150 rows found 0 mismatches.
2. **Did they replace the masked C and D fields?** No. Without C and D, PR-AUC is 0.287; with our history features it is 0.304, recovering 8% of the gap to 0.501. Added to all features they lift PR-AUC to 0.544 and precision at 2% to 68.6%. The C/D availability caveat stands.
3. **Is the model calibrated, and does it matter?** The raw scores are close (mean predicted 0.032 versus observed 0.035; Brier 0.0229). Isotonic calibration did not help (Brier 0.0232) and expected-loss value capture stayed at 48.5%.
4. **Where is the best review capacity?** With the loss proxy and an assumed review cost of 5, net value per day peaks at 15% capacity for both orderings (expected-loss order 10,477 per day against 9,058); at a review cost of 25 both peak at 5%; at a review cost of 1 the optimum is at the 30% grid edge. Expected-loss ordering is best at every optimum.
5. **How stable is the result over time?** Five rolling-origin windows (origins at days 70, 91, 112, 133, 147; 7-day gap; 28 test days): candidate precision at 2% from 62.9% to 75.4%, baseline from 17.0% to 21.5%, candidate ahead in 5 of 5; PR-AUC from 0.515 to 0.583. All windows come from the same 182 days, so this is stability within the period, not proof for future tactics.
