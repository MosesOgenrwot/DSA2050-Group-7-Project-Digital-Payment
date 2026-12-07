# Model card

## Summary
The best model is gradient boosting with history features. It scores payments from 590,540 labelled transactions, of which 20,663 are fraud, and it is used to order a daily review queue for human reviewers. It was chosen because it had the highest PR-AUC on the validation days among the learned models. It is not an automatic decision maker and it never declines a payment.

## Data and split
The training rows come from days 1 to 105, validation rows from days 113 to 141 and test rows from days 149 to 182. Seven-day gaps separate the periods. The split table is in `reports/tables/split_design.csv`.

## Models compared
Six models were trained on the same split. Accuracy is shown at the threshold that maximises validation accuracy. Precision, recall and value are for a daily review of the top 2% of payments.

| Model | Type | ROC-AUC | PR-AUC | Accuracy | Precision at 2% | Recall at 2% | Fraud value caught at 2% |
|---|---|---|---|---|---|---|---|
| Segment-rate baseline | Lookup table | 0.717 | 0.107 | 96.55% | 19.8% | 11.6% | 4.2% |
| Logistic regression | Linear | 0.864 | 0.370 | 96.85% | 53.4% | 31.2% | 20.9% |
| Random forest | Bagged trees | 0.891 | 0.474 | 97.11% | 61.4% | 35.8% | 21.2% |
| Neural network | Neural network | 0.877 | 0.452 | 97.12% | 60.8% | 35.5% | 25.5% |
| Gradient boosting | Boosted trees | 0.895 | 0.501 | 97.28% | 65.1% | 38.0% | 25.0% |
| Gradient boosting with history features | Boosted trees | 0.913 | 0.544 | 97.41% | 68.9% | 40.2% | 27.1% |

Predicting every payment as legitimate scores an accuracy of 96.55%, so accuracy alone is a weak measure. The ranking measures and the capacity metrics carry more information.

## Acceptance targets for the best model
Targets were fixed in `src/config.py` before any model was fitted.

| Metric | Target | Test value | Result |
|---|---|---|---|
| ROC-AUC | 0.85 | 0.913 | met |
| PR-AUC | 0.4 | 0.544 | met |
| Accuracy | 0.97 | 0.974 | met |
| Precision at 2% capacity | 0.6 | 0.689 | met |
| Recall at 2% capacity | 0.3 | 0.402 | met |

The best model meets 5 of 5 targets. ROC-AUC has a 95% interval from 0.907 to 0.919, and PR-AUC has one from 0.507 to 0.582. Both come from resampling whole days.

## Tuning
The best model was tuned on validation days over 4 settings of tree size, learning rate and regularisation. The settings and their validation PR-AUC are in `reports/tables/model_tuning.csv`.

## Intended use
The model is meant to rank transactions for review by trained analysts when review capacity is fixed. It should be used with a daily quota, with human review, and with the monitoring plan in the report.

## Limits
The strongest models use masked fields whose availability at decision time cannot be checked. Removing them lowers performance a great deal. Labels may arrive late, the time field gives cycle positions and not clock times, and all results come from one window of 182 days. Differences between customer groups are associations and not evidence of intent. The model must not be used for real fraud or customer decisions without a randomised trial and a review of group-level false alerts.

## Retraining
Run notebooks 01 to 06 in order, then `python tools/update_docs.py` and `python app/scripts/refresh_app.py`. The web app then shows the new results.
