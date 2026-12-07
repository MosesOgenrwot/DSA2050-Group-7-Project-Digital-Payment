"""One command to refresh everything the web app shows from the trained models.

    python app/scripts/refresh_app.py            # rebuild all JSON + manifest
    python app/scripts/refresh_app.py --skip-models   # only re-read reports/tables and rewrite the manifest

Order: tables -> results.json ; reference model -> model_outputs.json ; app model -> app_model.json ; manifest.json.
Commit app/public/data/* and push; Vercel redeploys and the site shows the new version. The app also re-checks
manifest.json while it is open, so hosting app/public/data elsewhere (VITE_DATA_BASE) updates it with no redeploy.
"""
import hashlib, json, subprocess, sys, datetime as dt
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; D = ROOT / "app" / "public" / "data"; S = ROOT / "app" / "scripts"
skip = "--skip-models" in sys.argv
rows = sys.argv[sys.argv.index("--rows") + 1] if "--rows" in sys.argv else "10"
steps = [["export_data_preview.py", "--rows", rows], ["build_results_json.py"]] + ([] if skip else [["export_model_outputs.py"], ["train_app_model.py"]])
for s in steps:
    print(f"== {s[0]}"); subprocess.run([sys.executable, str(S / s[0]), *s[1:]], check=True, cwd=ROOT)
files = {}
for f in ["results.json", "model_outputs.json", "app_model.json", "preview.json"]:
    b = (D / f).read_bytes(); files[f] = {"sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b)}
app = json.loads((D / "app_model.json").read_text()); res = json.loads((D / "results.json").read_text()); mo = json.loads((D / "model_outputs.json").read_text())
cmp_ = res["comparison"]; champ = next((m["model"] for m in cmp_ if m.get("is_champion")), None)
version = hashlib.sha256("".join(v["sha256"] for v in files.values()).encode()).hexdigest()[:10]
manifest = {"version": version, "generated_at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), "files": files,
            "models": {"champion": champ, "reference": {"name": "Reference model: gradient boosting on 99 fields", "boosting_rounds": mo["boosting_rounds"], "test_transactions": mo["test"]["transactions"], "test_days": mo["test"]["days"]},
                       "app": {"name": app["name"], "trained_at": app["trained_at"], "rounds": app["metrics"]["rounds"], "pr_auc": app["metrics"]["pr_auc"]}}}
(D / "manifest.json").write_text(json.dumps(manifest, indent=1)); print("manifest version", version)
