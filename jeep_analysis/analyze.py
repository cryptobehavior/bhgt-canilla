#!/usr/bin/env python3
"""
Jeep Diagnostic Trend & Correlation Analyzer
----------------------------------------------
Reads the collected CSV dataset, identifies challenges,
finds trends, correlates variables, and outputs a cell-organized report.

Usage:
    python analyze.py                    # full report to stdout
    python analyze.py --report summary   # summary only
    python analyze.py --report trends    # trend analysis only
    python analyze.py --report corr      # correlations only
    python analyze.py --out reports/     # write CSV/text report files
"""

import argparse
import csv
import os
from collections import Counter, defaultdict
from datetime import datetime

from mitchell_codes import parse_dtc_list, summarize_dtcs

DATA_FILE = os.path.join(os.path.dirname(__file__), "data", "jeep_records.csv")
REPORTS_DIR = os.path.join(os.path.dirname(__file__), "reports")


# ---------------------------------------------------------------------------
# Data loading
# ---------------------------------------------------------------------------

def load_records() -> list[dict]:
    if not os.path.exists(DATA_FILE):
        return []
    with open(DATA_FILE, newline="") as f:
        return [r for r in csv.DictReader(f) if r.get("record_id")]


# ---------------------------------------------------------------------------
# Challenge identification (Mitchell1-style)
# ---------------------------------------------------------------------------

def identify_challenges(records: list[dict]) -> list[dict]:
    """Return each record annotated with parsed DTC details and severity."""
    challenged = []
    for r in records:
        dtcs = parse_dtc_list(r.get("dtc_codes", ""))
        max_severity = _max_severity(dtcs)
        challenged.append({
            **r,
            "_dtcs_parsed": dtcs,
            "_dtc_summary": summarize_dtcs(r.get("dtc_codes", "")),
            "_severity": max_severity,
        })
    return challenged


def _max_severity(dtcs: list[dict]) -> str:
    order = ["HIGH", "MEDIUM-HIGH", "MEDIUM", "LOW-MEDIUM", "LOW", ""]
    severities = [d.get("severity", "") for d in dtcs]
    for level in order:
        if level in severities:
            return level
    return "NONE"


# ---------------------------------------------------------------------------
# Summary
# ---------------------------------------------------------------------------

def summarize(records: list[dict]) -> dict:
    total = len(records)
    models = Counter(r.get("model", "Unknown") for r in records)
    systems = Counter(r.get("system_affected", "Unknown") for r in records)

    all_dtcs = []
    for r in records:
        all_dtcs.extend([d["code"] for d in parse_dtc_list(r.get("dtc_codes", ""))])
    dtc_freq = Counter(all_dtcs)

    costs = []
    for r in records:
        try:
            costs.append(float(r.get("repair_cost", "0").replace("$", "").replace(",", "")))
        except (ValueError, AttributeError):
            pass

    labor = []
    for r in records:
        try:
            labor.append(float(r.get("labor_hours", "0")))
        except (ValueError, AttributeError):
            pass

    return {
        "total_records": total,
        "models": dict(models.most_common()),
        "systems_affected": dict(systems.most_common()),
        "top_dtcs": dict(dtc_freq.most_common(10)),
        "avg_repair_cost": round(sum(costs) / len(costs), 2) if costs else 0,
        "avg_labor_hours": round(sum(labor) / len(labor), 2) if labor else 0,
        "total_revenue": round(sum(costs), 2),
    }


# ---------------------------------------------------------------------------
# Trend analysis
# ---------------------------------------------------------------------------

def find_trends(records: list[dict]) -> dict:
    """Group records by month and model to surface trends over time."""
    by_month: dict[str, list] = defaultdict(list)
    by_model: dict[str, list] = defaultdict(list)
    mileage_buckets: dict[str, list] = defaultdict(list)

    for r in records:
        # Monthly trend
        raw_date = r.get("date", "")
        try:
            d = datetime.strptime(raw_date, "%Y-%m-%d")
            month_key = d.strftime("%Y-%m")
        except (ValueError, TypeError):
            month_key = "unknown"
        by_month[month_key].append(r)

        # Model trend
        model = r.get("model", "Unknown")
        by_model[model].append(r)

        # Mileage band trend
        try:
            mi = int(float(r.get("mileage", "0").replace(",", "")))
            band = _mileage_band(mi)
        except (ValueError, AttributeError):
            band = "unknown"
        mileage_buckets[band].append(r)

    # Top DTC per month
    monthly_top_dtc = {}
    for month, recs in sorted(by_month.items()):
        codes = []
        for rec in recs:
            codes.extend([d["code"] for d in parse_dtc_list(rec.get("dtc_codes", ""))])
        top = Counter(codes).most_common(3)
        monthly_top_dtc[month] = {"record_count": len(recs), "top_dtcs": top}

    # System frequency per model
    model_systems = {}
    for model, recs in by_model.items():
        sys_counts = Counter(r.get("system_affected", "") for r in recs)
        model_systems[model] = {
            "record_count": len(recs),
            "top_systems": sys_counts.most_common(3),
        }

    # DTC frequency by mileage band
    mileage_dtc = {}
    for band, recs in sorted(mileage_buckets.items()):
        codes = []
        for rec in recs:
            codes.extend([d["code"] for d in parse_dtc_list(rec.get("dtc_codes", ""))])
        mileage_dtc[band] = {
            "record_count": len(recs),
            "top_dtcs": Counter(codes).most_common(5),
        }

    return {
        "monthly": monthly_top_dtc,
        "by_model": model_systems,
        "by_mileage_band": mileage_dtc,
    }


