"""SamvadTransit FastAPI backend.

Endpoints:
  GET  /
  GET  /api/stops
  GET  /api/meta
  GET  /api/reports
  POST /api/reports
  POST /api/parse
  POST /api/plan
  POST /api/bus-lens

Environment variables:
  GEMINI_API_KEY  - Gemini API key (optional; falls back cleanly offline)
  GEMINI_MODEL    - default: gemini-flash-latest
  MAPS_API_KEY    - optional Google Maps JavaScript API key
"""

from __future__ import annotations

import base64
import json
import os
import re
from pathlib import Path
from typing import Any, Dict, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field

import routes

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-flash-latest").strip() or "gemini-flash-latest"
MAPS_API_KEY = os.getenv("MAPS_API_KEY", "").strip()

genai_client = None
if GEMINI_API_KEY:
    try:
        from google import genai
        from google.genai import types as genai_types

        genai_client = genai.Client(api_key=GEMINI_API_KEY)
    except Exception as exc:  # pragma: no cover
        print(f"[SamvadTransit] Gemini SDK init failed, running offline fallback: {exc}")
        genai_client = None
        genai_types = None
else:
    genai_types = None

app = FastAPI(title="SamvadTransit", description="Accessible multilingual transit planner for Chhatrapati Sambhajinagar")
STATIC_INDEX = Path(__file__).parent / "static" / "index.html"


def _safe_json(text: Optional[str]) -> Optional[Dict[str, Any]]:
    if not text:
        return None
    cleaned = re.sub(r"^```json\s*|\s*```$", "", text.strip(), flags=re.IGNORECASE)
    try:
        data = json.loads(cleaned)
        return data if isinstance(data, dict) else None
    except Exception:
        return None


class ReportInput(BaseModel):
    stop_id: str
    condition: str
    note: str = Field(min_length=3, max_length=280)
    rider_name: Optional[str] = "Local Rider"


class ParseInput(BaseModel):
    query: str = Field(min_length=1, max_length=400)


class PlanInput(BaseModel):
    start_id: str
    destination_id: str
    persona: str = "regular"
    language: str = "en"
    return_time: str = "19:30"
    step_free_only: bool = False
    no_transfer: bool = False


class BusLensInput(BaseModel):
    image_base64: str
    mime_type: str = "image/jpeg"
    expected_service: str = "B1"
    expected_destination: str = "Prozone Mall"
    expected_fare: float = 15
    mode_hint: str = "bus_board"
    sample_label: Optional[str] = ""


@app.get("/")
def serve_index():
    return FileResponse(STATIC_INDEX)


@app.get("/api/stops")
def api_stops():
    return {
        "demo_data": True,
        "notice": routes.DEMO_NOTICE,
        "stops": routes.STOPS,
    }


@app.get("/api/meta")
def api_meta():
    return {
        "app_name": "SamvadTransit",
        "city": "Chhatrapati Sambhajinagar, India",
        "demo_data": True,
        "notice": routes.DEMO_NOTICE,
        "stop_count": len(routes.STOPS),
        "service_count": routes.get_service_count(),
        "gemini_configured": bool(genai_client),
        "gemini_model": GEMINI_MODEL,
        "maps_configured": bool(MAPS_API_KEY),
        "maps_api_key": MAPS_API_KEY if MAPS_API_KEY else None,
    }


@app.get("/api/reports")
def api_get_reports(stop_id: Optional[str] = Query(default=None)):
    return {"demo_data": True, "reports": routes.get_reports(stop_id)}


@app.post("/api/reports", status_code=201)
def api_post_report(payload: ReportInput):
    allowed = {"good", "crowded", "delay", "ramp_blocked", "dark_stop", "waterlogged"}
    if payload.stop_id not in routes.STOP_MAP:
        raise HTTPException(status_code=400, detail="Please choose a valid Chhatrapati Sambhajinagar stop.")
    if payload.condition not in allowed:
        raise HTTPException(status_code=400, detail="Please select a valid stop condition.")
    report = routes.add_report(payload.stop_id, payload.condition, payload.note, payload.rider_name or "Local Rider")
    return {"demo_data": True, "report": report}


