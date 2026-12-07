"""Cleaning rules and feature construction (single implementation used by every notebook).

Every rule is deterministic and applied identically to the train, validation and test
periods. Nothing in this module uses the target column, so it cannot leak labels.
"""
import re

import numpy as np
import pandas as pd

from . import config as C

EMAIL_FAMILY = {
    "gmail.com": "gmail", "googlemail.com": "gmail",
    "yahoo.com": "yahoo", "yahoo.com.mx": "yahoo", "yahoo.co.uk": "yahoo", "yahoo.fr": "yahoo",
    "yahoo.de": "yahoo", "yahoo.es": "yahoo", "yahoo.co.jp": "yahoo", "ymail.com": "yahoo",
    "rocketmail.com": "yahoo",
    "hotmail.com": "microsoft", "outlook.com": "microsoft", "msn.com": "microsoft",
    "live.com": "microsoft", "live.com.mx": "microsoft", "hotmail.es": "microsoft",
    "hotmail.fr": "microsoft", "hotmail.co.uk": "microsoft", "hotmail.de": "microsoft",
    "outlook.es": "microsoft", "live.fr": "microsoft",
    "icloud.com": "apple", "me.com": "apple", "mac.com": "apple",
    "aol.com": "aol", "aim.com": "aol",
    "anonymous.com": "anonymous",
    "protonmail.com": "protonmail",
    "comcast.net": "us_isp", "att.net": "us_isp", "sbcglobal.net": "us_isp",
    "verizon.net": "us_isp", "bellsouth.net": "us_isp", "cox.net": "us_isp",
    "optonline.net": "us_isp", "charter.net": "us_isp", "earthlink.net": "us_isp",
    "juno.com": "us_isp", "frontier.com": "us_isp", "windstream.net": "us_isp",
    "roadrunner.com": "us_isp", "twc.com": "us_isp", "embarqmail.com": "us_isp",
    "centurylink.net": "us_isp", "suddenlink.net": "us_isp", "netzero.net": "us_isp",
    "q.com": "us_isp", "cableone.net": "us_isp", "frontiernet.net": "us_isp",
    "sc.rr.com": "us_isp", "ptd.net": "us_isp", "cfl.rr.com": "us_isp",
}


def email_family(s: pd.Series) -> pd.Series:
    low = s.str.lower()
    fam = low.map(EMAIL_FAMILY)
    fam = fam.where(~(low.notna() & fam.isna()), "other")
    return fam.fillna("missing")


def os_family(s: pd.Series) -> pd.Series:
    low = s.str.lower().fillna("")
    out = np.select(
        [low.str.startswith("windows"), low.str.startswith("ios"), low.str.startswith("mac"),
         low.str.startswith("android"), low.str.startswith("linux")],
        ["windows", "ios", "macos", "android", "linux"], default="other")
    return pd.Series(np.where(s.isna(), "missing", out), index=s.index)


def browser_family(s: pd.Series) -> pd.Series:
    low = s.str.lower().fillna("")
    out = np.select(
        [low.str.contains("chrome"), low.str.contains("safari"), low.str.contains("firefox"),
         low.str.startswith("ie ") | low.str.contains("edge"), low.str.contains("samsung")],
        ["chrome", "safari", "firefox", "microsoft_browser", "samsung_browser"], default="other")
    return pd.Series(np.where(s.isna(), "missing", out), index=s.index)


def device_family(s: pd.Series) -> pd.Series:
    """Collapse the 1,786 raw DeviceInfo strings into a handful of device families."""
    low = s.str.lower().fillna("")
    out = np.select(
        [low.eq("windows"), low.eq("ios device"), low.eq("macos"),
         low.str.contains("trident") | low.str.startswith("rv:"),
         low.str.startswith("sm-") | low.str.contains("samsung") | low.str.startswith("gt-"),
         low.str.contains("huawei") | low.str.startswith("ale-") | low.str.startswith("hi6"),
         low.str.contains("lg") | low.str.startswith("moto") | low.str.contains("build")],
        ["windows_pc", "ios_device", "macos", "desktop_browser_ua", "samsung", "huawei", "other_android"],
        default="other")
    return pd.Series(np.where(s.isna(), "missing", out), index=s.index)


def screen_pixels(s: pd.Series) -> pd.Series:
    def _p(v):
        if not isinstance(v, str):
            return np.nan
        m = re.match(r"^(\d+)x(\d+)$", v)
        return float(m.group(1)) * float(m.group(2)) if m else np.nan
    return s.map(_p)


