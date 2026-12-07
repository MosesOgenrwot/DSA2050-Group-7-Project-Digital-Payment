"""Regenerate the documents that quote results, so they stay in step with the latest run.

Reads   reports/tables/*.csv
Writes  docs/model_card.md, docs/cleaning_decisions_log.md and the results block in README.md
Run     python tools/update_docs.py
"""
import re
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
T = lambda n, **k: pd.read_csv(ROOT / "reports" / "tables" / f"{n}.csv", **k)
pct = lambda v, d=1: f"{100*v:.{d}f}%"
cmp_ = T("model_comparison"); tg = T("model_targets"); champ = cmp_[cmp_.is_champion].iloc[0]; tune = T("model_tuning")
split = T("split_design"); man = T("raw_manifest"); q4 = T("sql_q04_fraud_by_identity_presence")
N = int(q4.n_transactions.sum()); K = int(q4.n_fraud.sum())
met = int(tg[(tg.model == champ.model) & tg.met].shape[0]); total = int(tg[tg.model == champ.model].shape[0])

# ---------- model card ----------
rows = "\n".join(f"| {r.model} | {r.family} | {r.roc_auc:.3f} | {r.pr_auc:.3f} | {pct(r.hi_acc_accuracy, 2)} | {pct(r.precision_at_2pct)} | {pct(r.recall_at_2pct)} | {pct(r.value_capture_at_2pct)} |" for r in cmp_.itertuples())
trows = "\n".join(f"| {r.metric} | {r.target:g} | {r.value:.3f} | {'met' if r.met else 'not met'} |" for r in tg[tg.model == champ.model].itertuples())
card = f"""# Model card

## Summary
The best model is {champ.model.lower()}. It scores payments from {N:,} labelled transactions, of which {K:,} are fraud, and it is used to order a daily review queue for human reviewers. It was chosen because it had the highest PR-AUC on the validation days among the learned models. It is not an automatic decision maker and it never declines a payment.

## Data and split
The training rows come from days 1 to 105, validation rows from days 113 to 141 and test rows from days 149 to 182. Seven-day gaps separate the periods. The split table is in `reports/tables/split_design.csv`.

## Models compared
Six models were trained on the same split. Accuracy is shown at the threshold that maximises validation accuracy. Precision, recall and value are for a daily review of the top 2% of payments.

| Model | Type | ROC-AUC | PR-AUC | Accuracy | Precision at 2% | Recall at 2% | Fraud value caught at 2% |
|---|---|---|---|---|---|---|---|
{rows}

Predicting every payment as legitimate scores an accuracy of {pct(champ.majority_accuracy, 2)}, so accuracy alone is a weak measure. The ranking measures and the capacity metrics carry more information.

## Acceptance targets for the best model
Targets were fixed in `src/config.py` before any model was fitted.

| Metric | Target | Test value | Result |
|---|---|---|---|
{trows}

The best model meets {met} of {total} targets. ROC-AUC has a 95% interval from {champ.roc_ci_low:.3f} to {champ.roc_ci_high:.3f}, and PR-AUC has one from {champ.pr_ci_low:.3f} to {champ.pr_ci_high:.3f}. Both come from resampling whole days.

## Tuning
The best model was tuned on validation days over {len(tune)} settings of tree size, learning rate and regularisation. The settings and their validation PR-AUC are in `reports/tables/model_tuning.csv`.

## Intended use
The model is meant to rank transactions for review by trained analysts when review capacity is fixed. It should be used with a daily quota, with human review, and with the monitoring plan in the report.

## Limits
The strongest models use masked fields whose availability at decision time cannot be checked. Removing them lowers performance a great deal. Labels may arrive late, the time field gives cycle positions and not clock times, and all results come from one window of 182 days. Differences between customer groups are associations and not evidence of intent. The model must not be used for real fraud or customer decisions without a randomised trial and a review of group-level false alerts.

## Retraining
Run notebooks 01 to 06 in order, then `python tools/update_docs.py` and `python app/scripts/refresh_app.py`. The web app then shows the new results.
"""
(ROOT / "docs" / "model_card.md").write_text(card)

# ---------- cleaning log with plain wording ----------
PLAIN = {
 "R0": "Join transactions to identity records on TransactionID with a left join.",
 "R1": "Drop rows with a duplicate TransactionID. None exist.",
 "R2": "Drop rows with an amount of zero or less. None exist.",
 "R3": "Keep amount outliers and apply a log transform instead of removing them.",
 "R4": "Merge two near-empty card type levels into one other level and make missing values an explicit category.",
 "R5": "Group email domains into provider families and flag purchaser and recipient domains that differ.",
 "R6": "Reduce operating system, browser and device strings to a few families and read screen size from the resolution.",
 "R7": "Convert match flags M1 to M3 and M5 to M9 from T and F to 1 and 0, and keep M4 as a category because it holds M0, M1 and M2.",
 "R8": "Derive day, hour of cycle, weekday of cycle, log amount and amount decimal descriptors.",
 "R9": "Leave missing values in place and do not impute them.",
 "R10": "Keep TransactionID, raw TransactionDT and card1 out of the model features.",
}
log = T("cleaning_decisions_log")
body = "\n".join(f"| {r.rule} | {PLAIN.get(r.rule, r.description)} | {int(r.rows_affected):,} | {int(r.rows_after):,} |" for r in log.itertuples())
(ROOT / "docs" / "cleaning_decisions_log.md").write_text(f"""# Cleaning decisions log

The table is generated from `reports/tables/cleaning_decisions_log.csv`. The row count is {int(log.rows_before.iloc[0]):,} before and after cleaning, because no rows are removed. No rule reads the fraud label.

| Rule | What it does | Rows affected | Rows after |
|---|---|---|---|
{body}
""")

# ---------- README results block ----------
block = f"""The best model is {champ.model.lower()}. On the last 34 days, which no model saw during training, it reaches a ROC-AUC of {champ.roc_auc:.3f}, a PR-AUC of {champ.pr_auc:.3f} and an accuracy of {pct(champ.hi_acc_accuracy, 2)}. When the top 2% of each day is reviewed, {pct(champ.precision_at_2pct)} of the reviewed payments are fraud, against a base rate of {pct(K/N)}, and {pct(champ.recall_at_2pct)} of all fraud is found. It meets {met} of {total} acceptance targets. A rule that calls every payment legitimate scores an accuracy of {pct(champ.majority_accuracy, 2)}, so the ranking measures matter more than accuracy."""
rd = (ROOT / "README.md").read_text()
rd = re.sub(r"<!-- RESULTS:START -->.*?<!-- RESULTS:END -->", f"<!-- RESULTS:START -->\n{block}\n<!-- RESULTS:END -->", rd, flags=re.S)
(ROOT / "README.md").write_text(rd)
print("docs updated for", champ.model)
