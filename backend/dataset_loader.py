"""
Indonesian SMS Spam Dataset Loader & Scam Scorer
Loads sms_spam_indo.csv and uses it to score transcripts
against known Indonesian scam/phishing patterns.
"""

import re
import logging
from pathlib import Path
from collections import defaultdict
from typing import Optional

log = logging.getLogger(__name__)

DATASET_PATH = Path(__file__).parent / "dataset" / "sms_spam_indo.csv"

# ── Column aliases ─────────────────────────────────────────────────────────────
COL_ALIASES = {
    "text":     ["text", "pesan", "message", "sms", "content", "msg"],
    "label":    ["label", "kategori", "category", "class", "tipe", "type"],
    "category": ["category", "kategori_detail", "sub_category"],
    "risk":     ["risk", "risiko", "severity", "level"],
}

# ── Risk classification rules ──────────────────────────────────────────────────
RISK_RULES = [
    # (regex pattern, category, risk)
    (r"otp|kode verifikasi|pin|password|kata sandi",                 "OTP Fraud",         "high"),
    (r"transfer|rek(?:ening)?|no\.?\s*rek|nomor rekening",           "Financial Request",  "high"),
    (r"phishing|bit\.ly|tinyurl|s\.id|webnode|blogspot\.com/id",     "Phishing Link",     "high"),
    (r"ojk|bi|bank indonesia|kepolisian|bpjs|pajak|bea cukai",       "Impersonation",     "high"),
    (r"hadiah|pemenang|undian|cek sebesar|bonus pulsa",              "Prize Scam",        "medium"),
    (r"investasi|profit|roi|passive income|trading|forex|crypto",    "Investment Scam",   "medium"),
    (r"togel|angka jitu|4d|3d|2d|gaib|mbah",                        "Gambling Scam",     "medium"),
    (r"promo|diskon|murah|gratis|free|hemat",                        "Promo Spam",        "low"),
]


# ── Internal state ─────────────────────────────────────────────────────────────
class DatasetStore:
    """Holds processed dataset and derived lookup structures."""

    def __init__(self):
        self.loaded: bool = False
        self.error: Optional[str] = None
        self.total_rows: int = 0
        self.spam_count: int = 0
        self.ham_count: int = 0

        # category → list of cleaned spam text samples
        self.category_samples: dict[str, list[str]] = defaultdict(list)

        # flat list of (tokens, category, risk) for fast matching
        self.token_index: list[tuple[frozenset[str], str, str]] = []

        # top N-gram patterns extracted from spam corpus
        self.ngram_patterns: list[re.Pattern] = []

    def summary(self) -> dict:
        return {
            "loaded": self.loaded,
            "error": self.error,
            "total_rows": self.total_rows,
            "spam_count": self.spam_count,
            "ham_count": self.ham_count,
            "categories": list(self.category_samples.keys()),
            "indexed_patterns": len(self.ngram_patterns),
        }


_store = DatasetStore()


# ── Helpers ────────────────────────────────────────────────────────────────────

def _find_column(df_columns: list[str], field: str) -> Optional[str]:
    """Return actual column name for a logical field, case-insensitive."""
    lower_cols = {c.lower(): c for c in df_columns}
    for alias in COL_ALIASES[field]:
        if alias.lower() in lower_cols:
            return lower_cols[alias.lower()]
    return None


def _infer_category(text: str) -> str:
    t = text.lower()
    for pattern, category, _ in RISK_RULES:
        if re.search(pattern, t):
            return category
    return "General Spam"


def _infer_risk(text: str) -> str:
    t = text.lower()
    for pattern, _, risk in RISK_RULES:
        if re.search(pattern, t):
            return risk
    return "medium"


def _tokenize(text: str) -> frozenset[str]:
    words = re.findall(r'\b\w{3,}\b', text.lower())
    return frozenset(words)


def _build_ngram_patterns(spam_texts: list[str], top_n: int = 200) -> list[re.Pattern]:
    """Extract the most frequent 2–3 word phrases from spam texts and compile as patterns."""
    freq: dict[str, int] = defaultdict(int)
    for text in spam_texts:
        words = re.findall(r'\b\w+\b', text.lower())
        for i in range(len(words) - 1):
            bigram = f"{words[i]} {words[i+1]}"
            freq[bigram] += 1
            if i < len(words) - 2:
                trigram = f"{words[i]} {words[i+1]} {words[i+2]}"
                freq[trigram] += 1

    # Keep phrases that appear ≥3 times and are not trivially short
    sorted_phrases = sorted(
        ((k, v) for k, v in freq.items() if v >= 3 and len(k) > 6),
        key=lambda x: -x[1],
    )[:top_n]

    patterns = []
    for phrase, _ in sorted_phrases:
        try:
            patterns.append(re.compile(re.escape(phrase), re.IGNORECASE))
        except re.error:
            pass
    return patterns


# ── Public API ─────────────────────────────────────────────────────────────────

