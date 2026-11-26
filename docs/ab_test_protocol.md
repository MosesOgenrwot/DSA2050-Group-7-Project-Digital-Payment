# Proposed Randomised Experiment (design only; no live experiment is run)

## Question
Does ordering the daily review queue by the candidate model score, instead of the baseline segment-rate score, increase confirmed fraud found per review, without raising friction for legitimate customers?

## Hypotheses
* **H0:** the confirmed-fraud hit rate (precision) of reviewed items is equal in the treatment and control queues.
* **H1:** the hit rate is higher in the treatment queue.

## Design
| Element | Specification |
|---|---|
| Treatment | Queue ordered by candidate model score |
| Control | Queue ordered by baseline segment-rate score (current-practice proxy) |
| Unit of randomisation | **Analyst-shift** (analyst x day). Each shift receives one queue type; analysts alternate arms across days (crossover) to cancel analyst skill differences |
| What is reviewed | The same daily capacity (top 2% of the day's transactions) in both arms; the arms differ only in which transactions fill the quota |
| Allocation | Block-randomised by weekday so both arms see all weekday patterns; allocation concealed from reviewers |
| Duration | Computed from the planning table in `reports/tables/ab_test_sample_size.csv`; whole weeks only |

## Outcome measures
* **Primary:** confirmed fraud found per 100 reviews (hit rate).
* **Secondary:** confirmed-fraud value caught per day; review time per item; share of fraud in the day not surfaced by either queue (estimated from a small random audit sample of unreviewed items).
* **Guardrails:** flagged-legitimate rate overall and for each subgroup in the audit; no group's false-positive rate above twice the overall rate.

## Sample-size logic
Two-sided alpha 0.05, power 0.80, effect sized from the test-period precision difference. A design effect for clustering within analyst-shifts (assumed 25 reviews per shift, assumed intra-shift correlation 0.02) inflates the required reviews per arm. These two inputs are assumptions to be replaced with pilot values.

## Potential confounders and how the design handles them
| Confounder | Handling |
|---|---|
| Analyst skill and fatigue | Crossover across days; shift-level randomisation |
| Weekday, promotion days, volume spikes | Block randomisation by weekday; same quota in both arms |
| Fraud-campaign drift during the trial | Both arms run concurrently, never sequentially |
| Contamination (analysts sharing tips between arms) | Queues are independent; blind allocation; monitor review notes |
| Label delay (chargebacks arrive later) | Fix a labelling window (for example 60 days) before analysis; report provisional and final hit rates |

## Ethical safeguards
* Human review only: neither arm automatically declines a payment.
* Review items from both arms are logged with the same data-protection controls; no new personal data collected.
* Pre-registered stopping rule: stop early if the treatment arm's subgroup false-positive guardrail is breached, or if interim monitoring shows harm.
* Reviewers and customers are not told which arm a transaction belongs to; any customer contact follows the existing policy.
* Results are shared with the compliance function before any rollout decision.
