#!/usr/bin/env python3
"""
Jeep Diagnostic Data Collector
--------------------------------
Interactively records vehicle diagnostic info in the format
expected by Mitchell1, then appends it to the master CSV dataset.

Usage:
    python collect.py               # interactive entry
    python collect.py --paste       # paste a block of text (Mitchell1 copy-paste)
    python collect.py --list        # list recent records
"""

import argparse
import csv
import os
import sys
import uuid
from datetime import date

from mitchell_codes import (
    JEEP_MODELS,
    JEEP_SYSTEMS,
    summarize_dtcs,
    parse_dtc_list,
)

DATA_FILE = os.path.join(os.path.dirname(__file__), "data", "jeep_records.csv")

FIELDS = [
    "record_id", "date", "vin", "year", "model", "trim", "mileage",
    "dtc_codes", "mitchell_id", "symptoms", "system_affected", "diagnosis",
    "repair_action", "parts_replaced", "labor_hours", "repair_cost",
    "technician", "notes",
]


def _ensure_data_file():
    os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
    if not os.path.exists(DATA_FILE):
        with open(DATA_FILE, "w", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=FIELDS)
            writer.writeheader()


def _prompt(label, default="", choices=None):
    suffix = f" [{default}]" if default else ""
    if choices:
        print(f"  Options: {', '.join(choices)}")
    val = input(f"  {label}{suffix}: ").strip()
    return val if val else default


def interactive_entry():
    print("\n=== Jeep Diagnostic Record Entry ===")
    print("(Press Enter to skip optional fields)\n")

    record = {
        "record_id": str(uuid.uuid4())[:8].upper(),
        "date": str(date.today()),
    }

    record["vin"] = _prompt("VIN (17-char)")
    record["year"] = _prompt("Year", default="2024")
    record["model"] = _prompt("Jeep Model", choices=JEEP_MODELS)
    record["trim"] = _prompt("Trim Level (e.g. Sport, Rubicon, Laredo)")
    record["mileage"] = _prompt("Odometer (miles)")
    record["dtc_codes"] = _prompt("DTC Codes (comma-separated, e.g. P0420,P0455)")
    record["mitchell_id"] = _prompt("Mitchell1 Vehicle / Diagnosis ID")
    record["symptoms"] = _prompt("Customer Reported Symptoms")
    record["system_affected"] = _prompt("Primary System Affected", choices=JEEP_SYSTEMS)
    record["diagnosis"] = _prompt("Technician Diagnosis")
    record["repair_action"] = _prompt("Repair Action Taken")
    record["parts_replaced"] = _prompt("Parts Replaced")
    record["labor_hours"] = _prompt("Labor Hours")
    record["repair_cost"] = _prompt("Total Repair Cost ($)")
    record["technician"] = _prompt("Technician Name / ID")
    record["notes"] = _prompt("Additional Notes")

    # Echo DTC summary back (Mitchell1-style challenge identification)
    if record["dtc_codes"]:
        print(f"\n  Mitchell1 Challenge Summary: {summarize_dtcs(record['dtc_codes'])}")
        dtcs = parse_dtc_list(record["dtc_codes"])
        for d in dtcs:
            print(f"    {d['code']}: {d['description']}  [Severity: {d['severity']}]")

    confirm = input("\nSave this record? (y/n) [y]: ").strip().lower()
    if confirm in ("", "y"):
        _write_record(record)
        print(f"  Saved record {record['record_id']} to {DATA_FILE}")
    else:
        print("  Record discarded.")


def paste_entry(text: str):
    """
    Parse a block of text copied from Mitchell1 or similar source.
    Looks for common key: value patterns.
    """
    import re

    mapping = {
        "vin": r"VIN[:\s]+([A-Z0-9]{17})",
        "year": r"Year[:\s]+(\d{4})",
        "model": r"Model[:\s]+([\w\s]+?)(?:\n|Trim|$)",
        "trim": r"Trim[:\s]+([\w\s]+?)(?:\n|Mileage|$)",
        "mileage": r"(?:Mileage|Odometer)[:\s]+([\d,]+)",
        "dtc_codes": r"(?:DTC|Code)[s]?[:\s]+((?:[PBCU]\d{4}[,\s]*)+)",
        "mitchell_id": r"Mitchell[:\s]+ID[:\s]+([\w\-]+)",
        "symptoms": r"Symptom[s]?[:\s]+(.+?)(?:\n|Diagnosis|$)",
        "diagnosis": r"Diagnosis[:\s]+(.+?)(?:\n|Repair|$)",
    }

    record = {
        "record_id": str(uuid.uuid4())[:8].upper(),
        "date": str(date.today()),
    }

    for field, pattern in mapping.items():
        m = re.search(pattern, text, re.IGNORECASE | re.MULTILINE)
        record[field] = m.group(1).strip() if m else ""

    # Fill blanks with empty string
    for f in FIELDS:
        record.setdefault(f, "")

    print("\n=== Parsed from Paste ===")
    for k, v in record.items():
        if v:
            print(f"  {k}: {v}")

    if record["dtc_codes"]:
        print(f"\n  Mitchell1 Challenge Summary: {summarize_dtcs(record['dtc_codes'])}")

    confirm = input("\nSave? (y/n) [y]: ").strip().lower()
    if confirm in ("", "y"):
        _write_record(record)
        print(f"  Saved record {record['record_id']}")


def list_records(n=10):
    if not os.path.exists(DATA_FILE):
        print("No records yet.")
        return
    with open(DATA_FILE, newline="") as f:
        rows = list(csv.DictReader(f))
    recent = rows[-n:]
    print(f"\n=== Last {len(recent)} Records ===")
    for r in recent:
        dtc_summary = summarize_dtcs(r.get("dtc_codes", ""))
        print(
            f"  [{r['record_id']}] {r['date']}  "
            f"{r['year']} Jeep {r['model']} ({r['mileage']} mi)  "
            f"DTCs: {dtc_summary}"
        )


def _write_record(record: dict):
    _ensure_data_file()
    with open(DATA_FILE, "a", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS)
        writer.writerow({f: record.get(f, "") for f in FIELDS})


def main():
    parser = argparse.ArgumentParser(description="Jeep Diagnostic Data Collector")
    parser.add_argument("--paste", action="store_true", help="Paste Mitchell1 text block")
    parser.add_argument("--list", action="store_true", help="List recent records")
    args = parser.parse_args()

    _ensure_data_file()

    if args.list:
        list_records()
    elif args.paste:
        print("Paste Mitchell1 text below, then press Ctrl+D (or Ctrl+Z on Windows):")
        text = sys.stdin.read()
        paste_entry(text)
    else:
        interactive_entry()


if __name__ == "__main__":
    main()
