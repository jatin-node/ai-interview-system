import sys
from pathlib import Path
from statistics import mean
from datetime import datetime, timedelta

import matplotlib.pyplot as plt
import numpy as np

# ==================================================
# PROJECT PATH
# ==================================================
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from database import (
    connect_to_db,
    close_db,
    get_db,
    INTERVIEW_SESSIONS_COLLECTION
)

# ==================================================
# OUTPUT FOLDER
# ==================================================
REPORT_DIR = ROOT / "reports"
REPORT_DIR.mkdir(exist_ok=True)

# ==================================================
# STYLE
# ==================================================
plt.style.use("seaborn-v0_8-whitegrid")

COLORS = {
    "blue": "#2563EB",
    "green": "#16A34A",
    "red": "#DC2626",
    "yellow": "#D97706",
    "purple": "#7C3AED",
    "cyan": "#0891B2",
    "gray": "#6B7280",
}

# ==================================================
# HELPERS
# ==================================================
def safe_mean(values):
    nums = [v for v in values if isinstance(v, (int, float))]
    return round(mean(nums), 2) if nums else 0


def normalize_dt(dt):
    if not isinstance(dt, datetime):
        return datetime.utcnow()

    if dt.tzinfo is not None:
        return dt.replace(tzinfo=None)

    return dt


def is_garbage(text):
    """
    Detect low-quality transcript text
    """
    if not text:
        return True

    words = text.strip().split()

    if len(words) <= 2:
        return True

    if len(set(words)) <= 2:
        return True

    if len(text.strip()) < 8:
        return True

    return False


