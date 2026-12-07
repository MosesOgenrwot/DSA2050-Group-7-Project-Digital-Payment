# Preparation notes for the individual defence

These notes follow how the analysis actually went. Each member should be able to answer the shared questions and the questions for their own part, in their own words. Run the notebooks yourself before the defence.

## The story in one minute

A review team can inspect about 2% of the day's payments. We ordered the day's payments with six models and compared them on 590,540 payments, testing on the last 34 days. The best model, gradient boosting with history features, finds fraud in 68.9% of the payments reviewed, against 3.6% for random review and 4.9% for largest amount first. We then showed that the choice of goal, the evaluation design and one family of masked fields change the conclusions.

## Questions for everyone

Why not report only accuracy? Only 3.5% of payments are fraud, so calling every payment legitimate scores 96.55%. The best model reaches 97.41%, which is a small gain, so we also report ROC-AUC, PR-AUC, precision and recall at a fixed daily capacity.

Which targets did you set and did you meet them? We fixed five targets before modelling: a ROC-AUC of 0.85, a PR-AUC of 0.40, an accuracy of 0.97, and a precision of 0.60 and a recall of 0.30 at 2% capacity. The best model meets 5 of 5, with a ROC-AUC of 0.913 and a PR-AUC of 0.544.

What would make you doubt the results? The strongest models rely on masked C and D fields. Without them the PR-AUC of gradient boosting falls from 0.501 to 0.287, and we cannot check that those fields exist at decision time. We also have one test window and an assumed loss and review cost.

Is any of this causal? No. Every pattern is an association, and the randomised trial is how a causal effect would be tested.

## Moses Ogenrwot, project lead

Why this decision problem? Option 10 asks which transactions merit investigation, and the real limit is reviewer capacity, so ranking under a quota is the decision.

Why was the ULB dataset dropped? It has one table, masked components and a different population, so it shares no key with the IEEE-CIS files. Combining them would have been stacking and not joining.

How does the trial work? The unit is the analyst shift, in a crossover blocked by weekday, with both arms running together and human review only. The main outcome is confirmed fraud per 100 reviews. For the cautious case the plan needs about 342 reviews per arm, or 14 analyst shifts, and at least four weeks.

What do you recommend? A daily quota ordered by the best model, expected-loss ordering when the aim is to protect money, a separate lane for product W and for payments with no device record, a check that the masked fields exist at decision time, and testing only on later days.

## Susan Wanjiru, analyst

What did the data reject? Fraud does not rise steadily with amount, since the lowest decile has a rate of 5.6%, the middle 1.9% and the highest 5.1%. A missing device record matters, with 7.85% fraud with one and 2.09% without. The rate also moved from 2.53% on days 1-30 to 3.78% later.

Why resample whole days? Payments on the same day are related, so row-level intervals are too narrow. Resampling days gives intervals that are honest about future periods.

What did the sampling experiment show? A plain 1% sample has a relative error of 39% for the huawei device group, and a weighted fraud-enriched sample brings it to 27%.

Which patterns hold on later days? All five. Product C is at 13.5%, mobile or Android at 11.9%, missing card or billing details at 11.9%, extreme amounts at 5.8% and hours 7 and 8 at 9.2%. A first-time card that can be identified is at 3.3%, so the third pattern is about missing details and not about new cards.

## Sylvia Kaguuku, data engineer

How was the join checked? TransactionID is the primary key of the transaction table and the foreign key of the identity table. 144,233 payments match, 446,307 have no device record, and 0 device records have no payment. A left join keeps all 590,540 rows.

Why were no rows removed? There are no duplicate keys, no non-positive amounts and no orphan records. Outliers are real tail values, so they are transformed and not trimmed.

What did the audit catch? Field M4 holds the labels M0, M1 and M2 and not true and false. A blanket mapping would have emptied it, so it is kept as a category.

Why keep missing values? They carry information, and boosted trees handle them directly. Filling them in would hide the signal.

## Rachel Momita, modelling and evaluation lead

Which models did you compare and why? A lookup baseline, logistic regression, a random forest, a neural network, gradient boosting and gradient boosting with history features. They cover simple, linear, bagged, neural and boosted methods on the same split.

How did you avoid leakage? No identifier or raw time field is a feature, the split has seven-day gaps, categories and the baseline are fitted on training rows only, thresholds and the best model are chosen on validation days, and the history features use only earlier rows and labels older than 30 days. A brute-force test confirms this.

What do the models score? In order of PR-AUC the learned models are gradient boosting with history features 0.544, gradient boosting 0.501, random forest 0.474, neural network 0.444, logistic regression 0.370. The baseline reaches 0.107.

How stable is it over time? In five rolling windows the best reference model has a precision at 2% capacity from 63% to 75%, against 17% to 22% for the baseline. A random split would overstate the PR-AUC at 0.692 against 0.501.

What are the blind spots? Recall is 6.8% for product W and 7.9% without a device record, and those groups hold 63% and 64% of the fraud the model misses.
