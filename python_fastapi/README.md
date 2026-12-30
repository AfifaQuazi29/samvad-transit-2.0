# SamvadTransit (Chhatrapati Sambhajinagar)

Multilingual, accessible public transport journey planner built for a 5-hour hackathon.
**Core rule:** Python (`routes.py`) computes every route, fare, transfer, last-service check, and exact-change breakdown. Gemini (`google-genai`) only understands Marathi/Hindi/English requests, explains verified results, and reads Bus Lens photos.

All stops, fares, schedules, and initial reports are clearly labeled **Demo data**.

## Files
- `main.py` — FastAPI server with all 8 endpoints and offline fallbacks
- `routes.py` — Deterministic Chhatrapati Sambhajinagar transit graph & Dijkstra router
- `static/index.html` — Single-file mobile-first HTML/CSS/JS frontend (Devanagari fonts, personas, SVG coins/notes, animated metro line, Bus Lens, optional Google Maps + SVG map fallback, stop reports)
- `requirements.txt` — Python dependencies

## Windows VS Code Setup Steps
1. Open this folder in **VS Code** and open a PowerShell terminal (`Ctrl + \``).
2. Create and activate a Python virtual environment:
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```
   *(If PowerShell blocks script activation, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.)*
3. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
4. Set environment variables (never commit real keys):
   ```powershell
   $env:GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   $env:GEMINI_MODEL="gemini-flash-latest"
   $env:MAPS_API_KEY="OPTIONAL_GOOGLE_MAPS_JS_API_KEY"
   ```
   *(Or create a `.env` file in the same folder with those three lines.)*
5. Run the FastAPI server:
   ```powershell
   uvicorn main:app --reload --port 8000
   ```
6. Open `http://127.0.0.1:8000` in Chrome or Edge (use Chrome/Edge for Marathi/Hindi voice input).

## 2-Minute Hackathon Demo Script
1. **0:00–0:25 — Problem & Multilingual Voice:** Tap **मराठी**, tap **Speak** (or the Marathi example button): *"मला रेल्वे स्टेशनपासून घाटी रुग्णालयात जायचे आहे, आजीसाठी, परत ८ वाजता"*. Show Gemini (or Offline Fallback badge) filling start, destination, **Elderly** persona, Marathi language, and `20:00` return time.
2. **0:25–0:50 — Personas Change Layout:** Switch between **Regular**, **Student** (student bus concession + cheapest first + last-service warning), **Elderly** (giant conductor card first), and **Wheelchair** (step-free-only forced, shared autos excluded, verification banner on top).
3. **0:50–1:15 — Metro Line, Exact Change & Conductor Card:** Point to the animated route line (solid blue bus, dashed amber auto, dotted emerald walk) and toggle mode filter chips. Show the backup tradeoff sentence, the Indian Rupee notes & coins exact-change card, the giant **Conductor Card** with read-aloud speech, and **Share on WhatsApp**.
4. **1:15–1:40 — Bus Lens Safety Check:** Open **Bus Lens**, click **Test matching board**, **Test wrong bus board**, and then **Test blurry photo** to prove unclear images are always marked **Not confirmed** instead of guessing.
5. **1:40–2:00 — Map, Get-Ready Alert & Rider Reports:** Open **Map**, drag the trip progress slider past 75% to trigger the **Get ready to alight** alert, then open **Reports** and submit a quick stop condition report. Point out the **Offline Fallback** status badge to show graceful hackathon reliability if Wi-Fi drops.