def load_dataset() -> DatasetStore:
    """Load and index the CSV dataset. Idempotent — safe to call multiple times."""
    global _store

    if _store.loaded:
        return _store

    try:
        import pandas as pd
    except ImportError:
        _store.error = "pandas not installed — run: pip install pandas"
        log.error(_store.error)
        return _store

    if not DATASET_PATH.exists():
        _store.error = f"Dataset not found: {DATASET_PATH}"
        log.error(_store.error)
        return _store

    try:
        df = pd.read_csv(DATASET_PATH, encoding="utf-8", on_bad_lines="skip")
    except Exception as e:
        _store.error = f"Failed to read CSV: {e}"
        log.error(_store.error)
        return _store

    # ── Resolve columns ──────────────────────────────────────────────────────
    text_col  = _find_column(list(df.columns), "text")
    label_col = _find_column(list(df.columns), "label")
    cat_col   = _find_column(list(df.columns), "category")
    risk_col  = _find_column(list(df.columns), "risk")

    if text_col is None or label_col is None:
        _store.error = (
            f"Required columns not found. Got: {list(df.columns)}. "
            "Need a text column (text/pesan/message) and a label column (label/kategori/category)."
        )
        log.error(_store.error)
        return _store

    log.info(f"Dataset columns resolved → text='{text_col}', label='{label_col}', "
             f"category='{cat_col}', risk='{risk_col}'")

    # ── Clean & filter ───────────────────────────────────────────────────────
    df = df[[c for c in [text_col, label_col, cat_col, risk_col] if c]].copy()
    df.rename(columns={text_col: "text", label_col: "label"}, inplace=True)
    df.dropna(subset=["text", "label"], inplace=True)
    df["text"]  = df["text"].astype(str).str.strip()
    df["label"] = df["label"].astype(str).str.strip().str.lower()

    # Normalise label → "spam" / "ham"
    df["label"] = df["label"].apply(
        lambda l: "spam" if l in ("spam", "1", "yes", "fraud", "scam") else "ham"
    )

    _store.total_rows = len(df)
    _store.spam_count = int((df["label"] == "spam").sum())
    _store.ham_count  = int((df["label"] == "ham").sum())

    spam_df = df[df["label"] == "spam"].copy()

    # ── Generate category & risk if missing ─────────────────────────────────
    if cat_col and cat_col in spam_df.columns:
        spam_df.rename(columns={cat_col: "category"}, inplace=True)
        spam_df["category"] = spam_df["category"].fillna(spam_df["text"].apply(_infer_category))
    else:
        spam_df["category"] = spam_df["text"].apply(_infer_category)

    if risk_col and risk_col in spam_df.columns:
        spam_df.rename(columns={risk_col: "risk"}, inplace=True)
        spam_df["risk"] = spam_df["risk"].fillna(spam_df["text"].apply(_infer_risk))
    else:
        spam_df["risk"] = spam_df["text"].apply(_infer_risk)

    # ── Index samples ────────────────────────────────────────────────────────
    all_spam_texts: list[str] = []
    for _, row in spam_df.iterrows():
        text     = str(row["text"])
        category = str(row["category"])
        risk     = str(row["risk"])
        _store.category_samples[category].append(text)
        _store.token_index.append((_tokenize(text), category, risk))
        all_spam_texts.append(text)

    # ── Build n-gram patterns ────────────────────────────────────────────────
    _store.ngram_patterns = _build_ngram_patterns(all_spam_texts)

    _store.loaded = True
    log.info(
        f"✅ Dataset loaded: {_store.total_rows} rows | "
        f"spam={_store.spam_count}, ham={_store.ham_count} | "
        f"categories={list(_store.category_samples.keys())} | "
        f"ngram_patterns={len(_store.ngram_patterns)}"
    )
    return _store


def score_transcript(transcript: str) -> dict:
    """
    Score a transcript against the loaded spam dataset.
    Returns a dict with dataset-derived scam indicators.
    """
    store = _store if _store.loaded else load_dataset()

    result = {
        "dataset_available": store.loaded,
        "matched_patterns":  [],
        "matched_categories": {},
        "dataset_score":     0,
        "risk_level":        "low",
    }

    if not store.loaded:
        result["error"] = store.error
        return result

    transcript_lower = transcript.lower()
    transcript_tokens = _tokenize(transcript)

    # 1. N-gram pattern matching against corpus phrases
    pattern_hits: list[str] = []
    for pattern in store.ngram_patterns:
        m = pattern.search(transcript_lower)
        if m:
            pattern_hits.append(m.group())
    result["matched_patterns"] = pattern_hits[:10]

    # 2. Rule-based category matching
    category_hits: dict[str, str] = {}  # category → risk
    for pattern_str, category, risk in RISK_RULES:
        if re.search(pattern_str, transcript_lower):
            if category not in category_hits:
                category_hits[category] = risk

    # 3. Token overlap with indexed spam samples
    if transcript_tokens:
        overlap_scores: dict[str, float] = defaultdict(float)
        for (sample_tokens, category, _) in store.token_index:
            overlap = len(transcript_tokens & sample_tokens)
            if overlap >= 3:  # need at least 3 common tokens
                jaccard = overlap / len(transcript_tokens | sample_tokens)
                overlap_scores[category] = max(overlap_scores[category], jaccard)

        for cat, score in overlap_scores.items():
            if score > 0.15:  # 15% Jaccard similarity threshold
                risk = category_hits.get(cat, "medium")
                category_hits[cat] = risk

    result["matched_categories"] = category_hits

    # 4. Compute dataset_score (0–40 range, combined with rule-based scoring in main)
    base_score = len(pattern_hits) * 3 + len(category_hits) * 6
    risk_weights = {"high": 1.5, "medium": 1.0, "low": 0.5}
    risk_multiplier = max(
        (risk_weights.get(r, 1.0) for r in category_hits.values()),
        default=1.0,
    )
    result["dataset_score"] = min(round(base_score * risk_multiplier), 40)

    # 5. Overall risk level from dataset
    if any(r == "high" for r in category_hits.values()):
        result["risk_level"] = "high"
    elif any(r == "medium" for r in category_hits.values()):
        result["risk_level"] = "medium"
    else:
        result["risk_level"] = "low"

    return result
