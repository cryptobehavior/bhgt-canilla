"""
Mitchell1 DTC identifier reference and parser.

DTC format:
  P = Powertrain  B = Body  C = Chassis  U = Network
  0xxx = generic OBD-II  1xxx = manufacturer-specific
"""

SYSTEM_MAP = {
    "P": "Powertrain",
    "B": "Body",
    "C": "Chassis",
    "U": "Network / Communication",
}

GENERIC_SUBSYSTEM = {
    "P0": "Fuel & Air Metering / Auxiliary Emission Controls",
    "P01": "Fuel & Air Metering",
    "P02": "Fuel & Air Metering (Injector Circuit)",
    "P03": "Ignition System / Misfire",
    "P04": "Auxiliary Emission Controls",
    "P05": "Vehicle Speed / Idle Control",
    "P06": "Computer Output Circuit",
    "P07": "Transmission",
    "P08": "Transmission",
    "P09": "Transmission",
    "B0": "Occupant Safety",
    "B1": "Climate Control",
    "B2": "Body Electrical",
    "B3": "Communication",
    "C0": "Steering / Suspension / Brakes (ABS/Traction)",
    "U0": "Network Communication",
    "U1": "Network Communication",
    "U2": "Network Communication",
    "U3": "Network Communication",
}

# Common Jeep-specific DTCs seen in Mitchell1
JEEP_COMMON_DTCS = {
    "P0128": "Coolant Temperature Below Thermostat Regulating Temperature",
    "P0300": "Random/Multiple Cylinder Misfire Detected",
    "P0301": "Cylinder 1 Misfire Detected",
    "P0302": "Cylinder 2 Misfire Detected",
    "P0303": "Cylinder 3 Misfire Detected",
    "P0304": "Cylinder 4 Misfire Detected",
    "P0305": "Cylinder 5 Misfire Detected",
    "P0306": "Cylinder 6 Misfire Detected",
    "P0340": "Camshaft Position Sensor Circuit Malfunction (Bank 1)",
    "P0420": "Catalyst System Efficiency Below Threshold (Bank 1)",
    "P0440": "Evaporative Emission System Malfunction",
    "P0442": "EVAP System Small Leak Detected",
    "P0455": "EVAP System Gross Leak Detected",
    "P0456": "EVAP System Very Small Leak Detected",
    "P0505": "Idle Air Control System Malfunction",
    "P0562": "System Voltage Low",
    "P0700": "Transmission Control System Malfunction",
    "P0720": "Output Speed Sensor Circuit Malfunction",
    "P0740": "Torque Converter Clutch Circuit Malfunction",
    "P1281": "Engine Temperature Too Cold - Thermostat (Jeep-specific)",
    "P1491": "Radiator Fan Control Relay Circuit",
    "C100D": "Right Front Wheel Speed Sensor Circuit",
    "C100E": "Left Front Wheel Speed Sensor Circuit",
    "C1015": "Right Rear Wheel Speed Sensor Circuit",
    "C1016": "Left Rear Wheel Speed Sensor Circuit",
    "C121C": "Torque Request Signal Denied",
    "U0100": "Lost Communication With ECM/PCM",
    "U0101": "Lost Communication With TCM",
    "U0121": "Lost Communication With ABS Control Module",
    "U0140": "Lost Communication With Body Control Module",
    "U0155": "Lost Communication With Instrument Panel Cluster",
    "B1004": "Ignition Run Only Circuit Shorted",
    "B1B00": "Battery Voltage",
}

JEEP_MODELS = [
    "Wrangler", "Cherokee", "Grand Cherokee", "Compass", "Renegade",
    "Gladiator", "Commander", "Liberty", "Patriot", "Grand Wagoneer", "Wagoneer"
]

JEEP_SYSTEMS = [
    "Engine", "Transmission", "Transfer Case", "4WD/AWD",
    "ABS / Brakes", "Airbag / SRS", "Body Control", "EVAP",
    "Fuel System", "Ignition", "Suspension", "Electrical",
    "Cooling", "Exhaust / Emissions", "HVAC", "Network / CAN Bus"
]


def parse_dtc(code: str) -> dict:
    """Parse a single DTC code and return its Mitchell1-style breakdown."""
    code = code.strip().upper()
    if not code:
        return {}

    system_char = code[0] if code else ""
    system = SYSTEM_MAP.get(system_char, "Unknown System")
    description = JEEP_COMMON_DTCS.get(code, "")

    # Derive subsystem from first 2–3 chars
    subsystem = ""
    for key in (code[:3], code[:2]):
        if key in GENERIC_SUBSYSTEM:
            subsystem = GENERIC_SUBSYSTEM[key]
            break

    severity = _estimate_severity(code)

    return {
        "code": code,
        "system": system,
        "subsystem": subsystem,
        "description": description or "Refer to Mitchell1 for full description",
        "severity": severity,
    }


def parse_dtc_list(codes_str: str) -> list:
    """Parse a comma-separated string of DTC codes."""
    if not codes_str or str(codes_str).strip().lower() in ("", "nan", "none"):
        return []
    return [parse_dtc(c) for c in codes_str.split(",") if c.strip()]


def _estimate_severity(code: str) -> str:
    """Rough severity estimate based on code patterns."""
    critical = {"P0300", "P0301", "P0302", "P0303", "P0304", "P0305", "P0306",
                "U0100", "U0101", "C100D", "C100E", "C1015", "C1016"}
    if code in critical:
        return "HIGH"
    if code.startswith("U") or code.startswith("C"):
        return "MEDIUM-HIGH"
    if code.startswith("B"):
        return "LOW-MEDIUM"
    return "MEDIUM"


def summarize_dtcs(codes_str: str) -> str:
    """Return a one-line Mitchell1-style challenge summary for a record."""
    dtcs = parse_dtc_list(codes_str)
    if not dtcs:
        return "No DTCs recorded"
    parts = [f"{d['code']} ({d['system']})" for d in dtcs]
    return "; ".join(parts)
