# Prioritising the Review Queue: Capacity-Constrained Triage of Card-Not-Present Payments

DSA 2050 Data Science Methodology | Five-week group project | Option 10 (digital payments anomaly and service reliability)

## Decision problem
A payments operations team can manually review only a small, fixed share of daily transactions. In what order should the day's transactions be reviewed, how many should be reviewed, and which customer groups bear the review burden? The project compares a transparent segment-rate baseline with a gradient-boosted candidate, judged by precision and fraud-value capture at a fixed daily quota on a later, unseen period.

## Headline results (test period, top 2% of each day reviewed)
| Ordering | Precision | Fraud value captured |
|---|---|---|
| Random review | 3.6% | 2.1% |
| Largest amount first | 4.9% | 23.1% |
| Segment-rate baseline | 19.8% | 4.2% |
| Candidate by probability | 65.1% | 25.0% |
| Candidate by expected loss (probability x amount) | 40.7% | 48.5% |

Candidate PR-AUC advantage over the baseline: 0.394 (95% day-clustered CI 0.367 to 0.424). A random split overstates PR-AUC (0.692 versus 0.501). Main caveat: the masked C and D fields drive performance (PR-AUC 0.287 without them); our own past-only history features recover only 8% of that loss but lift the full model to 0.544. The candidate beats the baseline on precision in all five rolling-origin windows (62.9% to 75.4% versus 17.0% to 21.5%). Net-value-optimal capacity is about 15% at a review cost of 5 and 5% at a review cost of 25. See `reports/final_report.pdf`.

## Data provenance
Vesta Corporation, released through the IEEE-CIS Fraud Detection competition (Kaggle). `train_transaction.csv` (590,540 rows, 394 columns) and `train_identity.csv` (144,233 rows, 41 columns), joined on `TransactionID`. Data are not in this repository; see `data/README.md` for access and licence notes. Original producer and competition rules must be cited, not only Kaggle.

## Repository structure
```
README.md  CONTRIBUTIONS.md  requirements.txt  .gitignore
data/README.md              access, licence, derived-file notes (no data committed)
notebooks/01_acquisition_quality.ipynb   manifest, SQLite load, SQL join validation, quality audit, cleaning
notebooks/02_eda_sampling.ipynb          descriptive stats, 10 labelled figures, sampling designs, bootstrap
notebooks/03_baseline_evaluation.ipynb   split, baseline, candidate, capacity metrics, subgroups, sensitivity
notebooks/04_extensions.ipynb            own history features, calibration, wider capacity grid, rolling-origin evaluation
sql/queries.sql             9 tagged queries (JOIN, GROUP BY, anti-join, HAVING)
src/                        config, ingest, features (cleaning), history (past-only features), stats_utils, evaluation
reports/final_report.pdf    final report (also .docx); reports/tables and reports/figures hold every output
slides/presentation.pdf     10-slide project deck (also .pptx)
slides/group_presentation.pptx / .pdf   10-slide group deck for the four presenters, answering the decision question
slides/presenter_guide.md   speaker scripts, timing and likely questions
docs/                       charter, source register, data dictionary, cleaning log, A/B protocol,
                            interim memo, ethics notes, AI declaration, individual defence notes
```

## Steps to reproduce
1. Python 3.12 recommended. `python -m venv .venv`, activate it, then `pip install -r requirements.txt`.
2. Accept the competition rules on Kaggle, download `ieee-fraud-detection.zip`, and place `train_transaction.csv` and `train_identity.csv` in `data/raw/`.
3. Run the notebooks in order from the repository root:
   `jupyter nbconvert --to notebook --execute --inplace notebooks/01_acquisition_quality.ipynb` (about 1 minute on first run), then notebook 02 (about 1 minute) notebook 03 (about 12 minutes on a single CPU core) and notebook 04 (about 20 minutes).
4. Memory: about 3 GB of RAM is sufficient. Every random operation is seeded (`src/config.py`, SEED = 2050), so results reproduce.
5. Outputs appear in `reports/tables`, `reports/figures` and the executed notebooks.

## Group 7 and roles
| Member | Student ID | Role |
|---|---|---|
| Moses Ogenrwot | 673380 | Project lead |
| Susan Wanjiru | 673011 | Analyst |
| Sylvia Kaguuku | 672060 | Data engineer |
| Rachel Momita | 665601 | Modelling and evaluation lead |

Repository: https://github.com/MosesOgenrwot/DSA2050-Group-7-Project-Digital-Payment. Details are in `CONTRIBUTIONS.md`.

## Declaration
AI assistance is declared in `docs/ai_assistance_declaration.md`. All figures reported come from running the code on the real dataset.
