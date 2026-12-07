"""Central configuration: paths, column groups and project constants.

Every notebook imports from here so that the pipeline has one source of truth.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = ROOT / "data" / "raw"
PROC_DIR = ROOT / "data" / "processed"
PREVIEW_DIR = ROOT / "data" / "preview"
SQL_DIR = ROOT / "sql"
FIG_DIR = ROOT / "reports" / "figures"
TAB_DIR = ROOT / "reports" / "tables"

TRANSACTION_CSV = RAW_DIR / "train_transaction.csv"
IDENTITY_CSV = RAW_DIR / "train_identity.csv"
DB_PATH = PROC_DIR / "payments.sqlite"

SEED = 2050

# Transaction columns loaded into the relational store. The 339 Vesta-engineered
# V1..V339 columns are audited for missingness but not loaded (see data dictionary).
TXN_BASE = ["TransactionID", "isFraud", "TransactionDT", "TransactionAmt", "ProductCD"]
CARD = ["card1", "card2", "card3", "card4", "card5", "card6"]
ADDR = ["addr1", "addr2", "dist1", "dist2"]
EMAIL = ["P_emaildomain", "R_emaildomain"]
C_COLS = [f"C{i}" for i in range(1, 15)]
D_COLS = [f"D{i}" for i in range(1, 16)]
M_COLS = [f"M{i}" for i in range(1, 10)]
M_BINARY = [c for c in M_COLS if c != "M4"]   # M4 holds M0/M1/M2 labels, not T/F (found in the type audit)
TXN_LOAD_COLS = TXN_BASE + CARD + ADDR + EMAIL + C_COLS + D_COLS + M_COLS

ID_NUMERIC = ["id_01", "id_02", "id_03", "id_04", "id_05", "id_06", "id_07", "id_08",
              "id_09", "id_10", "id_11", "id_13", "id_14", "id_17", "id_18", "id_19",
              "id_20", "id_21", "id_22", "id_24", "id_25", "id_26", "id_32"]
ID_TEXT = ["id_12", "id_15", "id_16", "id_23", "id_27", "id_28", "id_29", "id_30",
           "id_31", "id_33", "id_34", "id_35", "id_36", "id_37", "id_38",
           "DeviceType", "DeviceInfo"]

# Review-capacity grid: fraction of daily transactions an operations team can review.
CAPACITY_GRID = [0.005, 0.01, 0.02, 0.05]
PRIMARY_CAPACITY = 0.02

# Acceptance targets for the model comparison in notebook 06. They are fixed before any model is fitted.
TARGETS = {"roc_auc": 0.85, "pr_auc": 0.40, "accuracy": 0.97, "precision_at_2pct": 0.60, "recall_at_2pct": 0.30}
