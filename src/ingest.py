"""Chunked acquisition of the two raw CSV files into a SQLite store.

The transaction file is 680 MB and 394 columns wide, so it is streamed in chunks.
In the same pass we accumulate per-column missingness for ALL 394 columns, so the
quality audit covers fields that are not loaded into the database.
"""
import hashlib
import sqlite3
import time

import numpy as np
import pandas as pd

from . import config as C


def sha256(path, block=1 << 20):
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for b in iter(lambda: fh.read(block), b""):
            h.update(b)
    return h.hexdigest()


def build_database(chunksize=100_000, verbose=True):
    """Create payments.sqlite with raw_transaction and raw_identity.

    Returns a dict with row counts and a DataFrame of per-column missingness
    for every column of the transaction file.
    """
    if C.DB_PATH.exists():
        C.DB_PATH.unlink()
    con = sqlite3.connect(C.DB_PATH)
    t0 = time.time()

    n_rows = 0
    miss = None
    cols = None
    for chunk in pd.read_csv(C.TRANSACTION_CSV, chunksize=chunksize):
        if cols is None:
            cols = list(chunk.columns)
            miss = pd.Series(0, index=cols, dtype="int64")
        miss += chunk.isna().sum()
        n_rows += len(chunk)
        chunk[C.TXN_LOAD_COLS].to_sql("raw_transaction", con, if_exists="append", index=False)
        if verbose:
            print(f"  transactions loaded: {n_rows:,} ({time.time()-t0:.0f}s)")

    ident = pd.read_csv(C.IDENTITY_CSV)
    n_ident = len(ident)
    ident.to_sql("raw_identity", con, if_exists="replace", index=False)

    con.executescript(
        """
        CREATE UNIQUE INDEX IF NOT EXISTS ux_txn_id ON raw_transaction(TransactionID);
        CREATE INDEX IF NOT EXISTS ix_ident_id ON raw_identity(TransactionID);
        CREATE INDEX IF NOT EXISTS ix_txn_dt ON raw_transaction(TransactionDT);
        """
    )
    con.commit()
    con.close()

    missing = (miss / n_rows).rename("missing_share").to_frame()
    missing["missing_count"] = miss
    return {"transaction_rows": n_rows, "identity_rows": n_ident,
            "transaction_columns_all": len(cols), "identity_columns_all": ident.shape[1]}, missing


def run_named_query(con, sql_path, name):
    """Execute a query tagged with '-- name: <name>' in a .sql file."""
    text = sql_path.read_text()
    blocks = text.split("-- name:")
    for b in blocks[1:]:
        head, _, body = b.partition("\n")
        if head.strip() == name:
            return pd.read_sql_query(body.strip().rstrip(";"), con)
    raise KeyError(name)
