# Proposed randomised experiment

This is a design only. No live experiment is run.

## Question
Does ordering the daily review queue by the best model find more confirmed fraud per review than ordering it by the baseline, at the same capacity and without more friction for legitimate customers?

## Hypotheses
The null hypothesis is that the share of reviewed items that are confirmed fraud is the same in both queues. The alternative is that it is higher in the model queue.

## Design
The treatment queue is ordered by the best model score. The control queue is ordered by the baseline segment-rate score. The unit of randomisation is the analyst shift, which is one analyst on one day, in a crossover design where analysts alternate arms across days. Allocation is blocked by weekday and hidden from reviewers. Both arms run at the same time and review the same daily quota, so they differ only in which transactions fill it.

## Outcomes
The main outcome is confirmed fraud found per 100 reviews. Secondary outcomes are fraud value caught per day, review time per item and an estimate of the fraud that neither queue surfaced, taken from a small random audit sample of unreviewed items. The guardrail is that no group's false-positive rate may exceed twice the overall rate.

## Sample size
The calculation uses a two-sided significance level of 0.05 and a power of 0.80. It assumes 25 reviews per shift and a correlation within a shift of 0.02, and both should be replaced with pilot values. Because gains seen on test days rarely survive deployment in full, the plan is sized for the full, half and quarter of the observed gain. The results are in `reports/tables/ab_test_sample_size.csv`. The smallest scenario needs 342 reviews per arm, which is 14 analyst shifts, and a minimum of four weeks.

## Confounders
Analyst skill and fatigue are handled by the crossover. Weekday effects and busy days are handled by blocking. Drift in fraud tactics is handled by running both arms at once. Contamination between analysts is limited by independent queues. Label delay is handled by fixing a labelling window of about 60 days before the analysis and reporting provisional and final results.

## Ethical safeguards
Human review only, and no automatic declines in either arm. No new personal data are collected. A stopping rule is registered in advance for any breach of the guardrail or sign of harm. Reviewers and customers are not told which arm a payment belongs to. Results go to the compliance office before any rollout decision.