@app.post("/api/parse")
def api_parse(payload: ParseInput):
    query = payload.query.strip()
    fallback = routes.parse_query_offline(query)
    if not genai_client:
        return {
            **fallback,
            "start_name": routes.STOP_MAP[fallback["start_id"]]["name"] if fallback["start_id"] else None,
            "destination_name": routes.STOP_MAP[fallback["destination_id"]]["name"] if fallback["destination_id"] else None,
            "raw_query": query,
            "gemini_status": "offline_fallback",
            "gemini_note": "Offline multilingual keyword parser active (no GEMINI_API_KEY).",
        }

    stop_catalog = "\n".join(f"{s['id']}: {s['name']} ({s['name_mr']} / {s['name_hi']})" for s in routes.STOPS)
    prompt = (
        "Extract ONLY transit request fields for Chhatrapati Sambhajinagar. "
        "Never invent routes, fares, or times. Return strict JSON with keys: "
        "start_id, destination_id, persona (regular|student|elderly|wheelchair), "
        "language (en|mr|hi), return_time (24h HH:MM), step_free_only (bool), no_transfer (bool).\n\n"
        f"Valid stops:\n{stop_catalog}\n\nUser message: {query}"
    )

    try:
        resp = genai_client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
            config=genai_types.GenerateContentConfig(response_mime_type="application/json"),
        )
        parsed = _safe_json(getattr(resp, "text", None))
        if not parsed:
            raise ValueError("Invalid JSON response")
        sid = parsed.get("start_id") if parsed.get("start_id") in routes.STOP_MAP else fallback["start_id"]
        did = parsed.get("destination_id") if parsed.get("destination_id") in routes.STOP_MAP else fallback["destination_id"]
        persona = parsed.get("persona") if parsed.get("persona") in ("regular", "student", "elderly", "wheelchair") else fallback["persona"]
        lang = parsed.get("language") if parsed.get("language") in ("en", "mr", "hi") else fallback["language"]
        rt = str(parsed.get("return_time", ""))
        if not re.match(r"^\d{2}:\d{2}$", rt):
            rt = fallback["return_time"]
        return {
            "start_id": sid,
            "destination_id": did,
            "start_name": routes.STOP_MAP[sid]["name"] if sid else None,
            "destination_name": routes.STOP_MAP[did]["name"] if did else None,
            "persona": persona,
            "language": lang,
            "return_time": rt,
            "step_free_only": bool(parsed.get("step_free_only") or fallback["step_free_only"]),
            "no_transfer": bool(parsed.get("no_transfer") or fallback["no_transfer"]),
            "raw_query": query,
            "gemini_status": "live",
            "gemini_note": f"Parsed by Gemini ({GEMINI_MODEL}). Routes & fares remain Python-calculated.",
        }
    except Exception as exc:
        print(f"[SamvadTransit] /api/parse fallback: {exc}")
        return {
            **fallback,
            "start_name": routes.STOP_MAP[fallback["start_id"]]["name"] if fallback["start_id"] else None,
            "destination_name": routes.STOP_MAP[fallback["destination_id"]]["name"] if fallback["destination_id"] else None,
            "raw_query": query,
            "gemini_status": "offline_fallback",
            "gemini_note": "Gemini unavailable — used offline keyword parser.",
        }


