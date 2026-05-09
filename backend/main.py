"""Vedic Astrology API — FastAPI wrapper around PyJHora."""

import json
import sys
import uuid
from datetime import datetime
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# PyJHora lives in the venv
VENV_SITE = str(Path.home() / "pyjhora-env/lib/python3.14/site-packages")
if VENV_SITE not in sys.path:
    sys.path.insert(0, VENV_SITE)

from jhora.horoscope.main import Horoscope  # noqa: E402
from jhora.panchanga import drik  # noqa: E402
from jhora.horoscope.chart import strength, dosha, raja_yoga  # noqa: E402
from jhora.horoscope.dhasa.graha import vimsottari  # noqa: E402

app = FastAPI(title="Vedic Astrology API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Constants ──────────────────────────────────────────────

SIGNS = [
    "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
    "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
]
PLANET_NAMES = {
    0: ("Sun", "Surya", "☉"),
    1: ("Moon", "Chandra", "☾"),
    2: ("Mars", "Mangala", "♂"),
    3: ("Mercury", "Budha", "☿"),
    4: ("Jupiter", "Guru", "♃"),
    5: ("Venus", "Shukra", "♀"),
    6: ("Saturn", "Shani", "♄"),
    7: ("Rahu", "Rahu", "☊"),
    8: ("Ketu", "Ketu", "☋"),
}
PLANET_IDS = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu"]

NAKSHATRAS = [
    "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
    "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
    "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
    "Moola", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta",
    "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
]

# ── Request / Response ─────────────────────────────────────

class CalculateRequest(BaseModel):
    date: str        # YYYY-MM-DD
    time: str        # HH:mm or HH:mm:ss
    place: str       # "Taipei,TW"
    lat: float
    lng: float
    tz: float        # e.g. 8.0
    timezone_id: str | None = None
    gender: str = "male"


# ── Helpers ────────────────────────────────────────────────

def parse_chart_houses(chart_list: list, lagna_index: int) -> list[dict]:
    """Convert PyJHora's chart list[12] into structured houses."""
    houses = []
    for i in range(12):
        sign_index = (lagna_index + i) % 12
        raw = chart_list[sign_index] if sign_index < len(chart_list) else ""
        planets = parse_planets_from_cell(raw, i + 1)
        houses.append({
            "house": i + 1,
            "sign": SIGNS[sign_index],
            "signIndex": sign_index,
            "planets": planets,
        })
    return houses


def parse_planets_from_cell(cell_text: str, house_num: int) -> list[dict]:
    """Parse planet strings like 'Sun☉\nMars♂' from a chart cell."""
    planets = []
    if not cell_text or not cell_text.strip():
        return planets

    for line in cell_text.strip().split("\n"):
        line = line.strip()
        if not line or "Ascendant" in line:
            continue
        retrograde = "℞" in line
        # Find which planet this is
        for pid, (en_name, sanskrit, symbol) in PLANET_NAMES.items():
            if en_name.lower() in line.lower() or symbol in line:
                planets.append({
                    "id": PLANET_IDS[pid],
                    "name": en_name,
                    "sanskrit": sanskrit,
                    "symbol": symbol,
                    "sign": "",  # filled later
                    "signIndex": -1,
                    "degree": 0.0,
                    "house": house_num,
                    "nakshatra": "",
                    "pada": 0,
                    "retrograde": retrograde,
                })
                break

    return planets


def get_lagna_index(chart_list: list) -> int:
    """Find which sign index contains 'Ascendant'."""
    for i, cell in enumerate(chart_list):
        if "Ascendant" in str(cell):
            return i
    return 0


def format_shadbala(sb: tuple) -> list[dict]:
    """Convert shadbala tuple into metrics list."""
    # sb has 9 lists: [Sthana, Dig, Kaala, Chesta, Naisargika, Drig, TOTAL, Rupas, Ratio]
    if not sb or len(sb) < 9:
        return []
    ratios = sb[8]  # Ratio list, one per planet
    metrics = []
    for i, ratio in enumerate(ratios):
        if i >= 9:
            break
        name = PLANET_NAMES.get(i, (f"Planet{i}",))[0]
        r = float(ratio) if ratio else 0.0
        metrics.append({
            "label": name,
            "value": f"{r:.2f}",
            "ratio": round(r / max(float(ratios[0]) if ratios[0] else 1, 0.01), 2),
            "status": "weak" if r < 1.0 else None,
        })
    return metrics


def format_bhava_bala(bb: tuple) -> list[dict]:
    """Convert bhava bala tuple into metrics list."""
    if not bb or len(bb) < 3:
        return []
    ratios = bb[2]  # Ratio list, 12 values
    metrics = []
    max_r = max(float(r) for r in ratios) if ratios else 1.0
    for i, ratio in enumerate(ratios):
        if i >= 12:
            break
        r = float(ratio) if ratio else 0.0
        ordinal = f"{i+1}{'st' if i==0 else 'nd' if i==1 else 'rd' if i==2 else 'th'}"
        metrics.append({
            "label": ordinal,
            "value": f"{r:.2f}",
            "ratio": round(r / max(max_r, 0.01), 2),
            "status": "weakest" if r == min(float(x) for x in ratios) else None,
        })
    return metrics


def format_dasha(dasha_result: tuple) -> list[dict]:
    """Convert vimsottari dasha result into structured periods.

    PyJHora returns: (birth_nakshatra_tuple, list_of_periods)
    Each period: [maha_planet_id, antar_planet_id, date_string]
    """
    periods = []
    if not dasha_result or len(dasha_result) < 2:
        return periods

    entries = dasha_result[1]  # The actual period list
    if not isinstance(entries, list):
        return periods

    prev_maha = None
    maha_start = ""

    for i, entry in enumerate(entries):
        if not entry or len(entry) < 3:
            continue
        maha_id = entry[0]
        antar_id = entry[1]
        date_str = entry[2] if len(entry) > 2 else ""

        # Clean the date string: "1981-06-02 05:48:43 AM" -> "1981-06-02"
        clean_date = str(date_str).split(" ")[0] if date_str else ""

        maha_name = PLANET_NAMES.get(maha_id, (f"Planet{maha_id}",))[0]
        antar_name = PLANET_NAMES.get(antar_id, (f"Planet{antar_id}",))[0]

        # Track maha dasha boundaries
        if maha_id != prev_maha:
            if prev_maha is not None:
                prev_maha_name = PLANET_NAMES.get(prev_maha, (f"Planet{prev_maha}",))[0]
                periods.append({
                    "planet": prev_maha_name,
                    "start": maha_start,
                    "end": clean_date,
                    "level": "maha",
                })
            maha_start = clean_date
            prev_maha = maha_id

        # Find end date for this antar (next entry's date)
        antar_end = ""
        if i + 1 < len(entries):
            antar_end = str(entries[i + 1][2]).split(" ")[0] if entries[i + 1][2] else ""

        periods.append({
            "planet": antar_name,
            "start": clean_date,
            "end": antar_end,
            "level": "antar",
            "mahaPlanet": maha_name,
        })

    # Close last maha dasha
    if prev_maha is not None:
        prev_maha_name = PLANET_NAMES.get(prev_maha, (f"Planet{prev_maha}",))[0]
        last_date = str(entries[-1][2]).split(" ")[0] if entries else ""
        periods.append({
            "planet": prev_maha_name,
            "start": maha_start,
            "end": last_date,
            "level": "maha",
        })

    return periods


def parse_planet_info(info: dict) -> dict[str, dict]:
    """Parse planet positions from info dict.

    Keys like 'Raasi-Jupiter♃℞': '♍︎Virgo 13° 25' 9" (Bhratri Karaka)'
    Returns dict keyed by planet id with degree, nakshatra, karaka info.
    """
    import re
    planet_data = {}

    for key, value in info.items():
        if not key.startswith("Raasi-"):
            continue
        val_str = str(value)

        # Match planet name from key
        matched_pid = None
        for pid, (en_name, sanskrit, symbol) in PLANET_NAMES.items():
            if en_name in key or symbol in key:
                matched_pid = pid
                break
        if matched_pid is None:
            continue

        pid_str = PLANET_IDS[matched_pid]

        # Parse degree: "13° 25' 9\""
        degree = 0.0
        deg_match = re.search(r"(\d+)°\s*(\d+)['\u2019]\s*(\d+)", val_str)
        if deg_match:
            d, m, s = int(deg_match.group(1)), int(deg_match.group(2)), int(deg_match.group(3))
            degree = d + m / 60.0 + s / 3600.0

        # Parse Karaka: "(Atma Karaka)" or "(Bhratri Karaka)"
        karaka = ""
        karaka_match = re.search(r"\(([^)]+Karaka)\)", val_str)
        if karaka_match:
            karaka = karaka_match.group(1)

        # Calculate nakshatra from absolute longitude
        # Each sign = 30°, each nakshatra = 13°20' = 13.333°
        sign_index = -1
        for si, sign in enumerate(SIGNS):
            if sign in val_str:
                sign_index = si
                break

        abs_degree = sign_index * 30 + degree if sign_index >= 0 else 0
        nak_index = int(abs_degree / (360 / 27))
        pada = int((abs_degree % (360 / 27)) / (360 / 108)) + 1
        nakshatra = NAKSHATRAS[nak_index] if 0 <= nak_index < 27 else ""

        # Dignity
        dignity = None
        if "Exalted" in val_str or "exalted" in val_str:
            dignity = "exalted"
        elif "Debilitated" in val_str or "debilitated" in val_str:
            dignity = "debilitated"
        elif "Own" in val_str or "own" in val_str:
            dignity = "own"

        planet_data[pid_str] = {
            "degree": round(degree, 4),
            "nakshatra": nakshatra,
            "pada": pada,
            "karaka": karaka,
            "dignity": dignity,
        }

    return planet_data


def format_yogas(ry_result: tuple) -> list[dict]:
    """Parse raja yoga result tuple into structured list."""
    yogas = []
    if not ry_result or not isinstance(ry_result, tuple) or len(ry_result) < 1:
        return yogas

    yoga_dict = ry_result[0]
    if not isinstance(yoga_dict, dict):
        return yogas

    for yoga_key, details in yoga_dict.items():
        name = yoga_key.replace("_", " ").title()
        summary = ""
        if isinstance(details, list) and len(details) > 0:
            # details[0] = planet pairs, details[1] = yoga name, details[2+] = description
            name = details[1] if len(details) > 1 else name
            summary = details[2][:200] if len(details) > 2 else details[0]

        yogas.append({
            "name": name,
            "strength": "strong",
            "summary": summary,
        })

    return yogas


def parse_arudha_padas(info: dict) -> list[dict]:
    """Extract Arudha Pada data from info dict."""
    padas = []
    pada_keys = {
        "D-1-Arudha Lagna (AL)": ("AL", "外在形象"),
        "D-1-Dhanarudha (A2)": ("A2", "財富形象"),
        "D-1-Bhatrarudha (A3)": ("A3", "溝通形象"),
        "D-1-Matri Pada (A4)": ("A4", "家庭形象"),
        "D-1-Mantra Pada (A5)": ("A5", "修行形象"),
        "D-1-Roga Pada (A6)": ("A6", "健康形象"),
        "D-1-Dara Pada (A7)": ("A7", "伴侶形象"),
        "D-1-Mrityu Pada (A8)": ("A8", "轉化形象"),
        "D-1-Bhagya Pada (A9)": ("A9", "福德形象"),
        "D-1-Karma Pada (A10)": ("A10", "事業形象"),
    }

    for key, (code, meaning) in pada_keys.items():
        if key in info:
            # Value like "♎︎Libra"
            val = str(info[key])
            sign = ""
            for s in SIGNS:
                if s in val:
                    sign = s
                    break
            padas.append({"code": code, "sign": sign, "meaning": meaning})

    return padas


# ── Main Endpoint ──────────────────────────────────────────

@app.post("/calculate")
def calculate(req: CalculateRequest):
    try:
        parts = req.date.split("-")
        year, month, day = int(parts[0]), int(parts[1]), int(parts[2])
        time_str = req.time if ":" in req.time else req.time + ":00"
        if time_str.count(":") == 1:
            time_str += ":00"

        dob = drik.Date(year, month, day)
        h = Horoscope(
            place_with_country_code=req.place,
            latitude=req.lat,
            longitude=req.lng,
            timezone_offset=req.tz,
            date_in=dob,
            birth_time=time_str,
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to create horoscope: {e}")

    # D-1 Rasi Chart
    try:
        info, chart_list, count = h.get_horoscope_information_for_chart(divisional_chart_factor=1)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chart calculation failed: {e}")

    lagna_index = get_lagna_index(chart_list)
    houses = parse_chart_houses(chart_list, lagna_index)

    # Parse detailed planet positions from info
    planet_details = parse_planet_info(info)

    # Collect all planets from houses, enrich with degree/nakshatra/karaka
    all_planets = []
    for house in houses:
        for p in house["planets"]:
            p["sign"] = house["sign"]
            p["signIndex"] = house["signIndex"]
            details = planet_details.get(p["id"], {})
            p["degree"] = details.get("degree", 0.0)
            p["nakshatra"] = details.get("nakshatra", "")
            p["pada"] = details.get("pada", 0)
            if details.get("dignity"):
                p["dignity"] = details["dignity"]
            all_planets.append(p)

    # Find Atma Karaka
    atma_karaka = ""
    for pid_str, details in planet_details.items():
        if "Atma Karaka" in details.get("karaka", ""):
            idx = PLANET_IDS.index(pid_str) if pid_str in PLANET_IDS else -1
            if idx >= 0:
                atma_karaka = PLANET_NAMES[idx][0]
            break

    # Panchanga
    panchanga = {}
    try:
        cal = h.get_calendar_information()
        if cal and isinstance(cal, dict):
            panchanga = cal
    except Exception:
        pass

    # Shadbala
    shadbala_metrics = []
    try:
        sb = strength.shad_bala(h.julian_day, h.Place)
        shadbala_metrics = format_shadbala(sb)
    except Exception:
        pass

    # Bhava Bala
    bhava_metrics = []
    try:
        bb = strength.bhava_bala(h.julian_day, h.Place)
        bhava_metrics = format_bhava_bala(bb)
    except Exception:
        pass

    # Dosha
    dosha_results = []
    try:
        dd = dosha.get_dosha_details(h.julian_day, h.Place)
        if dd:
            dosha_results = dd if isinstance(dd, list) else [dd]
    except Exception:
        pass

    # Raja Yoga
    yoga_results = []
    try:
        ry = raja_yoga.get_raja_yoga_details(h.julian_day, h.Place)
        yoga_results = format_yogas(ry)
    except Exception:
        pass

    # Vimsottari Dasha
    dasha_periods = []
    try:
        vd = vimsottari.get_vimsottari_dhasa_bhukthi(h.julian_day, h.Place)
        dasha_periods = format_dasha(vd)
    except Exception:
        pass

    # Arudha Padas
    arudha_padas = parse_arudha_padas(info)

    # Divisional charts
    divisional = {}
    for factor, key in [(9, "D-9"), (10, "D-10"), (20, "D-20"), (24, "D-24"), (30, "D-30"), (60, "D-60")]:
        try:
            d_info, d_chart, d_count = h.get_horoscope_information_for_chart(divisional_chart_factor=factor)
            d_lagna = get_lagna_index(d_chart)
            divisional[key] = {
                "lagnaSign": SIGNS[d_lagna],
                "houses": parse_chart_houses(d_chart, d_lagna),
            }
        except Exception:
            pass

    # Find key signs
    moon_planet = next((p for p in all_planets if p["id"] == "moon"), None)
    sun_planet = next((p for p in all_planets if p["id"] == "sun"), None)

    # Current dasha (filter to current date)
    now_str = datetime.now().strftime("%Y-%m-%d")
    current_dasha = []
    for p in dasha_periods:
        if p["start"] <= now_str <= p["end"]:
            current_dasha.append(p)
    if not current_dasha and dasha_periods:
        current_dasha = dasha_periods[:3]

    chart_id = str(uuid.uuid4())

    # Build response matching VedicChartData type
    response = {
        "id": chart_id,
        "birthData": {
            "name": "",
            "date": req.date,
            "time": req.time,
            "city": req.place.split(",")[0] if "," in req.place else req.place,
            "countryCode": req.place.split(",")[1] if "," in req.place else "",
            "latitude": req.lat,
            "longitude": req.lng,
            "timezone": req.tz,
            "timeZoneId": req.timezone_id or "",
            "gender": req.gender,
        },
        "ayanamsa": "Lahiri (Chitrapaksha)",
        "lagnaSign": SIGNS[lagna_index],
        "moonSign": moon_planet["sign"] if moon_planet else "",
        "sunSign": sun_planet["sign"] if sun_planet else "",
        "atmaKaraka": atma_karaka,
        "houses": houses,
        "planets": all_planets,
        "currentDasha": current_dasha,
        "yogas": yoga_results,
        "generatedAt": datetime.now().isoformat(),
        "source": "pyjhora",

        # Extended data for 18-section report
        "panchanga": panchanga,
        "shadbala": shadbala_metrics,
        "bhavaBala": bhava_metrics,
        "doshas": dosha_results,
        "divisionalCharts": divisional,
        "allDashaPeriods": dasha_periods,
        "arudhaPadas": arudha_padas,
        "charaKarakas": [
            {"karaka": details.get("karaka", ""), "planet": PLANET_NAMES[PLANET_IDS.index(pid)][0] if pid in PLANET_IDS else pid}
            for pid, details in planet_details.items()
            if details.get("karaka")
        ],
        "raw": {
            "info": str(info)[:2000] if info else "",
        },
    }

    return response


@app.get("/health")
def health():
    return {"status": "ok", "engine": "PyJHora"}
