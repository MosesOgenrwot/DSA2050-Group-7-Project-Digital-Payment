# Contributions

Group 7, DSA 2050 Data Science Methodology. Repository: https://github.com/MosesOgenrwot/DSA2050-Group-7-Project-Digital-Payment

| Member | Student ID | Primary role | Main responsibilities | Second reader for |
|---|---|---|---|---|
| Moses Ogenrwot | 673380 | Project lead | Charter, research questions and assumptions, ethics and limitations, A/B-test design, recommendations and monitoring plan, putting the report together | Modelling and evaluation |
| Susan Wanjiru | 673011 | Analyst | Descriptive statistics, the exploratory charts, bootstrap and day-clustered intervals, sampling comparison, interim findings memo | Data quality |
| Sylvia Kaguuku | 672060 | Data engineer | Source register, database and keys, SQL queries and join checks, quality audit, cleaning rules and decisions log, data dictionary | Exploratory analysis |
| Rachel Momita | 665601 | Modelling and evaluation lead | Time-ordered split, baseline and candidate model, review-capacity metrics, subgroup audit, sensitivity runs, extensions, repository set-up and fresh-run check | Charter and ethics |

Shared work: the presentation (each member presents the part they led), proofreading, and the individual oral defence.

## Individual contribution notes

**Moses Ogenrwot (673380), Project lead.** I led the planning of the project and made sure every part matched the brief. I wrote the project charter, which sets out who the decision is for, the questions we ask and the assumptions we wrote down before looking at the data. I handled the ethics and limitations sections and designed the proposed A/B test, including how we would randomise, what we would measure and how we would protect customers. I also wrote the recommendations and the monitoring plan and put the final report together from everyone's sections. I can explain why we ordered the review queue by a daily quota and what each recommendation rests on.

**Susan Wanjiru (673011), Analyst.** I explored the data to understand what the fraud patterns look like. I produced the charts of fraud by amount, product, time of day, device and email provider, and I checked how sure we can be about each pattern using bootstrap confidence intervals. I tested our three starting assumptions and found that all three were wrong: fraud does not simply rise with amount, having an identity record matters a lot, and the fraud rate changed over time. I also compared different ways of taking a sample and wrote the interim findings memo. I can explain what a confidence interval means and why we resampled whole days instead of single transactions.

**Sylvia Kaguuku (672060), Data engineer.** I brought the two data files into a database and made sure they joined correctly. I wrote the SQL queries, including the join on TransactionID, and checked every row count so nothing was lost or duplicated. I audited the data quality (missing values, duplicates, data types and outliers), noticed that the M4 field holds different labels from the other flag fields, and wrote the cleaning rules and the decisions log. I also prepared the source register and the data dictionary. I can explain why we kept every row, why we did not fill in missing values, and how the join was checked.

**Rachel Momita (665601), Modelling and evaluation lead.** I built the two models we compare: a simple rule-based baseline and a gradient boosting model. I split the data by time, with gaps, so the models are tested on later days they have never seen, and I checked for leakage. I measured results at a fixed daily review capacity, worked out the value caught, audited results across customer groups, and ran the extra checks (random split, removing feature groups, calibration, rolling windows and our own history features). I also set up the repository so it can be re-run, and ran the notebooks. I can explain why we use precision at a fixed capacity instead of accuracy and what the C and D fields mean for our results.