def build_analytic(con) -> pd.DataFrame:
    """LEFT JOIN transaction -> identity in SQL, then apply the documented cleaning rules."""
    id_cols = ", ".join(f"i.{c}" for c in C.ID_NUMERIC + C.ID_TEXT)
    t_cols = ", ".join(f"t.{c}" for c in C.TXN_LOAD_COLS)
    sql = (f"SELECT {t_cols}, {id_cols}, (i.TransactionID IS NOT NULL) AS has_identity "
           "FROM raw_transaction t LEFT JOIN raw_identity i ON i.TransactionID = t.TransactionID "
           "ORDER BY t.TransactionDT, t.TransactionID")
    df = pd.read_sql_query(sql, con)
    n_before = len(df)

    # R1  Time axes (TransactionDT is seconds from an undisclosed reference instant).
    df["day"] = (df["TransactionDT"] // 86400).astype("int16")
    df["hour_of_cycle"] = ((df["TransactionDT"] // 3600) % 24).astype("int8")
    df["weekday_of_cycle"] = ((df["TransactionDT"] // 86400) % 7).astype("int8")

    # R2  Amount transforms (heavy right tail -> log1p; cents pattern flags non-USD-style amounts).
    df["log_amt"] = np.log1p(df["TransactionAmt"])
    df["amt_has_cents"] = ((df["TransactionAmt"] * 1000 % 1000).round() != 0).astype("int8")
    df["amt_decimal_digits"] = df["TransactionAmt"].map(
        lambda v: len(f"{v:.3f}".rstrip("0").split(".")[1]) if "." in f"{v:.3f}" else 0).astype("int8")

    # R3  Card type: collapse two near-empty levels, keep missing explicit.
    df["card6"] = df["card6"].replace({"charge card": "other", "debit or credit": "other"}).fillna("missing")
    df["card4"] = df["card4"].fillna("missing")

    # R4  Email domains -> families; flag purchaser/recipient mismatch.
    df["p_email_family"] = email_family(df["P_emaildomain"])
    df["r_email_family"] = email_family(df["R_emaildomain"])
    df["email_mismatch"] = ((df["P_emaildomain"].notna() & df["R_emaildomain"].notna()
                              & (df["P_emaildomain"] != df["R_emaildomain"]))).astype("int8")

    # R5  M flags: T/F -> 1/0 (missing stays NaN). M4 carries M0/M1/M2 labels and stays categorical.
    for m in C.M_BINARY:
        df[m] = df[m].map({"T": 1.0, "F": 0.0}).astype("float32")
    df["M4"] = df["M4"].fillna("missing")

    # R6  Identity parsing (only meaningful when has_identity == 1).
    df["os_family"] = os_family(df["id_30"])
    df["browser_family"] = browser_family(df["id_31"])
    df["device_family"] = device_family(df["DeviceInfo"])
    df["screen_pixels"] = screen_pixels(df["id_33"])
    df["device_type"] = df["DeviceType"].fillna("missing")
    df["n_identity_fields"] = df[C.ID_NUMERIC + C.ID_TEXT].notna().sum(axis=1).astype("int8")
    for c in ["id_12", "id_15", "id_16", "id_28", "id_29", "id_34", "id_35", "id_36", "id_37", "id_38"]:
        df[c] = df[c].fillna("missing")

    # R7  Missing-value counts for the C/D families (informative missingness is kept, never imputed).
    df["n_missing_D"] = df[C.D_COLS].isna().sum(axis=1).astype("int8")

    df["has_identity"] = df["has_identity"].astype("int8")

    # R8  Memory: float64 -> float32 (except amount) and text columns -> categoricals (no values change).
    for c in df.select_dtypes(include="float64").columns:
        if c not in ("TransactionAmt", "log_amt"):
            df[c] = df[c].astype("float32")
    for c in df.select_dtypes(include="object").columns:
        df[c] = df[c].astype("category")
    df.attrs["rows_before"] = n_before
    return df


CATEGORICAL = ["ProductCD", "card4", "card6", "p_email_family", "r_email_family",
               "os_family", "browser_family", "device_family", "device_type",
               "id_12", "id_15", "id_16", "id_28", "id_29", "id_34", "id_35", "id_36", "id_37", "id_38", "M4"]

NUMERIC_COMMON = (["TransactionAmt", "log_amt", "amt_has_cents", "amt_decimal_digits",
                   "hour_of_cycle", "weekday_of_cycle", "card2", "card3", "card5",
                   "addr1", "addr2", "dist1", "dist2", "email_mismatch", "n_missing_D"]
                  + C.C_COLS + C.D_COLS + C.M_BINARY)
NUMERIC_IDENTITY = ["has_identity", "n_identity_fields", "screen_pixels"] + C.ID_NUMERIC

FEATURE_FAMILIES = {
    "amount": ["TransactionAmt", "log_amt", "amt_has_cents", "amt_decimal_digits"],
    "time_of_cycle": ["hour_of_cycle", "weekday_of_cycle"],
    "product": ["ProductCD"],
    "card": ["card2", "card3", "card4", "card5", "card6"],
    "address_distance": ["addr1", "addr2", "dist1", "dist2"],
    "email": ["p_email_family", "r_email_family", "email_mismatch"],
    "counting_C": C.C_COLS,
    "timedelta_D": C.D_COLS + ["n_missing_D"],
    "match_flags_M": C.M_BINARY + ["M4"],
    "identity_device": (["has_identity", "n_identity_fields", "screen_pixels", "os_family",
                         "browser_family", "device_family", "device_type"] + C.ID_NUMERIC
                        + ["id_12", "id_15", "id_16", "id_28", "id_29", "id_34", "id_35",
                           "id_36", "id_37", "id_38"]),
}