# ==================================================
# MAIN ANALYSIS
# ==================================================
def run_analysis():
    connect_to_db()
    db = get_db()

    sessions = list(
        db[INTERVIEW_SESSIONS_COLLECTION].find()
    )

    total = len(sessions)
    now = datetime.utcnow()

    completed = []
    incomplete = []
    active = []
    processing = []

    # ===============================================
    # STATUS CLASSIFICATION
    # ===============================================
    for s in sessions:
        status = s.get("status", "active")
        created = normalize_dt(
            s.get("created_at")
        )

        if status == "completed":
            completed.append(s)

        elif status == "failed":
            incomplete.append(s)

        elif status == "processing":
            if now - created > timedelta(minutes=30):
                incomplete.append(s)
            else:
                processing.append(s)

        else:
            if now - created > timedelta(days=1):
                incomplete.append(s)
            else:
                active.append(s)

    # ===============================================
    # KPI METRICS
    # ===============================================
    completion_rate = round(
        (len(completed) / total) * 100, 2
    ) if total else 0

    incomplete_rate = round(
        (len(incomplete) / total) * 100, 2
    ) if total else 0

    final_scores = [
        s.get("final_score", 0)
        for s in completed
    ]

    avg_final = safe_mean(final_scores)

    avg_content = safe_mean([
        s.get("average_content_score", 0)
        for s in completed
    ])

    avg_conf = safe_mean([
        s.get("average_confidence_score", 0)
        for s in completed
    ])

    avg_comm = safe_mean([
        s.get("average_communication_score", 0)
        for s in completed
    ])

    # ===============================================
    # QUESTION LEVEL ANALYSIS
    # ===============================================
    mismatch = 0
    garbage = 0
    total_answers = 0

    scatter_x = []
    scatter_y = []
    score_distribution = []

    for s in completed:
        for q in s.get("questions", []):

            total_answers += 1

            content = q.get(
                "content_score", 0
            )

            confidence = q.get(
                "confidence_score", 0
            )

            transcript = q.get(
                "transcript", ""
            )

            scatter_x.append(content)
            scatter_y.append(confidence)
            score_distribution.append(content)

            # High confidence, low content
            if confidence > 7 and content < 4:
                mismatch += 1

            # Bad transcript
            if is_garbage(transcript):
                garbage += 1

    mismatch_rate = round(
        (mismatch / total_answers) * 100, 2
    ) if total_answers else 0

    garbage_rate = round(
        (garbage / total_answers) * 100, 2
    ) if total_answers else 0

    # ===============================================
    # PRINT REPORT
    # ===============================================
    print("\n========== ERROR ANALYSIS REPORT ==========\n")

    print(f"Total Interviews        : {total}")
    print(f"Completed               : {len(completed)}")
    print(f"Incomplete Sessions     : {len(incomplete)}")
    print(f"Processing              : {len(processing)}")
    print(f"Active                  : {len(active)}")

    print(f"Completion Rate         : {completion_rate}%")
    print(f"Incomplete Rate         : {incomplete_rate}%")

    print()
    print(f"Avg Final Score         : {avg_final}/10")
    print(f"Avg Content Score       : {avg_content}/10")
    print(f"Avg Confidence Score    : {avg_conf}/10")
    print(f"Avg Communication Score : {avg_comm}/10")

    print()
    print(f"Mismatch Rate           : {mismatch_rate}%")
    print(f"Garbage Rate            : {garbage_rate}%")

    print("\nCharts saved in reports/")
    print("==========================================\n")

    # ==================================================
    # CHART 1 - KPI SUMMARY
    # ==================================================
    fig, ax = plt.subplots(figsize=(10, 6))
    ax.axis("off")

    txt = f"""
AI INTERVIEW SYSTEM - KPI SUMMARY

Total Interviews       : {total}
Completed              : {len(completed)}
Incomplete Sessions    : {len(incomplete)}

Completion Rate        : {completion_rate}%
Incomplete Rate        : {incomplete_rate}%

Avg Final Score        : {avg_final}/10
Avg Content Score      : {avg_content}/10
Avg Confidence Score   : {avg_conf}/10
Avg Communication      : {avg_comm}/10

Mismatch Rate          : {mismatch_rate}%
Garbage Rate           : {garbage_rate}%
"""

    ax.text(
        0.05,
        0.95,
        txt,
        va="top",
        fontsize=14
    )

    plt.tight_layout()
    plt.savefig(
        REPORT_DIR / "01_kpi_summary.png",
        dpi=300
    )
    plt.close()

    # ==================================================
    # CHART 2 - STATUS
    # ==================================================
    fig, ax = plt.subplots(figsize=(9, 5))

    labels = [
        "Completed",
        "Incomplete",
        "Active",
        "Processing"
    ]

    vals = [
        len(completed),
        len(incomplete),
        len(active),
        len(processing)
    ]

    bars = ax.barh(
        labels,
        vals,
        color=[
            COLORS["green"],
            COLORS["red"],
            COLORS["yellow"],
            COLORS["blue"]
        ]
    )

    for b in bars:
        w = b.get_width()
        ax.text(
            w + 0.1,
            b.get_y() + b.get_height()/2,
            str(int(w)),
            va="center"
        )

    ax.set_title(
        "Interview Status Distribution"
    )

    plt.tight_layout()
    plt.savefig(
        REPORT_DIR / "02_interview_status.png",
        dpi=300
    )
    plt.close()

    # ==================================================
    # CHART 3 - SCORE COMPARISON
    # ==================================================
    fig, ax = plt.subplots(figsize=(10, 5))

    labels = [
        "Final",
        "Content",
        "Confidence",
        "Communication"
    ]

    vals = [
        avg_final,
        avg_content,
        avg_conf,
        avg_comm
    ]

    bars = ax.bar(
        labels,
        vals,
        color=[
            COLORS["blue"],
            COLORS["purple"],
            COLORS["green"],
            COLORS["cyan"]
        ]
    )

    for b in bars:
        h = b.get_height()

        ax.text(
            b.get_x()+b.get_width()/2,
            h+0.08,
            f"{h:.2f}",
            ha="center"
        )

    ax.set_ylim(0, 10)
    ax.set_title(
        "Average Score Comparison"
    )

    plt.tight_layout()
    plt.savefig(
        REPORT_DIR / "03_average_scores.png",
        dpi=300
    )
    plt.close()

    # ==================================================
    # CHART 4 - ERROR METRICS
    # ==================================================
    fig, ax = plt.subplots(figsize=(9, 5))

    labels = [
        "Incomplete %",
        "Mismatch %",
        "Garbage %"
    ]

    vals = [
        incomplete_rate,
        mismatch_rate,
        garbage_rate
    ]

    bars = ax.bar(
        labels,
        vals,
        color=[
            COLORS["red"],
            COLORS["yellow"],
            COLORS["purple"]
        ]
    )

    for b in bars:
        h = b.get_height()

        ax.text(
            b.get_x()+b.get_width()/2,
            h+0.15,
            f"{h:.1f}%",
            ha="center"
        )

    ax.set_title(
        "System Error Metrics"
    )

    plt.tight_layout()
    plt.savefig(
        REPORT_DIR / "04_error_metrics.png",
        dpi=300
    )
    plt.close()

    # ==================================================
    # CHART 5 - SCORE TREND
    # ==================================================
    fig, ax = plt.subplots(figsize=(11, 5))

    if len(final_scores) > 1:
        ax.plot(
            range(1, len(final_scores)+1),
            final_scores,
            marker="o",
            linewidth=2.5,
            color=COLORS["blue"]
        )

    ax.set_ylim(0, 10)
    ax.set_title(
        "Interview Performance Trend"
    )
    ax.set_xlabel("Interview Number")
    ax.set_ylabel("Final Score")

    plt.tight_layout()
    plt.savefig(
        REPORT_DIR / "05_score_trend.png",
        dpi=300
    )
    plt.close()

    # ==================================================
    # CHART 6 - CONTENT VS CONFIDENCE
    # ==================================================
    fig, ax = plt.subplots(figsize=(8, 6))

    if scatter_x:
        ax.scatter(
            scatter_x,
            scatter_y,
            color=COLORS["cyan"],
            alpha=0.7,
            s=60
        )

    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)

    ax.set_title(
        "Content Score vs Confidence Score"
    )

    ax.set_xlabel("Content Score")
    ax.set_ylabel("Confidence Score")

    plt.tight_layout()
    plt.savefig(
        REPORT_DIR / "06_content_vs_confidence.png",
        dpi=300
    )
    plt.close()

    # ==================================================
    # CHART 7 - SCORE DISTRIBUTION
    # ==================================================
    fig, ax = plt.subplots(figsize=(9, 5))

    bins = min(
        8,
        max(3, len(score_distribution))
    ) if score_distribution else 5

    ax.hist(
        score_distribution if score_distribution else [0],
        bins=bins,
        color=COLORS["blue"],
        edgecolor="black",
        alpha=0.8
    )

    ax.set_title(
        "Content Score Distribution"
    )
    ax.set_xlabel("Score")
    ax.set_ylabel("Frequency")

    plt.tight_layout()
    plt.savefig(
        REPORT_DIR / "07_score_distribution.png",
        dpi=300
    )
    plt.close()

    close_db()


if __name__ == "__main__":
    run_analysis()