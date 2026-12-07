# Interim findings memo

To the course instructor, from Group 7, on the exploratory findings, the uncertainty around them and the questions we revised.

## What the data show
The data hold 590,540 payments with a fraud rate of 3.50%, and about a quarter of them have an identity record. Fraud is far more common with an identity record than without one. Product C has the highest fraud rate and product W, which has most of the volume, has the lowest. Fraud is not steady in amount, since both the smallest and the largest amounts are riskier than the middle. The rate was lower in the first 30 days than later, and it peaks in a low-volume part of the daily cycle.

## How certain we are
Bootstrap intervals are narrow for large groups. Because payments on the same day are related, we resample whole days, which widens the intervals a good deal, and we use that form for the evaluation. A sampling experiment showed that a plain 1% sample is unreliable for rare groups, while a weighted fraud-enriched sample is much better.

## What we cannot conclude
All patterns are associations. Product, card type, email provider and device family stand in for customer and checkout mix. Identity coverage reflects how payments are captured and is not an effect of device data.

## Assumptions we rejected
Fraud risk does not rise steadily with amount, a missing identity record is informative, and the fraud rate is not stable over time.

## Revised questions and next steps
We will test only on later days with gaps, compare several models at a fixed daily capacity, add a value-based comparison because amount-based and probability-based orderings serve different goals, and audit the review burden for each group.
