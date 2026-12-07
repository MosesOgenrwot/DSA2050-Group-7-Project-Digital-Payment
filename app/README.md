# Review Queue Triage web app

A static web app for the DSA 2050 Group 7 project. Its content is read from the trained models at run time, and one trained model is scored live in the browser.

## Pages

The overview gives the decision question, the short answer and the five patterns. The project steps page explains each stage of the work with the numbers from the latest run. The data page shows a few rows before and after processing, the cleaning rules and the quality audit. The model comparison page ranks six models and checks them against targets, with curves, confusion counts and intervals. The live scorer lets you describe a payment and scores it with a trained model. The queue simulator shows precision, recall, value caught and net value for different ordering rules, capacities and review costs. The patterns and evidence pages hold the validation of the patterns, the exploration, robustness checks and the subgroup audit. The trial planner sizes the proposed randomised trial, and the about page lists the team, the data and the limits.

## How the site updates from the trained models

Every chart, table and score is read from four files in `public/data` when the site opens. The files are `results.json`, `model_outputs.json`, `app_model.json` and `preview.json`, and `manifest.json` records their version. Nothing is compiled into the JavaScript, so replacing the files updates the site. The site checks the manifest when the window gets focus and every ten minutes, and it shows a notice when a newer version appears.

Retraining the models and running one command rebuilds the files.

```
python app/scripts/refresh_app.py
git add app/public/data
git commit -m "Refresh app data"
git push
```

The refresh script reads the tables written by the notebooks, retrains the reference model to export the simulator curves, trains the small interpretable model used by the live scorer, exports a short before and after preview, and writes the manifest. The option `--skip-models` only rereads the tables. The option `--rows 0` leaves the data excerpt out.

To update a deployed site without redeploying, host the five files elsewhere and set the environment variable VITE_DATA_BASE to the folder address, ending in a slash.

## Run it locally

Use Node 18 or later. Run `npm install`, then `npm run dev` to start the site, `npm run build` to make the production build, and `npm run smoke` to render every page on the server and to check that the exported trees give the same scores as scikit-learn.

## Deploy to Vercel

Push the repository to GitHub, create a new project in Vercel and import the repository. Set the Root Directory to `app`. Vercel detects Vite, and `vercel.json` sets the build command and the output folder. No environment variables are needed. Later pushes redeploy automatically. From the command line, run `npm install -g vercel`, then `vercel` inside `app`, then `vercel --prod`.

## The two models in the app

The comparison page shows six models trained on the full set of fields. The live scorer uses a smaller gradient boosting model that is trained only on fields a person can type, so that it can run in the browser. It is weaker than the best model because it cannot use the masked fields, and the app says so. Neither model should be used for real fraud or customer decisions.

## Data and licence

The site holds aggregated results, exported model trees and an excerpt of masked rows. The competition rules do not allow the dataset to be redistributed, so keep the excerpt small or switch it off before publishing. The artwork is original vector illustration made by `scripts/make_art.py`.