@app.post("/api/plan")
def api_plan(payload: PlanInput):
    if payload.start_id not in routes.STOP_MAP or payload.destination_id not in routes.STOP_MAP:
        raise HTTPException(status_code=400, detail="Select valid start and destination stops.")
    persona = payload.persona if payload.persona in ("regular", "student", "elderly", "wheelchair") else "regular"
    lang = payload.language if payload.language in ("en", "mr", "hi") else "en"
    ret_time = payload.return_time if re.match(r"^\d{1,2}:\d{2}$", payload.return_time) else "19:30"

    core = routes.plan_journey(
        start_id=payload.start_id,
        dest_id=payload.destination_id,
        persona=persona,
        language=lang,
        return_time=ret_time,
        step_free_only=payload.step_free_only,
        no_transfer=payload.no_transfer,
    )

    def offline_summary() -> str:
        rec = core.get("recommended")
        if not rec:
            return core["tradeoff_comparison"]
        svcs = " → ".join(f"{l['service_code']} ({l['minutes']}m)" for l in rec["legs"])
        if lang == "mr":
            return f"शिफारस केलेला मार्ग: {svcs}. एकूण वेळ {rec['total_minutes']} मिनिटे, भाडे ₹{rec['total_fare']}, {rec['transfers']} बदल."
        if lang == "hi":
            return f"सुझाया गया मार्ग: {svcs}। कुल समय {rec['total_minutes']} मिनट, किराया ₹{rec['total_fare']}, {rec['transfers']} बदलाव।"
        return f"Take {svcs} for {rec['total_minutes']} min at ₹{rec['total_fare']} ({rec['transfers']} transfer(s)). {core['tradeoff_comparison']}"

    if not genai_client or not core.get("recommended"):
        return {
            **core,
            "explanation": offline_summary(),
            "gemini_status": "offline_fallback",
            "gemini_note": "Deterministic route summary (offline fallback).",
        }

    lang_name = "simple Marathi (Devanagari)" if lang == "mr" else "simple Hindi (Devanagari)" if lang == "hi" else "simple English"
    rec = core["recommended"]
    facts = {
        "origin": core["origin"]["name"],
        "destination": core["destination"]["name"],
        "persona": persona,
        "legs": [{"mode": l["mode"], "code": l["service_code"], "from": l["from_name"], "to": l["to_name"], "minutes": l["minutes"], "fare": l["fare"], "step_free": l["step_free"]} for l in rec["legs"]],
        "total_minutes": rec["total_minutes"],
        "total_fare": rec["total_fare"],
        "transfers": rec["transfers"],
        "last_service": rec["earliest_last_service"],
        "tradeoff": core["tradeoff_comparison"],
    }
    try:
        resp = genai_client.models.generate_content(
            model=GEMINI_MODEL,
            contents=(
                f"Explain this PRE-CALCULATED Chhatrapati Sambhajinagar transit route in 2-3 short friendly sentences in {lang_name}. "
                f"NEVER invent or change any route number, fare, stop name, or minute value.\n{json.dumps(facts, ensure_ascii=False)}"
            ),
        )
        text = (getattr(resp, "text", None) or "").strip() or offline_summary()
        return {
            **core,
            "explanation": text,
            "gemini_status": "live",
            "gemini_note": f"Python-calculated route explained by Gemini ({GEMINI_MODEL}).",
        }
    except Exception as exc:
        print(f"[SamvadTransit] /api/plan fallback: {exc}")
        return {
            **core,
            "explanation": offline_summary(),
            "gemini_status": "offline_fallback",
            "gemini_note": "Gemini unavailable — showing verified deterministic summary.",
        }


