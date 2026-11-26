# Interim Findings Memo (Week 3)

**To:** Course instructor | **From:** Project group | **Re:** Exploratory findings, uncertainty and revised questions

## Observation (what the data show)
* 590,540 transactions, 3.50% fraud; 24.4% have an identity record.
* Fraud rate with an identity record 7.85% versus 2.09% without.
* Fraud rate by product: C 11.7%, H 4.8%, S 5.9%, R 3.8%, W 2.0% (W carries 74% of volume).
* Amount: U-shaped across deciles (5.6% lowest, 1.9% decile 4, 5.1% highest).
* Time: 2.5% in days 1 to 30, 3.8% afterwards; fraud peaks in the low-volume part of the daily cycle.

## Uncertainty (how far numbers could move)
* Percentile bootstrap intervals are narrow for large groups (for example the identity risk ratio 3.75, CI 3.65 to 3.85).
* A day-clustered bootstrap widens the overall-rate interval 3.5 times, because transactions within a day are correlated. Evaluation will use day-clustered resampling.
* Sampling designs (simple random, stratified, fraud-enriched) were compared over 300 replications: a plain 1% sample is unreliable for rare segments (relative error about 39% for the huawei device segment); fraud-enriched weighted sampling roughly cuts that to 27%.

## Causal inference (what we may not conclude)
All patterns are associations. Product, card type, email provider and device family are proxies for customer and checkout mix. Identity coverage reflects the capture pipeline, not a causal effect of device data.

## Assumptions challenged
A1 (risk rises with amount) rejected; A2 (missing identity uninformative) rejected; A3 (stable fraud rate) rejected.

## Revised questions and next steps
* Evaluate only on later days with gaps; compare a transparent baseline with one candidate at fixed daily capacity.
* Add value-based comparison because amount-based and probability-based orderings may serve different goals.
* Audit subgroup alert and false-positive rates.