def _mileage_band(miles: int) -> str:
    if miles < 30000:
        return "0-30k"
    if miles < 60000:
        return "30k-60k"
    if miles < 100000:
        return "60k-100k"
    if miles < 150000:
        return "100k-150k"
    return "150k+"


# ---------------------------------------------------------------------------
# Correlation analysis
# ---------------------------------------------------------------------------

def find_correlations(records: list[dict]) -> list[dict]:
    """
    Find correlations between pairs of categorical/numerical fields.
    Returns a list of findings suitable for cell-organized output.
    """
    findings = []

    # 1. Mileage vs. system affected
    mile_system: dict[str, list] = defaultdict(list)
    for r in records:
        try:
            mi = int(float(r.get("mileage", "0").replace(",", "")))
            band = _mileage_band(mi)
        except (ValueError, AttributeError):
            band = "unknown"
        sys_ = r.get("system_affected", "")
        if sys_:
            mile_system[band].append(sys_)

    for band, systems in sorted(mile_system.items()):
        top = Counter(systems).most_common(1)
        if top:
            findings.append({
                "correlation": "Mileage vs System",
                "key": band,
                "finding": f"Most common system at {band}: {top[0][0]} ({top[0][1]} cases)",
            })

    # 2. Model vs. top DTC
    model_dtc: dict[str, list] = defaultdict(list)
    for r in records:
        model = r.get("model", "Unknown")
        for d in parse_dtc_list(r.get("dtc_codes", "")):
            model_dtc[model].append(d["code"])

    for model, codes in sorted(model_dtc.items()):
        top = Counter(codes).most_common(1)
        if top:
            findings.append({
                "correlation": "Model vs DTC",
                "key": model,
                "finding": f"Most frequent DTC on {model}: {top[0][0]} ({top[0][1]}x)",
            })

    # 3. System vs. average repair cost
    sys_costs: dict[str, list] = defaultdict(list)
    for r in records:
        sys_ = r.get("system_affected", "")
        try:
            cost = float(r.get("repair_cost", "0").replace("$", "").replace(",", ""))
            if cost > 0 and sys_:
                sys_costs[sys_].append(cost)
        except (ValueError, AttributeError):
            pass

    for sys_, costs in sorted(sys_costs.items()):
        avg = round(sum(costs) / len(costs), 2)
        findings.append({
            "correlation": "System vs Cost",
            "key": sys_,
            "finding": f"Avg repair cost for {sys_}: ${avg} ({len(costs)} records)",
        })

    # 4. Severity vs. labor hours
    sev_hours: dict[str, list] = defaultdict(list)
    challenged = identify_challenges(records)
    for r in challenged:
        sev = r.get("_severity", "NONE")
        try:
            hrs = float(r.get("labor_hours", "0"))
            if hrs > 0:
                sev_hours[sev].append(hrs)
        except (ValueError, AttributeError):
            pass

    for sev, hours in sorted(sev_hours.items()):
        avg = round(sum(hours) / len(hours), 2)
        findings.append({
            "correlation": "Severity vs Labor",
            "key": sev,
            "finding": f"Avg labor hours for {sev} severity: {avg}h ({len(hours)} records)",
        })

    return findings


# ---------------------------------------------------------------------------
# Cell-organized output (CSV)
# ---------------------------------------------------------------------------

