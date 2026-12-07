"""Assemble app/public/data/results.json from the aggregated tables in reports/tables (no raw records)."""
import json
from pathlib import Path
import numpy as np, pandas as pd
ROOT = Path(__file__).resolve().parents[2]; T = ROOT / "reports" / "tables"
def tab(name, **kw):
    d = pd.read_csv(T / f"{name}.csv", **kw)
    return json.loads(d.replace({np.nan: None}).to_json(orient="records"))
aud = pd.read_csv(T / "subgroup_audit_test.csv"); aud = aud[aud.model.str.startswith("Cand")]
out = {
  "metrics": tab("test_metrics_by_capacity"), "value_aware": tab("value_aware_ordering"), "wide_grid": tab("ext_wide_capacity_grid"), "optimal_capacity": tab("ext_optimal_capacity"),
  "rolling": tab("ext_rolling_origin"), "history_models": tab("ext_history_models"), "sensitivity": tab("sensitivity_variants"), "calibration": tab("ext_calibration"),
  "patterns": tab("pattern_validation_test"), "patterns_train": tab("pattern_validation_train"), "pattern_or": tab("pattern_adjusted_odds_ratios"), "pattern_counts": tab("pattern_count_profile"),
  "pattern_queues": tab("pattern_queue_comparison"), "pattern_model_link": json.loads(pd.read_csv(T / "pattern_model_link.csv", index_col=0)["value"].to_json()),
  "subgroups": json.loads(aud.replace({np.nan: None}).to_json(orient="records")), "missed": tab("missed_fraud_profile"), "split": tab("split_design"), "bootstrap": tab("test_bootstrap_ci"),
  "eda": {"product": tab("eda_fraud_rate_by_product"), "amount": tab("eda_fraud_rate_by_amount_decile"), "hour": tab("eda_fraud_rate_by_hour"), "identity": tab("eda_fraud_rate_by_identity_presence"),
          "blocks": tab("eda_fraud_rate_by_30day_block"), "device": tab("eda_fraud_rate_by_device"), "email": tab("eda_fraud_rate_by_email_family"), "daily": tab("sql_q06_daily_volume")},
  "join_validation": tab("join_validation"), "trial": tab("ab_test_sample_size"),
}
# Model comparison, workflow tables and a computed summary block. Nothing here is typed by hand.
out["comparison"] = tab("model_comparison"); out["curves"] = tab("model_curves"); out["targets"] = tab("model_targets"); out["confusion"] = tab("model_confusion")
out["cleaning_log"] = tab("cleaning_decisions_log"); out["quality"] = tab("data_quality_table", keep_default_na=False); out["missing_by_family"] = tab("missingness_by_family")
out["manifest_raw"] = tab("raw_manifest"); out["sql_identity"] = tab("sql_q04_fraud_by_identity_presence"); out["sql_join"] = tab("sql_q02_join_integrity"); out["sql_entity"] = tab("sql_q09_entity_overlap")
out["sampling"] = tab("sampling_design_comparison"); out["uncertainty"] = tab("uncertainty_headline_quantities"); out["leakage"] = tab("leakage_checks")
man = pd.read_csv(T / "raw_manifest.csv"); q4 = pd.read_csv(T / "sql_q04_fraud_by_identity_presence.csv"); blocks = pd.read_csv(T / "eda_fraud_rate_by_30day_block.csv"); daily = pd.read_csv(T / "sql_q06_daily_volume.csv")
n_all, k_all = int(q4.n_transactions.sum()), int(q4.n_fraud.sum())
idn = q4[q4.identity_status == "identity_record"].iloc[0]; noid = q4[q4.identity_status == "no_identity_record"].iloc[0]
out["summary"] = {"transactions": n_all, "fraud_cases": k_all, "fraud_rate": k_all / n_all, "identity_rows": int(man.data_rows.iloc[1]), "identity_share": float(idn.n_transactions / n_all),
                  "fraud_rate_with_identity": float(idn.fraud_rate_pct) / 100, "fraud_rate_without_identity": float(noid.fraud_rate_pct) / 100, "days": int(daily.day_index.nunique()),
                  "columns_transaction": int(man["columns"].iloc[0]), "columns_identity": int(man["columns"].iloc[1]), "size_mb_transaction": float(man.size_mb.iloc[0]), "size_mb_identity": float(man.size_mb.iloc[1]),
                  "first_block_rate": float(blocks.iloc[0].rate), "later_blocks_rate": float(blocks.iloc[1:].k.sum() / blocks.iloc[1:].n.sum()), "first_block_days": str(blocks.iloc[0].days)}
(ROOT / "app" / "public" / "data" / "results.json").write_text(json.dumps(out))
print("results.json written:", round((ROOT / "app" / "public" / "data" / "results.json").stat().st_size / 1024), "KB")
