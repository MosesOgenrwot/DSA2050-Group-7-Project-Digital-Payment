# Project Charter

**Course:** DSA 2050 Data Science Methodology | **Project:** Capacity-constrained review-queue triage for card-not-present payments (Option 10: digital payments anomaly and service reliability)

## 1. Stakeholder
The payments operations and fraud-review team of an online payment processor. Secondary stakeholders: merchants, cardholders (who bear friction from false alerts), and compliance/privacy officers.

## 2. Decision
Each day the team can manually review only a small, fixed share of transactions. **Decision:** in what order should the day's transactions be presented to reviewers, and how many should be reviewed (the staffing level)?

## 3. Unit of analysis
One payment transaction (`TransactionID`), observed over a 182-day window, with an optional linked device/network identity record.

## 4. Research questions
1. **RQ1 (Describe).** Which observable transaction, card, email and device attributes are associated with confirmed fraud, and how uncertain are those associations?
2. **RQ2 (Rank).** Does a multivariate model order transactions better than a transparent segment-rate rule when evaluated on later, unseen days at a fixed daily review capacity?
3. **RQ3 (Value and equity).** What is the net value of different review capacities, and which customer groups bear the extra review burden?
4. **RQ4 (Robustness).** How much do conclusions depend on the evaluation design (random vs time-ordered split) and on data-capture pathways (identity/device fields, masked C/D fields)?

## 5. Assumptions recorded before analysis
| ID | Assumption | Status after EDA (notebook 02) |
|---|---|---|
| A1 | Fraud risk rises with transaction amount | Tested; reported in the final report |
| A2 | A missing identity record carries no information about fraud | Tested; reported in the final report |
| A3 | The fraud rate is stable across the observation window | Tested; reported in the final report |
| A4 | `isFraud` is a reliable label (chargebacks and confirmed reports), although labels may lag | Not testable here; listed as a limitation |
| A5 | Transaction amount is an acceptable proxy for the loss avoided by catching a fraud | Used for comparison only; varied in sensitivity analysis |

## 6. Success measure
Primary: **precision and fraud-value capture at a fixed daily review capacity (top 2% of each day, with 0.5% to 5% examined)**, estimated on a held-out later period with day-clustered bootstrap intervals. Secondary: PR-AUC, net value under review costs of 1 to 25 per item, subgroup alert and false-positive rates. Accuracy is not used because the fraud rate is about 3.5%.

## 7. Scope
In scope: descriptive analysis, SQL integration of two tables, a transparent baseline, one candidate model, capacity-based evaluation, subgroup audit, a design-only A/B protocol, a monitoring plan.
Out of scope: live deployment, real-time scoring infrastructure, automatic declines, causal claims about why fraud occurs, use of the competition test files, any attempt to identify individuals.

## 8. Ethical risks and safeguards
| Risk | Safeguard |
|---|---|
| Re-identification of anonymised records | Use only the anonymised files; no linkage to outside data; no record-level data in the repository |
| Unequal review burden on customer groups (provider, device, card type) | Subgroup audit of alert and false-positive rates; guardrail on group false-positive ratio; human review only |
| Automation bias (reviewers trusting a score) | Model orders a queue for human review; it does not decline payments |
| Proxy discrimination through device or email provider | Report as association; do not treat as cause; recommend periodic fairness review |
| Over-claiming from one window | Time-ordered test, day-clustered intervals, explicit limitations |
| Licence breach | Data not redistributed; citation to the original producer |

## 9. Team roles
| Member | Student ID | Role |
|---|---|---|
| Moses Ogenrwot | 673380 | Project lead: framing, ethics, experiment design and recommendations |
| Susan Wanjiru | 673011 | Analyst: exploratory analysis, sampling and uncertainty |
| Sylvia Kaguuku | 672060 | Data engineer: acquisition, SQL and data quality |
| Rachel Momita | 665601 | Modelling and evaluation lead; reproducibility |

Repository: https://github.com/MosesOgenrwot/DSA2050-Group-7-Project-Digital-Payment. Details are in `CONTRIBUTIONS.md`.