def write_cell_report(records: list[dict], out_dir: str):
    os.makedirs(out_dir, exist_ok=True)

    summary = summarize(records)
    trends = find_trends(records)
    correlations = find_correlations(records)
    challenged = identify_challenges(records)

    # 1. Summary sheet
    summary_path = os.path.join(out_dir, "summary.csv")
    with open(summary_path, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["Metric", "Value"])
        w.writerow(["Total Records", summary["total_records"]])
        w.writerow(["Avg Repair Cost", f"${summary['avg_repair_cost']}"])
        w.writerow(["Avg Labor Hours", summary["avg_labor_hours"]])
        w.writerow(["Total Revenue", f"${summary['total_revenue']}"])
        w.writerow([])
        w.writerow(["Top Jeep Models", "Count"])
        for model, cnt in summary["models"].items():
            w.writerow([model, cnt])
        w.writerow([])
        w.writerow(["Top Systems Affected", "Count"])
        for sys_, cnt in summary["systems_affected"].items():
            w.writerow([sys_, cnt])
        w.writerow([])
        w.writerow(["Top 10 DTCs", "Count"])
        for code, cnt in summary["top_dtcs"].items():
            w.writerow([code, cnt])

    # 2. Challenge identification sheet
    challenge_path = os.path.join(out_dir, "challenges.csv")
    with open(challenge_path, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["Record ID", "Date", "Year", "Model", "Mileage",
                    "DTC Summary", "Severity", "System", "Diagnosis"])
        for r in challenged:
            w.writerow([
                r.get("record_id"), r.get("date"),
                r.get("year"), r.get("model"), r.get("mileage"),
                r.get("_dtc_summary"), r.get("_severity"),
                r.get("system_affected"), r.get("diagnosis"),
            ])

    # 3. Trends sheet
    trends_path = os.path.join(out_dir, "trends.csv")
    with open(trends_path, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["Period / Group", "Category", "Record Count", "Top Findings"])
        for month, data in trends["monthly"].items():
            top = ", ".join(f"{c}({n})" for c, n in data["top_dtcs"])
            w.writerow([month, "Monthly DTC Trend", data["record_count"], top])
        for model, data in trends["by_model"].items():
            top = ", ".join(f"{s}({n})" for s, n in data["top_systems"])
            w.writerow([model, "Model System Trend", data["record_count"], top])
        for band, data in trends["by_mileage_band"].items():
            top = ", ".join(f"{c}({n})" for c, n in data["top_dtcs"])
            w.writerow([band, "Mileage DTC Trend", data["record_count"], top])

    # 4. Correlations sheet
    corr_path = os.path.join(out_dir, "correlations.csv")
    with open(corr_path, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["Correlation Type", "Key", "Finding"])
        for c in correlations:
            w.writerow([c["correlation"], c["key"], c["finding"]])

    print(f"\nReports written to {out_dir}")
    print(f"  {summary_path}")
    print(f"  {challenge_path}")
    print(f"  {trends_path}")
    print(f"  {corr_path}")


# ---------------------------------------------------------------------------
# Stdout report
# ---------------------------------------------------------------------------

def print_report(section: str, records: list[dict]):
    if not records:
        print("No records found. Use collect.py to add data first.")
        return

    if section in ("summary", "all"):
        s = summarize(records)
        print("\n=== SUMMARY ===")
        print(f"  Total Records  : {s['total_records']}")
        print(f"  Avg Repair Cost: ${s['avg_repair_cost']}")
        print(f"  Avg Labor Hours: {s['avg_labor_hours']}")
        print(f"  Total Revenue  : ${s['total_revenue']}")
        print(f"\n  Models: {dict(list(s['models'].items())[:5])}")
        print(f"  Systems: {dict(list(s['systems_affected'].items())[:5])}")
        print(f"  Top DTCs: {dict(list(s['top_dtcs'].items())[:5])}")

    if section in ("trends", "all"):
        t = find_trends(records)
        print("\n=== TRENDS ===")
        print("  Monthly DTC Trends:")
        for month, data in sorted(t["monthly"].items())[-6:]:
            print(f"    {month}: {data['record_count']} records | "
                  f"Top DTCs: {data['top_dtcs']}")
        print("  By Mileage Band:")
        for band, data in sorted(t["by_mileage_band"].items()):
            print(f"    {band}: {data['record_count']} records | "
                  f"Top DTCs: {data['top_dtcs']}")

    if section in ("corr", "all"):
        corr = find_correlations(records)
        print("\n=== CORRELATIONS ===")
        last_type = None
        for c in corr:
            if c["correlation"] != last_type:
                print(f"\n  [{c['correlation']}]")
                last_type = c["correlation"]
            print(f"    {c['finding']}")

    if section in ("challenges", "all"):
        challenged = identify_challenges(records)
        high = [r for r in challenged if r["_severity"] == "HIGH"]
        print(f"\n=== CHALLENGES ({len(challenged)} records, {len(high)} HIGH severity) ===")
        for r in challenged[:20]:
            print(f"  [{r['record_id']}] {r['year']} {r['model']} "
                  f"| {r['_dtc_summary']} | Severity: {r['_severity']}")


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(description="Jeep Diagnostic Analyzer")
    parser.add_argument(
        "--report", choices=["summary", "trends", "corr", "challenges", "all"],
        default="all", help="Which section to display"
    )
    parser.add_argument(
        "--out", metavar="DIR", default=None,
        help="Write cell-organized CSV reports to this directory"
    )
    args = parser.parse_args()

    records = load_records()

    if args.out:
        out_dir = args.out if os.path.isabs(args.out) else os.path.join(
            os.path.dirname(__file__), args.out
        )
        write_cell_report(records, out_dir)
    else:
        print_report(args.report, records)


if __name__ == "__main__":
    main()