@app.post("/api/bus-lens")
def api_bus_lens(payload: BusLensInput):
    raw_b64 = payload.image_base64.split(",", 1)[1] if "," in payload.image_base64 else payload.image_base64

    def offline_result() -> Dict[str, Any]:
        if payload.sample_label == "match":
            return {
                "verdict": "confirmed",
                "confidence": "medium",
                "headline": "Demo photo matches expected service",
                "explanation": f"Offline demo check matched {payload.expected_service} to {payload.expected_destination} (₹{int(payload.expected_fare)}).",
                "detected_service": payload.expected_service,
                "detected_destination": payload.expected_destination,
                "detected_fare": int(payload.expected_fare),
                "checks": {"service_match": "match", "destination_match": "match", "fare_match": "match"},
                "advice": "Confirm with conductor if unsure.",
                "gemini_status": "offline_fallback",
                "gemini_note": "Offline demo verifier active.",
            }
        if payload.sample_label == "mismatch":
            return {
                "verdict": "mismatch",
                "confidence": "medium",
                "headline": "Wrong service — do NOT board yet",
                "explanation": f"Detected a different bus than expected {payload.expected_service}.",
                "detected_service": "B4" if payload.expected_service == "B1" else "B1",
                "detected_destination": "Waluj MIDC",
                "detected_fare": int(payload.expected_fare) + 10,
                "checks": {"service_match": "mismatch", "destination_match": "mismatch", "fare_match": "mismatch"},
                "advice": f"Wait for {payload.expected_service} toward {payload.expected_destination}.",
                "gemini_status": "offline_fallback",
                "gemini_note": "Offline demo verifier active.",
            }
        return {
            "verdict": "not_confirmed",
            "confidence": "low",
            "headline": "Not confirmed — photo cannot be verified offline",
            "explanation": "Gemini vision is offline, so this photo cannot be reliably read. We never guess.",
            "detected_service": None,
            "detected_destination": None,
            "detected_fare": None,
            "checks": {"service_match": "unclear", "destination_match": "unclear", "fare_match": "unclear"},
            "advice": "Show the large Conductor Card or ask a co-passenger.",
            "gemini_status": "offline_fallback",
            "gemini_note": "Offline safety rule: unclear photos are marked Not Confirmed.",
        }

    if not genai_client:
        return offline_result()

    try:
        img_bytes = base64.b64decode(raw_b64)
        mime = payload.mime_type if payload.mime_type.startswith("image/") else "image/jpeg"
        prompt = (
            f"You are Bus Lens for Chhatrapati Sambhajinagar commuters. Inspect this "
            f"{'ticket' if payload.mode_hint == 'ticket' else 'bus board'} photo against:\n"
            f"- Expected service: {payload.expected_service}\n"
            f"- Expected destination: {payload.expected_destination}\n"
            f"- Expected fare: ₹{payload.expected_fare}\n"
            "If text is blurry, dark, cropped, or unclear, return verdict='not_confirmed' and 'unclear' for unreadable checks. "
            "Return strict JSON with keys: verdict (confirmed|mismatch|not_confirmed), confidence (high|medium|low), "
            "headline, explanation, detected_service, detected_destination, detected_fare (number or null), "
            "service_match (match|mismatch|unclear), destination_match, fare_match, advice."
        )
        resp = genai_client.models.generate_content(
            model=GEMINI_MODEL,
            contents=[
                genai_types.Part.from_bytes(data=img_bytes, mime_type=mime),
                prompt,
            ],
            config=genai_types.GenerateContentConfig(response_mime_type="application/json"),
        )
        p = _safe_json(getattr(resp, "text", None))
        if not p:
            raise ValueError("Invalid JSON")
        verdict = p.get("verdict") if p.get("verdict") in ("confirmed", "mismatch") else "not_confirmed"
        norm = lambda v: v if v in ("match", "mismatch") else "unclear"
        return {
            "verdict": verdict,
            "confidence": p.get("confidence") if p.get("confidence") in ("high", "medium") else "low",
            "headline": p.get("headline") or "Not confirmed",
            "explanation": p.get("explanation") or "",
            "detected_service": p.get("detected_service") or None,
            "detected_destination": p.get("detected_destination") or None,
            "detected_fare": p.get("detected_fare") if isinstance(p.get("detected_fare"), (int, float)) else None,
            "checks": {
                "service_match": norm(p.get("service_match")),
                "destination_match": norm(p.get("destination_match")),
                "fare_match": norm(p.get("fare_match")),
            },
            "advice": p.get("advice") or "Confirm with conductor before boarding.",
            "gemini_status": "live",
            "gemini_note": f"Inspected by Gemini Vision ({GEMINI_MODEL}).",
        }
    except Exception as exc:
        print(f"[SamvadTransit] /api/bus-lens fallback: {exc}")
        return offline_result()
