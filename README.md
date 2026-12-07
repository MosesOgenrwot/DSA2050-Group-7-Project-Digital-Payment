# Which Payments Should Be Reviewed First?

Capacity-constrained triage of card payments. DSA 2050 Data Science Methodology, Option 10: digital payments anomaly and service reliability. Group 7, School of Science and Technology, USIU-Africa.

## What this project does

A payments operations team can review only a small share of card transactions each day. The project asks which transaction patterns merit investigation, in what order the day's payments should be reviewed, and how many reviews the team should plan for. It follows the course brief from problem framing through data acquisition, SQL integration, quality checks, exploration, modelling, evaluation, an experiment design and a monitoring plan.

The data are the labelled training files of the IEEE-CIS Fraud Detection competition, released by Vesta Corporation. They hold 590,540 transactions and 144,233 device records that are joined on TransactionID.

## Results at a glance

<!-- RESULTS:START -->
The best model is gradient boosting with history features. On the last 34 days, which no model saw during training, it reaches a ROC-AUC of 0.913, a PR-AUC of 0.544 and an accuracy of 97.41%. When the top 2% of each day is reviewed, 68.9% of the reviewed payments are fraud, against a base rate of 3.5%, and 40.2% of all fraud is found. It meets 5 of 5 acceptance targets. A rule that calls every payment legitimate scores an accuracy of 96.55%, so the ranking measures matter more than accuracy.
<!-- RESULTS:END -->

Six models are compared on the same time-ordered split: a segment-rate baseline, logistic regression, a random forest, a neural network, gradient boosting, and gradient boosting with history features. Five investigation patterns are validated on later days. The full discussion is in `reports/final_report.pdf` and the model card is in `docs/model_card.md`.

## Repository layout

```
README.md                  this file
CHANGELOG.md               what changed between versions
CONTRIBUTIONS.md           roles and individual contribution notes
requirements.txt           runtime packages
requirements-dev.txt       test packages
Makefile                   shortcuts for the common tasks
data/README.md             where to get the data and what the licence allows
notebooks/                 01 acquisition and quality, 02 exploration and sampling, 03 baseline and evaluation,
                           04 extensions, 05 pattern validation, 06 model comparison
sql/queries.sql            nine documented queries
src/                       shared code for cleaning, history features, statistics, evaluation and modelling
tests/                     automated tests for the shared code
tools/update_docs.py       regenerates the model card and the cleaning log from the latest tables
app/                       interactive web app, ready for Vercel
reports/                   final report, tables and figures produced by the notebooks
slides/                    project slide decks
docs/                      charter, source register, data dictionary, data card, model card,
                           experiment protocol, ethics and contribution notes
```

## How to run it

1. Use Python 3.12. Create a virtual environment and install the packages with `pip install -r requirements.txt -r requirements-dev.txt`.
2. Accept the competition rules on Kaggle, download the competition files, and place `train_transaction.csv` and `train_identity.csv` in `data/raw/`. The test files are not used.
3. Run the notebooks in order from the repository root, for example `jupyter nbconvert --to notebook --execute --inplace notebooks/01_acquisition_quality.ipynb`. Notebook 01 takes about a minute, notebook 02 about a minute, notebook 03 about twelve minutes, notebook 04 about twenty, notebook 05 about four and notebook 06 about ten. A machine with 3 GB of memory and one core is enough.
4. Run `python tools/update_docs.py` to refresh the model card and the cleaning log.
5. Run `python -m pytest tests` to check the shared code.

Every random step uses the seed in `src/config.py`, so a rerun reproduces the same numbers. The shortcut `make all` runs the steps above.

## Web app

The folder `app/` holds a web app that reads its content from the trained models. It has pages for the project steps, the data before and after processing, the model comparison, a live scorer that runs a trained model in the browser, a queue simulator, the patterns, the evidence, a trial planner and an about page.

The app reads a data bundle from `app/public/data` when it opens, so retraining and refreshing the bundle updates every chart, table and score without changing any code. To refresh it, run `python app/scripts/refresh_app.py` from the repository root with the data in place, commit the files in `app/public/data`, and push. To try it locally, run `npm install` and `npm run dev` inside `app/`.

To deploy it on Vercel, push the repository to GitHub, import it in Vercel, set the Root Directory to `app`, and deploy. No environment variables are needed. More detail is in `app/README.md`.

## Data and licence

The competition rules do not allow the dataset to be redistributed, so the data are not in this repository and the `.gitignore` file blocks them. The web app holds aggregated results, exported model trees and an excerpt of ten masked rows, which can be switched off with the rows option of the refresh script. Cite Vesta Corporation and the IEEE-CIS competition, and not only Kaggle, whenever the data are used. The data were accessed on 16 November 2026.

## Team

Moses Ogenrwot, student ID 673380, is the project lead. Susan Wanjiru, 673011, is the analyst. Sylvia Kaguuku, 672060, is the data engineer. Rachel Momita, 665601, leads modelling and evaluation. The individual notes are in `CONTRIBUTIONS.md`.

## AI assistance

The use of AI assistance is declared in `docs/ai_assistance_declaration.md`. Every figure in the notebooks and the report comes from running the code on the real data.
