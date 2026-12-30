"""Deterministic transit network and routing engine for SamvadTransit (Chhatrapati Sambhajinagar).

CORE RULE:
Python calculates ALL routes, fares, timings, accessibility checks, exact-change breakdowns,
and last-service warnings from this file. Gemini never invents them.
All sample stops, fares, timings, and reports are DEMO DATA for hackathon demonstration.
"""

from __future__ import annotations

import heapq
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Set, Tuple
from urllib.parse import quote

DEMO_NOTICE = (
    "Demo data: routes, fares, timings, and sample reports represent a curated "
    "Chhatrapati Sambhajinagar prototype network for hackathon demonstration."
)

STOPS: List[Dict[str, Any]] = [
    {
        "id": "cbs",
        "name": "Central Bus Stand (CBS)",
        "name_mr": "केंद्रीय बस स्थानक (CBS)",
        "name_hi": "केंद्रीय बस स्टैंड (CBS)",
        "landmark": "Opp. Baba Petrol Pump, Samarth Nagar entrance",
        "landmark_mr": "बाबा पेट्रोल पंपासमोर, समर्थ नगर प्रवेशद्वार",
        "landmark_hi": "बाबा पेट्रोल पंप के सामने, समर्थ नगर द्वार",
        "lat": 19.8762,
        "lng": 75.3433,
        "step_free": True,
        "shelter": True,
        "lighting": True,
        "zone": "Central",
        "aliases": ["cbs", "central bus stand", "bus stand", "बस स्टँड", "केंद्रीय बस स्थानक", "बस स्टैंड", "baba"],
    },
    {
        "id": "railway",
        "name": "Railway Station",
        "name_mr": "रेल्वे स्टेशन",
        "name_hi": "रेलवे स्टेशन",
        "landmark": "Station Road, Platform 1 Auto & Bus Bay",
        "landmark_mr": "स्टेशन रोड, प्लॅटफॉर्म १ ऑटो व बस थांबा",
        "landmark_hi": "स्टेशन रोड, प्लेटफॉर्म 1 ऑटो व बस स्टॉप",
        "lat": 19.8603,
        "lng": 75.3137,
        "step_free": True,
        "shelter": True,
        "lighting": True,
        "zone": "South-West",
        "aliases": ["railway", "railway station", "train station", "station", "रेल्वे स्टेशन", "रेलवे स्टेशन", "स्टेशन"],
    },
    {
        "id": "kranti",
        "name": "Kranti Chowk",
        "name_mr": "क्रांती चौक",
        "name_hi": "क्रांति चौक",
        "landmark": "Near Chhatrapati Shivaji Maharaj Statue Flyover",
        "landmark_mr": "छत्रपती शिवाजी महाराज पुतळा उड्डाणपुलाजवळ",
        "landmark_hi": "छत्रपति शिवाजी महाराज प्रतिमा फ्लाईओवर के पास",
        "lat": 19.8726,
        "lng": 75.3249,
        "step_free": True,
        "shelter": True,
        "lighting": True,
        "zone": "Central",
        "aliases": ["kranti", "kranti chowk", "क्रांती चौक", "क्रांति चौक", "shivaji putala"],
    },
    {
        "id": "nirala",
        "name": "Nirala Bazar",
        "name_mr": "निराळा बाजार",
        "name_hi": "निराला बाजार",
        "landmark": "Paithan Gate Market Junction, beside Signal",
        "landmark_mr": "पैठण गेट बाजार चौक, सिग्नलजवळ",
        "landmark_hi": "पैठन गेट बाजार चौक, सिग्नल के पास",
        "lat": 19.8774,
        "lng": 75.3315,
        "step_free": False,
        "shelter": False,
        "lighting": True,
        "zone": "Central",
        "aliases": ["nirala", "nirala bazar", "market", "निराळा बाजार", "निराला बाजार", "बाजार"],
    },
    {
        "id": "ghati",
        "name": "GMCH Ghati Hospital",
        "name_mr": "घाटी रुग्णालय (GMCH)",
        "name_hi": "घाटी अस्पताल (GMCH)",
        "landmark": "Main OPD Gate Ramp, Jubilee Park side",
        "landmark_mr": "मुख्य ओपीडी गेट रॅम्प, जुबिली पार्क बाजू",
        "landmark_hi": "मुख्य ओपीडी गेट रैंप, जुबिली पार्क तरफ",
        "lat": 19.8866,
        "lng": 75.3282,
        "step_free": True,
        "shelter": True,
        "lighting": True,
        "zone": "Medical",
        "aliases": ["ghati", "gmch", "hospital", "medical", "घाटी", "रुग्णालय", "हॉस्पिटल", "अस्पताल", "दवाखाना"],
    },
    {
        "id": "bhadkal",
        "name": "Bhadkal Gate",
        "name_mr": "भडकल गेट",
        "name_hi": "भडकल गेट",
        "landmark": "Historic Archway, Dr. Babasaheb Ambedkar Circle",
        "landmark_mr": "ऐतिहासिक प्रवेशद्वार, डॉ. बाबासाहेब आंबेडकर चौक",
        "landmark_hi": "ऐतिहासिक द्वार, डॉ. बाबासाहेब आंबेडकर चौक",
        "lat": 19.8938,
        "lng": 75.3247,
        "step_free": False,
        "shelter": False,
        "lighting": True,
        "zone": "Heritage",
        "aliases": ["bhadkal", "bhadkal gate", "भडकल गेट", "भडकल"],
    },
    {
        "id": "panchakki",
        "name": "Panchakki",
        "name_mr": "पाणचक्की",
        "name_hi": "पनचक्की",
        "landmark": "Old Water Mill Entrance, opposite Law College lane",
        "landmark_mr": "जुनी पाणचक्की प्रवेशद्वार, विधी महाविद्यालय गल्लीसमोर",
        "landmark_hi": "पुरानी पनचक्की द्वार, लॉ कॉलेज गली के सामने",
        "lat": 19.8886,
        "lng": 75.3177,
        "step_free": False,
        "shelter": True,
        "lighting": True,
        "zone": "Heritage",
        "aliases": ["panchakki", "पाणचक्की", "पनचक्की"],
    },
    {
        "id": "bibi",
        "name": "Bibi Ka Maqbara",
        "name_mr": "बीबी का मकबरा",
        "name_hi": "बीबी का मकबरा",
        "landmark": "Main Ticket Gate Plaza, Maqbara Road",
        "landmark_mr": "मुख्य तिकीट गेट प्लाझा, मकबरा रोड",
        "landmark_hi": "मुख्य टिकट गेट प्लाजा, मकबरा रोड",
        "lat": 19.9015,
        "lng": 75.3202,
        "step_free": True,
        "shelter": True,
        "lighting": True,
        "zone": "Heritage",
        "aliases": ["bibi", "maqbara", "bibi ka maqbara", "बीबी का मकबरा", "मकबरा"],
    },
    {
        "id": "bamu",
        "name": "Dr. BAMU University",
        "name_mr": "डॉ. बा.आं.म. विद्यापीठ",
        "name_hi": "डॉ. बीएएमयू विश्वविद्यालय",
        "landmark": "Main Gate Arch, University Road",
        "landmark_mr": "मुख्य प्रवेशद्वार कमान, विद्यापीठ रोड",
        "landmark_hi": "मुख्य द्वार कमान, यूनिवर्सिटी रोड",
        "lat": 19.9036,
        "lng": 75.3106,
        "step_free": True,
        "shelter": True,
        "lighting": True,
        "zone": "Education",
        "aliases": ["bamu", "university", "dr bamu", "vidyapeeth", "विद्यापीठ", "यूनिवर्सिटी", "college", "कॉलेज"],
    },
    {
        "id": "osmanpura",
        "name": "Osmanpura",
        "name_mr": "उस्मानपुरा",
        "name_hi": "उस्मानपुरा",
        "landmark": "Near Peer Bazaar Signal & Coaching Lane",
        "landmark_mr": "पीर बाजार सिग्नल आणि कोचिंग लेनजवळ",
        "landmark_hi": "पीर बाजार सिग्नल और कोचिंग लेन के पास",
        "lat": 19.8626,
        "lng": 75.3277,
        "step_free": True,
        "shelter": True,
        "lighting": True,
        "zone": "South",
        "aliases": ["osmanpura", "उस्मानपुरा", "usmanpura"],
    },
    {
        "id": "seven_hills",
        "name": "Seven Hills",
        "name_mr": "सेव्हन हिल्स",
        "name_hi": "सेवन हिल्स",
        "landmark": "Jalna Road Flyover Base, Bus Bay East",
        "landmark_mr": "जालना रोड उड्डाणपुलाखाली, पूर्व बस थांबा",
        "landmark_hi": "जालना रोड फ्लाईओवर के नीचे, पूर्वी बस बे",
        "lat": 19.8748,
        "lng": 75.3510,
        "step_free": True,
        "shelter": True,
        "lighting": True,
        "zone": "East",
        "aliases": ["seven hills", "7 hills", "सेव्हन हिल्स", "सेवन हिल्स"],
    },
    {
        "id": "cidco_bus",
        "name": "CIDCO Bus Stand",
        "name_mr": "सिडको बस स्थानक",
        "name_hi": "सिडको बस स्टैंड",
        "landmark": "Jalna Road Highway Bay, N-3 Sector",
        "landmark_mr": "जालना रोड हायवे थांबा, एन-३ सेक्टर",
        "landmark_hi": "जालना रोड हाईवे स्टॉप, एन-3 सेक्टर",
        "lat": 19.8758,
        "lng": 75.3568,
        "step_free": True,
        "shelter": True,
        "lighting": True,
        "zone": "CIDCO",
        "aliases": ["cidco", "cidco bus stand", "सिडको", "सिडको बस स्थानक", "सिडको बस स्टैंड"],
    },
    {
        "id": "connaught",
        "name": "Connaught Place",
        "name_mr": "कॅनॉट प्लेस",
        "name_hi": "कनॉट प्लेस",
        "landmark": "CIDCO N-5 Garden Circle, Shopping Plaza",
        "landmark_mr": "सिडको एन-५ गार्डन सर्कल, शॉपिंग प्लाझा",
        "landmark_hi": "सिडको एन-5 गार्डन सर्कल, शॉपिंग प्लाजा",
        "lat": 19.8744,
        "lng": 75.3608,
        "step_free": True,
        "shelter": True,
        "lighting": True,
        "zone": "CIDCO",
        "aliases": ["connaught", "connaught place", "cannought", "कॅनॉट प्लेस", "कनॉट प्लेस"],
    },
    {
        "id": "prozone",
        "name": "Prozone Mall",
        "name_mr": "प्रोझोन मॉल",
        "name_hi": "प्रोजोन मॉल",
        "landmark": "API Corner Entrance, Chikalthana MIDC",
        "landmark_mr": "एपीआय कॉर्नर प्रवेशद्वार, चिकलठाणा एमआयडीसी",
        "landmark_hi": "एपीआई कॉर्नर द्वार, चिकलठाणा एमआईडीसी",
        "lat": 19.8772,
        "lng": 75.3746,
        "step_free": True,
        "shelter": True,
        "lighting": True,
        "zone": "Chikalthana",
        "aliases": ["prozone", "prozone mall", "mall", "प्रोझोन", "प्रोजोन", "मॉल"],
    },
    {
        "id": "airport",
        "name": "Airport (Chikalthana)",
        "name_mr": "विमानतळ (चिकलठाणा)",
        "name_hi": "हवाई अड्डा (चिकलठाणा)",
        "landmark": "Departure Forecourt Bay 2, Jalna Road",
        "landmark_mr": "प्रस्थान गेट बे २, जालना रोड",
        "landmark_hi": "प्रस्थान गेट बे 2, जालना रोड",
        "lat": 19.8627,
        "lng": 75.3981,
        "step_free": True,
        "shelter": True,
        "lighting": True,
        "zone": "East",
        "aliases": ["airport", "chikalthana", "विमानतळ", "एअरपोर्ट", "हवाई अड्डा", "एयरपोर्ट"],
    },
    {
        "id": "waluj",
        "name": "Waluj MIDC",
        "name_mr": "वाळूज एमआयडीसी",
        "name_hi": "वालूज एमआईडीसी",
        "landmark": "Bajaj Nagar Main Chowk, Industrial Gate",
        "landmark_mr": "बजाज नगर मुख्य चौक, औद्योगिक गेट",
        "landmark_hi": "बजाज नगर मुख्य चौक, औद्योगिक गेट",
        "lat": 19.8390,
        "lng": 75.2392,
        "step_free": False,
        "shelter": True,
        "lighting": False,
        "zone": "West",
        "aliases": ["waluj", "midc", "bajaj nagar", "वाळूज", "वालूज", "एमआयडीसी"],
    },
]

STOP_MAP: Dict[str, Dict[str, Any]] = {s["id"]: s for s in STOPS}

RAW_EDGES: List[Dict[str, Any]] = [
    # Smart Bus B1 (Low-Floor Step-Free)
    {"from": "railway", "to": "kranti", "mode": "bus", "service_code": "B1", "service_name": "Smart Bus B1 (Low-Floor)", "minutes": 8, "fare": 10, "step_free": True, "frequency_min": 12, "last_service": "21:45", "board_hint": "Platform 1 bay, blue board B1 AIRPORT", "accessibility_note": "Hydraulic ramp & wheelchair bay"},
    {"from": "kranti", "to": "cbs", "mode": "bus", "service_code": "B1", "service_name": "Smart Bus B1 (Low-Floor)", "minutes": 9, "fare": 10, "step_free": True, "frequency_min": 12, "last_service": "21:45", "board_hint": "Flyover north stop, blue shelter", "accessibility_note": "Low-floor entry, audio stop call"},
    {"from": "cbs", "to": "seven_hills", "mode": "bus", "service_code": "B1", "service_name": "Smart Bus B1 (Low-Floor)", "minutes": 7, "fare": 10, "step_free": True, "frequency_min": 12, "last_service": "21:45", "board_hint": "CBS Bay 3 (Eastbound Jalna Road)", "accessibility_note": "Wheelchair securement available"},
    {"from": "seven_hills", "to": "cidco_bus", "mode": "bus", "service_code": "B1", "service_name": "Smart Bus B1 (Low-Floor)", "minutes": 6, "fare": 10, "step_free": True, "frequency_min": 12, "last_service": "21:45", "board_hint": "East service lane stop", "accessibility_note": "Level kerb boarding"},
    {"from": "cidco_bus", "to": "connaught", "mode": "bus", "service_code": "B1", "service_name": "Smart Bus B1 (Low-Floor)", "minutes": 5, "fare": 10, "step_free": True, "frequency_min": 12, "last_service": "21:45", "board_hint": "Bay 2 toward Connaught / Airport", "accessibility_note": "Low-floor entry"},
    {"from": "connaught", "to": "prozone", "mode": "bus", "service_code": "B1", "service_name": "Smart Bus B1 (Low-Floor)", "minutes": 9, "fare": 10, "step_free": True, "frequency_min": 12, "last_service": "21:45", "board_hint": "Main circle stop outside plaza", "accessibility_note": "Step-free kerb drop"},
    {"from": "prozone", "to": "airport", "mode": "bus", "service_code": "B1", "service_name": "Smart Bus B1 (Low-Floor)", "minutes": 10, "fare": 15, "step_free": True, "frequency_min": 15, "last_service": "21:30", "board_hint": "API Corner bus bay", "accessibility_note": "Luggage rack & ramp"},

    # City Bus B2 (University Express)
    {"from": "railway", "to": "osmanpura", "mode": "bus", "service_code": "B2", "service_name": "City Bus B2 (University Express)", "minutes": 7, "fare": 10, "step_free": True, "frequency_min": 15, "last_service": "20:30", "board_hint": "Station Gate 2 stop, B2 BAMU", "accessibility_note": "Priority seating"},
    {"from": "osmanpura", "to": "kranti", "mode": "bus", "service_code": "B2", "service_name": "City Bus B2 (University Express)", "minutes": 6, "fare": 10, "step_free": True, "frequency_min": 15, "last_service": "20:30", "board_hint": "Peer Bazaar signal stop", "accessibility_note": "Reserved elderly seats"},
    {"from": "kranti", "to": "nirala", "mode": "bus", "service_code": "B2", "service_name": "City Bus B2 (University Express)", "minutes": 6, "fare": 10, "step_free": False, "frequency_min": 15, "last_service": "20:30", "board_hint": "East side stand toward Market", "accessibility_note": "1 high step at Nirala curb"},
    {"from": "nirala", "to": "ghati", "mode": "bus", "service_code": "B2", "service_name": "City Bus B2 (University Express)", "minutes": 7, "fare": 10, "step_free": False, "frequency_min": 15, "last_service": "20:30", "board_hint": "Market signal north corner", "accessibility_note": "Busy market boarding"},
    {"from": "ghati", "to": "bhadkal", "mode": "bus", "service_code": "B2", "service_name": "City Bus B2 (University Express)", "minutes": 6, "fare": 10, "step_free": False, "frequency_min": 15, "last_service": "20:30", "board_hint": "OPD Gate bus stop", "accessibility_note": "Standard floor height"},
    {"from": "bhadkal", "to": "bamu", "mode": "bus", "service_code": "B2", "service_name": "City Bus B2 (University Express)", "minutes": 10, "fare": 10, "step_free": False, "frequency_min": 15, "last_service": "20:30", "board_hint": "Ambedkar Circle west lane", "accessibility_note": "Standard floor height"},

    # Smart Bus B3 (Heritage Loop — Step-Free)
    {"from": "cbs", "to": "ghati", "mode": "bus", "service_code": "B3", "service_name": "Smart Bus B3 (Heritage Loop)", "minutes": 10, "fare": 10, "step_free": True, "frequency_min": 20, "last_service": "19:30", "board_hint": "CBS Bay 1 B3 MAQBARA", "accessibility_note": "Low-floor step-free bus"},
    {"from": "ghati", "to": "panchakki", "mode": "bus", "service_code": "B3", "service_name": "Smart Bus B3 (Heritage Loop)", "minutes": 8, "fare": 10, "step_free": True, "frequency_min": 20, "last_service": "19:30", "board_hint": "Ghati OPD ramp bay", "accessibility_note": "Ramp available"},
    {"from": "panchakki", "to": "bibi", "mode": "bus", "service_code": "B3", "service_name": "Smart Bus B3 (Heritage Loop)", "minutes": 7, "fare": 10, "step_free": True, "frequency_min": 20, "last_service": "19:30", "board_hint": "Panchakki gate opposite stop", "accessibility_note": "Low-floor entry"},
    {"from": "bibi", "to": "bamu", "mode": "bus", "service_code": "B3", "service_name": "Smart Bus B3 (Heritage Loop)", "minutes": 8, "fare": 10, "step_free": True, "frequency_min": 20, "last_service": "19:30", "board_hint": "Maqbara ticket gate plaza", "accessibility_note": "Step-free boarding pad"},

    # City Bus B4 (Industrial Corridor)
    {"from": "waluj", "to": "railway", "mode": "bus", "service_code": "B4", "service_name": "City Bus B4 (Waluj Link)", "minutes": 24, "fare": 15, "step_free": False, "frequency_min": 20, "last_service": "21:00", "board_hint": "Bajaj Nagar Chowk bay", "accessibility_note": "2 steps up"},
    {"from": "railway", "to": "cbs", "mode": "bus", "service_code": "B4", "service_name": "City Bus B4 (Waluj Link)", "minutes": 14, "fare": 10, "step_free": False, "frequency_min": 20, "last_service": "21:00", "board_hint": "Railway Station Road stop", "accessibility_note": "2 steps up"},

    # Smart Bus B5 (CIDCO-Medical Step-Free)
    {"from": "cidco_bus", "to": "cbs", "mode": "bus", "service_code": "B5", "service_name": "Smart Bus B5 (CIDCO-Medical)", "minutes": 11, "fare": 10, "step_free": True, "frequency_min": 18, "last_service": "21:15", "board_hint": "CIDCO Bay 4, green board B5 GHATI", "accessibility_note": "Full low-floor step-free"},
    {"from": "prozone", "to": "cidco_bus", "mode": "bus", "service_code": "B5", "service_name": "Smart Bus B5 (CIDCO-Medical)", "minutes": 10, "fare": 10, "step_free": True, "frequency_min": 18, "last_service": "21:15", "board_hint": "Prozone west gate bus bay", "accessibility_note": "Low-floor entry"},

    # Shared Auto Routes (late service, affordable, NOT wheelchair accessible)
    {"from": "railway", "to": "osmanpura", "mode": "auto", "service_code": "A1", "service_name": "Shared Auto A1", "minutes": 6, "fare": 15, "step_free": False, "frequency_min": 3, "last_service": "23:00", "board_hint": "Yellow-black auto stand outside Gate 1", "accessibility_note": "Not step-free"},
    {"from": "osmanpura", "to": "kranti", "mode": "auto", "service_code": "A1", "service_name": "Shared Auto A1", "minutes": 5, "fare": 15, "step_free": False, "frequency_min": 3, "last_service": "23:00", "board_hint": "Flag shared auto to Kranti Chowk", "accessibility_note": "Not step-free"},
    {"from": "kranti", "to": "nirala", "mode": "auto", "service_code": "A2", "service_name": "Shared Auto A2", "minutes": 4, "fare": 12, "step_free": False, "frequency_min": 3, "last_service": "22:30", "board_hint": "Share auto stand next to flyover pillar", "accessibility_note": "Not step-free"},
    {"from": "nirala", "to": "ghati", "mode": "auto", "service_code": "A2", "service_name": "Shared Auto A2", "minutes": 5, "fare": 12, "step_free": False, "frequency_min": 4, "last_service": "22:30", "board_hint": "Signal corner toward Ghati", "accessibility_note": "Not step-free"},
    {"from": "ghati", "to": "bhadkal", "mode": "auto", "service_code": "A3", "service_name": "Shared Auto A3", "minutes": 4, "fare": 12, "step_free": False, "frequency_min": 4, "last_service": "22:00", "board_hint": "Auto lane beside OPD gate", "accessibility_note": "Not step-free"},
    {"from": "bhadkal", "to": "panchakki", "mode": "auto", "service_code": "A3", "service_name": "Shared Auto A3", "minutes": 5, "fare": 12, "step_free": False, "frequency_min": 5, "last_service": "21:45", "board_hint": "Gate arch east corner", "accessibility_note": "Not step-free"},
    {"from": "panchakki", "to": "bibi", "mode": "auto", "service_code": "A3", "service_name": "Shared Auto A3", "minutes": 6, "fare": 15, "step_free": False, "frequency_min": 5, "last_service": "21:45", "board_hint": "Share auto toward Maqbara", "accessibility_note": "Not step-free"},
    {"from": "bhadkal", "to": "bamu", "mode": "auto", "service_code": "A4", "service_name": "Shared Auto A4", "minutes": 7, "fare": 15, "step_free": False, "frequency_min": 3, "last_service": "22:15", "board_hint": "Student share auto bay", "accessibility_note": "Not step-free"},
    {"from": "cbs", "to": "seven_hills", "mode": "auto", "service_code": "A5", "service_name": "Shared Auto A5", "minutes": 5, "fare": 15, "step_free": False, "frequency_min": 2, "last_service": "23:15", "board_hint": "CBS outside auto line toward Jalna Rd", "accessibility_note": "Not step-free"},
    {"from": "seven_hills", "to": "cidco_bus", "mode": "auto", "service_code": "A5", "service_name": "Shared Auto A5", "minutes": 4, "fare": 12, "step_free": False, "frequency_min": 3, "last_service": "23:15", "board_hint": "Service road auto queue", "accessibility_note": "Not step-free"},
    {"from": "cidco_bus", "to": "connaught", "mode": "auto", "service_code": "A5", "service_name": "Shared Auto A5", "minutes": 3, "fare": 10, "step_free": False, "frequency_min": 3, "last_service": "23:15", "board_hint": "CIDCO N-3 corner stand", "accessibility_note": "Not step-free"},
    {"from": "connaught", "to": "prozone", "mode": "auto", "service_code": "A6", "service_name": "Shared Auto A6", "minutes": 6, "fare": 15, "step_free": False, "frequency_min": 4, "last_service": "22:45", "board_hint": "Garden circle east stand", "accessibility_note": "Not step-free"},
    {"from": "cbs", "to": "osmanpura", "mode": "auto", "service_code": "A7", "service_name": "Shared Auto A7", "minutes": 7, "fare": 15, "step_free": False, "frequency_min": 4, "last_service": "22:30", "board_hint": "CBS south exit auto bay", "accessibility_note": "Not step-free"},
    {"from": "cbs", "to": "kranti", "mode": "auto", "service_code": "A7", "service_name": "Shared Auto A7", "minutes": 6, "fare": 12, "step_free": False, "frequency_min": 2, "last_service": "23:30", "board_hint": "Main CBS auto lane", "accessibility_note": "Not step-free"},
    {"from": "waluj", "to": "railway", "mode": "auto", "service_code": "A8", "service_name": "Shared Auto A8", "minutes": 18, "fare": 25, "step_free": False, "frequency_min": 6, "last_service": "22:15", "board_hint": "Waluj Chowk six-seater stand", "accessibility_note": "Not step-free"},
    {"from": "prozone", "to": "airport", "mode": "auto", "service_code": "A6", "service_name": "Shared Auto A6", "minutes": 8, "fare": 20, "step_free": False, "frequency_min": 6, "last_service": "22:30", "board_hint": "API Corner auto stand", "accessibility_note": "Not step-free"},

    # Walking Transfers (₹0)
    {"from": "cidco_bus", "to": "connaught", "mode": "walk", "service_code": "WALK", "service_name": "Walk", "minutes": 6, "fare": 0, "step_free": True, "frequency_min": 0, "last_service": "23:59", "board_hint": "Wide flat footpath beside N-5 park", "accessibility_note": "Smooth kerb-cut pavement"},
    {"from": "kranti", "to": "nirala", "mode": "walk", "service_code": "WALK", "service_name": "Walk", "minutes": 9, "fare": 0, "step_free": False, "frequency_min": 0, "last_service": "23:59", "board_hint": "Straight east along Paithan Gate Rd", "accessibility_note": "Uneven sidewalk"},
    {"from": "ghati", "to": "panchakki", "mode": "walk", "service_code": "WALK", "service_name": "Walk", "minutes": 10, "fare": 0, "step_free": True, "frequency_min": 0, "last_service": "23:59", "board_hint": "Tree-shaded road past University lane", "accessibility_note": "Gentle slope"},
    {"from": "bhadkal", "to": "panchakki", "mode": "walk", "service_code": "WALK", "service_name": "Walk", "minutes": 8, "fare": 0, "step_free": False, "frequency_min": 0, "last_service": "23:59", "board_hint": "Walk west past historic wall", "accessibility_note": "Narrow paved path"},
    {"from": "seven_hills", "to": "cbs", "mode": "walk", "service_code": "WALK", "service_name": "Walk", "minutes": 12, "fare": 0, "step_free": True, "frequency_min": 0, "last_service": "23:59", "board_hint": "Jalna Rd wide footpath westbound", "accessibility_note": "Signalized crosswalks"},
    {"from": "bibi", "to": "bamu", "mode": "walk", "service_code": "WALK", "service_name": "Walk", "minutes": 14, "fare": 0, "step_free": True, "frequency_min": 0, "last_service": "23:59", "board_hint": "University Gate promenade", "accessibility_note": "Flat wide lane"},
]

GRAPH: Dict[str, List[Dict[str, Any]]] = {s["id"]: [] for s in STOPS}
for _e in RAW_EDGES:
    GRAPH[_e["from"]].append(_e)
    rev = dict(_e)
    rev["from"] = _e["to"]
    rev["to"] = _e["from"]
    GRAPH[rev["from"]].append(rev)

REPORTS: List[Dict[str, Any]] = [
    {
        "id": "rep-1",
        "stop_id": "ghati",
        "stop_name": "GMCH Ghati Hospital",
        "condition": "good",
        "note": "Ramp at OPD gate is clear and shaded benches are open.",
        "severity": "info",
        "created_at": "2026-12-30T08:15:00Z",
        "rider_name": "Meena K.",
        "demo": True,
    },
    {
        "id": "rep-2",
        "stop_id": "nirala",
        "stop_name": "Nirala Bazar",
        "condition": "crowded",
        "note": "Heavy market crowd near Paithan Gate signal; board near the north corner.",
        "severity": "warning",
        "created_at": "2026-12-30T09:05:00Z",
        "rider_name": "Rohan P.",
        "demo": True,
    },
    {
        "id": "rep-3",
        "stop_id": "waluj",
        "stop_name": "Waluj MIDC",
        "condition": "dark_stop",
        "note": "Two streetlights near Bajaj Nagar bus shelter are out after 7 PM.",
        "severity": "critical",
        "created_at": "2026-12-29T20:20:00Z",
        "rider_name": "Suresh D.",
        "demo": True,
    },
    {
        "id": "rep-4",
        "stop_id": "cbs",
        "stop_name": "Central Bus Stand (CBS)",
        "condition": "delay",
        "note": "B1 low-floor bus running ~6 min behind due to Jalna Rd signal work.",
        "severity": "warning",
        "created_at": "2026-12-30T09:20:00Z",
        "rider_name": "Aarti S.",
        "demo": True,
    },
]


def get_service_count() -> int:
    return len({e["service_code"] for e in RAW_EDGES if e["mode"] != "walk"})


def get_reports(stop_id: Optional[str] = None) -> List[Dict[str, Any]]:
    items = REPORTS if not stop_id else [r for r in REPORTS if r["stop_id"] == stop_id]
    return sorted(items, key=lambda r: r["created_at"], reverse=True)


def add_report(stop_id: str, condition: str, note: str, rider_name: str = "Local Rider") -> Optional[Dict[str, Any]]:
    stop = STOP_MAP.get(stop_id)
    if not stop:
        return None
    severity = (
        "critical"
        if condition in ("ramp_blocked", "dark_stop")
        else "warning"
        if condition in ("crowded", "delay", "waterlogged")
        else "info"
    )
    report = {
        "id": f"rep-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "stop_id": stop["id"],
        "stop_name": stop["name"],
        "condition": condition,
        "note": note.strip()[:280],
        "severity": severity,
        "created_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "rider_name": (rider_name or "Local Rider").strip()[:40],
        "demo": False,
    }
    REPORTS.insert(0, report)
    del REPORTS[60:]
    return report


def to_minutes(hhmm: str) -> int:
    m = re.match(r"^(\d{1,2}):(\d{2})$", hhmm.strip())
    if not m:
        return 18 * 60
    return int(m.group(1)) * 60 + int(m.group(2))


def compute_leg_fare(mode: str, service_code: str, hop_count: int, persona: str) -> Tuple[int, int]:
    if mode == "walk":
        return 0, 0
    if mode == "bus":
        if service_code == "B4" and hop_count >= 1:
            full = min(25, 10 + hop_count * 5)
        elif hop_count <= 2:
            full = 10
        elif hop_count <= 4:
            full = 15
        elif hop_count <= 6:
            full = 20
        else:
            full = 25
    else:
        full = min(40, 10 + hop_count * 5)
        if service_code == "A8":
            full = max(25, full)
        if service_code == "A6" and hop_count >= 2:
            full = max(20, full)
    fare = max(5, (full + 1) // 2) if (persona == "student" and mode == "bus") else full
    return fare, full


def compute_exact_change(amount: int) -> Dict[str, Any]:
    rem = max(0, int(round(amount)))
    notes_spec = [
        (500, "#6b7280", "₹500 Note"),
        (200, "#ea580c", "₹200 Note"),
        (100, "#7c3aed", "₹100 Note"),
        (50, "#0891b2", "₹50 Note"),
        (20, "#84cc16", "₹20 Note"),
        (10, "#b45309", "₹10 Note"),
    ]
    coins_spec = [
        (10, "#d4af37", "₹10 Coin"),
        (5, "#c0841a", "₹5 Coin"),
        (2, "#94a3b8", "₹2 Coin"),
        (1, "#64748b", "₹1 Coin"),
    ]
    notes = []
    for val, color, label in notes_spec:
        if val == 10 and rem == 10:
            continue
        cnt = rem // val
        if cnt > 0:
            notes.append({"value": val, "count": cnt, "color": color, "label": label})
            rem -= cnt * val
    coins = []
    for val, color, label in coins_spec:
        cnt = rem // val
        if cnt > 0:
            coins.append({"value": val, "count": cnt, "color": color, "label": label})
            rem -= cnt * val
    return {"total": max(0, int(round(amount))), "notes": notes, "coins": coins}


def _find_path(
    start_id: str,
    dest_id: str,
    objective: str,
    persona: str,
    step_free_only: bool,
    no_transfer: bool,
    penalize_service: Optional[str] = None,
    avoid_edges: Optional[Set[str]] = None,
) -> Optional[List[Dict[str, Any]]]:
    if start_id == dest_id:
        return []
    counter = 0
    heap: List[Tuple[float, int, str, Optional[str], int, List[Dict[str, Any]], Set[str]]] = [
        (0.0, counter, start_id, None, 0, [], {start_id})
    ]
    best_seen: Dict[Tuple[str, str, int], float] = {}

    while heap:
        cost, _, stop_id, last_svc, transfers, edges, visited = heapq.heappop(heap)
        if stop_id == dest_id:
            return edges
        key = (stop_id, last_svc or "START", transfers)
        if key in best_seen and best_seen[key] <= cost:
            continue
        best_seen[key] = cost
        if len(edges) > 10:
            continue

        for edge in GRAPH.get(stop_id, []):
            nxt = edge["to"]
            if nxt in visited:
                continue
            if step_free_only and not edge["step_free"]:
                continue
            if persona == "wheelchair" and (edge["mode"] == "auto" or not edge["step_free"]):
                continue
            sig = f"{edge['service_code']}:{edge['from']}->{nxt}"
            if avoid_edges and sig in avoid_edges:
                continue

            is_transfer = (
                last_svc is not None
                and last_svc != edge["service_code"]
                and not (edge["mode"] == "walk" and last_svc == "WALK")
            )
            nxt_transfers = (
                transfers + 1 if (is_transfer and edge["mode"] != "walk" and last_svc != "WALK") else transfers
            )
            if no_transfer and nxt_transfers > 0:
                continue
            if nxt_transfers > 2:
                continue

            wait = max(4, round(edge["frequency_min"] * 0.5)) if (is_transfer and edge["mode"] != "walk") else 0
            if objective == "fastest":
                step_cost = edge["minutes"] + wait + (3 if is_transfer else 0)
                if persona == "elderly" and edge["mode"] == "walk":
                    step_cost += edge["minutes"] * 1.4
                if persona == "elderly" and is_transfer:
                    step_cost += 8
                if edge["mode"] == "walk":
                    step_cost += 2
            elif objective == "cheapest":
                if edge["mode"] == "walk":
                    mf = 0.0
                elif last_svc == edge["service_code"]:
                    mf = 2.5 if edge["mode"] == "bus" else 5.0
                elif persona == "student" and edge["mode"] == "bus":
                    mf = edge["fare"] * 0.5
                else:
                    mf = float(edge["fare"])
                step_cost = mf * 10 + edge["minutes"] * 0.25 + (6 if is_transfer else 0)
                if persona == "elderly" and edge["mode"] == "walk":
                    step_cost += 12
            else:
                step_cost = edge["minutes"] * 0.8 + (3 if edge["mode"] == "walk" else edge["fare"] * 0.8) + (5 if is_transfer else 0)

            if penalize_service and edge["service_code"] == penalize_service:
                step_cost += 45

            counter += 1
            heapq.heappush(heap, (cost + step_cost, counter, nxt, edge["service_code"], nxt_transfers, edges + [edge], visited | {nxt}))
    return None


def _build_option(
    edges: List[Dict[str, Any]],
    tag: str,
    label: str,
    persona: str,
    return_time: str,
    language: str,
) -> Dict[str, Any]:
    legs: List[Dict[str, Any]] = []
    for edge in edges:
        if legs and legs[-1]["service_code"] == edge["service_code"] and legs[-1]["mode"] == edge["mode"]:
            prev = legs[-1]
            prev["to_id"] = edge["to"]
            prev["to_name"] = STOP_MAP[edge["to"]]["name"]
            prev["to_name_mr"] = STOP_MAP[edge["to"]]["name_mr"]
            prev["to_name_hi"] = STOP_MAP[edge["to"]]["name_hi"]
            prev["to_landmark"] = STOP_MAP[edge["to"]]["landmark"]
            prev["intermediate_stops"].append(STOP_MAP[edge["from"]]["name"])
            prev["minutes"] += edge["minutes"]
            prev["step_free"] = prev["step_free"] and edge["step_free"]
            if to_minutes(edge["last_service"]) < to_minutes(prev["last_service"]):
                prev["last_service"] = edge["last_service"]
            prev["path_coords"].append({"lat": STOP_MAP[edge["to"]]["lat"], "lng": STOP_MAP[edge["to"]]["lng"], "stop_id": edge["to"], "name": STOP_MAP[edge["to"]]["name"]})
        else:
            fs = STOP_MAP[edge["from"]]
            ts = STOP_MAP[edge["to"]]
            legs.append(
                {
                    "mode": edge["mode"],
                    "service_code": edge["service_code"],
                    "service_name": edge["service_name"],
                    "from_id": edge["from"],
                    "to_id": edge["to"],
                    "from_name": fs["name"],
                    "from_name_mr": fs["name_mr"],
                    "from_name_hi": fs["name_hi"],
                    "to_name": ts["name"],
                    "to_name_mr": ts["name_mr"],
                    "to_name_hi": ts["name_hi"],
                    "from_landmark": fs["landmark"],
                    "to_landmark": ts["landmark"],
                    "intermediate_stops": [],
                    "minutes": edge["minutes"],
                    "fare": edge["fare"],
                    "full_fare": edge["fare"],
                    "step_free": edge["step_free"],
                    "frequency_min": edge["frequency_min"],
                    "last_service": edge["last_service"],
                    "board_hint": edge["board_hint"],
                    "accessibility_note": edge["accessibility_note"],
                    "path_coords": [
                        {"lat": fs["lat"], "lng": fs["lng"], "stop_id": fs["id"], "name": fs["name"]},
                        {"lat": ts["lat"], "lng": ts["lng"], "stop_id": ts["id"], "name": ts["name"]},
                    ],
                }
            )

    total_min = total_fare = full_fare = walk_min = 0
    earliest_last = "23:59"
    all_step_free = True

    for i, leg in enumerate(legs):
        f, ff = compute_leg_fare(leg["mode"], leg["service_code"], len(leg["intermediate_stops"]) + 1, persona)
        leg["fare"], leg["full_fare"] = f, ff
        total_min += leg["minutes"]
        if i > 0 and leg["mode"] != "walk":
            total_min += max(4, round(leg["frequency_min"] * 0.4))
        total_fare += f
        full_fare += ff
        if leg["mode"] == "walk":
            walk_min += leg["minutes"]
        if not leg["step_free"]:
            all_step_free = False
        if leg["mode"] != "walk" and to_minutes(leg["last_service"]) < to_minutes(earliest_last):
            earliest_last = leg["last_service"]

    ride_legs = [l for l in legs if l["mode"] != "walk"]
    transfers = max(0, len(ride_legs) - 1)

    last_warning = None
    if ride_legs and return_time:
        margin = to_minutes(earliest_last) - to_minutes(return_time)
        if margin < 0:
            last_warning = {
                "level": "missed",
                "return_time": return_time,
                "last_service": earliest_last,
                "margin_minutes": margin,
                "message": f"Return time {return_time} is AFTER the last service ({earliest_last}). Switch to a shared auto or leave earlier.",
                "message_mr": f"परतीची वेळ ({return_time}) शेवटच्या सेवेनंतर ({earliest_last}) आहे. शेअर ऑटो वापरा किंवा लवकर निघा.",
                "message_hi": f"वापसी का समय ({return_time}) आखिरी सेवा ({earliest_last}) के बाद है। शेयर ऑटो लें या पहले निकलें।",
            }
        elif margin <= 40:
            last_warning = {
                "level": "tight",
                "return_time": return_time,
                "last_service": earliest_last,
                "margin_minutes": margin,
                "message": f"Tight buffer: last service leaves at {earliest_last} ({margin} min after your {return_time} return time).",
                "message_mr": f"कमी वेळ आहे: शेवटची गाडी {earliest_last} वाजता आहे ({return_time} नंतर फक्त {margin} मिनिटे).",
                "message_hi": f"समय कम है: आखिरी सेवा {earliest_last} बजे है ({return_time} के {margin} मिनट बाद)।",
            }
        else:
            last_warning = {
                "level": "safe",
                "return_time": return_time,
                "last_service": earliest_last,
                "margin_minutes": margin,
                "message": f"Safe margin: services run until {earliest_last} ({margin} min after {return_time}).",
                "message_mr": f"सुरक्षित वेळ: गाड्या {earliest_last} वाजेपर्यंत सुरू आहेत ({return_time} नंतर {margin} मिनिटे शिल्लक).",
                "message_hi": f"सुरक्षित समय: सेवाएं {earliest_last} बजे तक चलती हैं ({return_time} के बाद {margin} मिनट बाकी)।",
            }

    first_leg, last_leg = legs[0], legs[-1]
    svc_summary = " → ".join(l["service_code"] for l in ride_legs) or "Walk"
    concession_mr = " (विद्यार्थी पास सवलत)" if (persona == "student" and any(l["mode"] == "bus" for l in ride_legs)) else ""
    concession_hi = " (छात्र रियायत)" if (persona == "student" and any(l["mode"] == "bus" for l in ride_legs)) else ""
    acc_mr = " कृपया बस सावकाश थांबवा, चढण्यास मदत लागेल." if persona in ("wheelchair", "elderly") else ""
    acc_hi = " कृपया बस धीरे रोकें, चढ़ने में सहायता चाहिए।" if persona in ("wheelchair", "elderly") else ""

    conductor_card = {
        "en": f"Please give 1 ticket from {first_leg['from_name']} to {last_leg['to_name']} ({svc_summary}, ₹{total_fare})." + (" Please stop carefully for accessible boarding." if persona in ("elderly", "wheelchair") else ""),
        "mr": f"कृपया {first_leg['from_name_mr']} ते {last_leg['to_name_mr']} साठी १ तिकीट द्या ({svc_summary}, ₹{total_fare}{concession_mr}).{acc_mr}",
        "hi": f"कृपया {first_leg['from_name_hi']} से {last_leg['to_name_hi']} के लिए 1 टिकट दें ({svc_summary}, ₹{total_fare}{concession_hi}).{acc_hi}",
        "destination_line": f"{svc_summary} · {last_leg['to_name']} / {last_leg['to_name_mr']}",
    }
    loc_msg = conductor_card["mr"] if language == "mr" else conductor_card["hi"] if language == "hi" else conductor_card["en"]
    wa_text = "\n".join(
        [
            "SamvadTransit Journey (Chhatrapati Sambhajinagar — Demo Data)",
            f"From: {first_leg['from_name']} ({first_leg['from_name_mr']})",
            f"To: {last_leg['to_name']} ({last_leg['to_name_mr']})",
            f"Route: {svc_summary}",
            f"Time: {total_min} min | Fare: ₹{total_fare} | Transfers: {transfers}",
            f"Return check: {last_warning['message'] if last_warning else 'OK'}",
            f"Conductor note: {loc_msg}",
        ]
    )

    return {
        "id": f"{tag}-{svc_summary}-{total_min}-{total_fare}",
        "label": label,
        "tag": tag,
        "legs": legs,
        "total_minutes": total_min,
        "total_fare": total_fare,
        "full_fare": full_fare,
        "transfers": transfers,
        "walk_minutes": walk_min,
        "step_free": all_step_free,
        "earliest_last_service": earliest_last,
        "last_service_warning": last_warning,
        "exact_change": compute_exact_change(total_fare),
        "conductor_card": conductor_card,
        "whatsapp_text": wa_text,
        "whatsapp_url": f"https://wa.me/?text={quote(wa_text)}",
    }


def _sig(edges: List[Dict[str, Any]]) -> str:
    return "|".join(f"{e['service_code']}:{e['to']}" for e in edges)


def plan_journey(
    start_id: str,
    dest_id: str,
    persona: str = "regular",
    language: str = "en",
    return_time: str = "19:30",
    step_free_only: bool = False,
    no_transfer: bool = False,
) -> Dict[str, Any]:
    origin = STOP_MAP.get(start_id, STOPS[0])
    destination = STOP_MAP.get(dest_id, STOPS[4])
    warnings: List[str] = []

    if origin["id"] == destination["id"]:
        return {
            "demo_data": True,
            "origin": origin,
            "destination": destination,
            "persona": persona,
            "language": language,
            "return_time": return_time,
            "filters": {"step_free_only": step_free_only, "no_transfer": no_transfer},
            "fastest": None,
            "cheapest": None,
            "backup": None,
            "recommended": None,
            "tradeoff_comparison": "Start and destination are the same stop — no transit trip needed.",
            "warnings": ["Choose a different destination to compare routes."],
        }

    fast_edges = _find_path(origin["id"], destination["id"], "fastest", persona, step_free_only, no_transfer)
    cheap_edges = _find_path(origin["id"], destination["id"], "cheapest", persona, step_free_only, no_transfer)

    if not fast_edges and not cheap_edges:
        why = (
            "No direct step-free route exists between these stops. Try turning off No transfer or Step-free only."
            if (step_free_only and no_transfer)
            else "No 100% step-free route connects these stops in our demo network."
            if step_free_only
            else "No direct single-service route found. Try turning off No transfer."
        )
        return {
            "demo_data": True,
            "origin": origin,
            "destination": destination,
            "persona": persona,
            "language": language,
            "return_time": return_time,
            "filters": {"step_free_only": step_free_only, "no_transfer": no_transfer},
            "fastest": None,
            "cheapest": None,
            "backup": None,
            "recommended": None,
            "tradeoff_comparison": why,
            "warnings": [why],
        }

    primary = fast_edges or cheap_edges
    assert primary is not None
    fastest = _build_option(primary, "fastest", "Fastest Option", persona, return_time, language)
    cheapest = _build_option(cheap_edges or primary, "cheapest", "Cheapest Option", persona, return_time, language)

    main_svc = next((l["service_code"] for l in fastest["legs"] if l["mode"] != "walk"), None)
    backup_edges = _find_path(origin["id"], destination["id"], "balanced", persona, step_free_only, False, penalize_service=main_svc)
    if backup_edges and _sig(backup_edges) == _sig(primary):
        first_ride = next((e for e in primary if e["mode"] != "walk"), None)
        avoid = {f"{first_ride['service_code']}:{first_ride['from']}->{first_ride['to']}"} if first_ride else set()
        backup_edges = _find_path(origin["id"], destination["id"], "fastest", persona, False, False, avoid_edges=avoid)

    backup = (
        _build_option(backup_edges, "backup", "Backup Route", persona, return_time, language)
        if backup_edges and _sig(backup_edges) != _sig(primary)
        else None
    )

    recommended = fastest
    if persona == "student":
        recommended = cheapest
    elif persona == "elderly":
        cands = [x for x in (fastest, cheapest, backup) if x]
        cands.sort(key=lambda o: o["transfers"] * 25 + o["walk_minutes"] * 2 + o["total_minutes"])
        recommended = cands[0]
    elif persona == "wheelchair":
        sf = [x for x in (fastest, cheapest, backup) if x and x["step_free"]]
        if sf:
            recommended = sf[0]

    recommended = dict(recommended)
    recommended["tag"] = "recommended"

    if backup:
        td = backup["total_minutes"] - recommended["total_minutes"]
        fd = backup["total_fare"] - recommended["total_fare"]
        t_txt = f"{td} min slower" if td > 0 else f"{abs(td)} min faster" if td < 0 else "same duration"
        f_txt = f"₹{fd} more" if fd > 0 else f"₹{abs(fd)} cheaper" if fd < 0 else "same fare"
        acc_txt = (
            ""
            if backup["step_free"] == recommended["step_free"]
            else " Backup is fully step-free."
            if backup["step_free"]
            else " Backup is NOT step-free."
        )
        b_codes = " → ".join(l["service_code"] for l in backup["legs"])
        tradeoff = f"Backup ({b_codes}) is {t_txt}, {f_txt}, with {backup['transfers']} vs {recommended['transfers']} transfer(s).{acc_txt}"
    else:
        tradeoff = "No distinct backup corridor available under current filters."

    if recommended.get("last_service_warning") and recommended["last_service_warning"]["level"] != "safe":
        warnings.append(recommended["last_service_warning"]["message"])
    if persona == "wheelchair" and not recommended["step_free"]:
        warnings.append("Warning: No fully step-free path matched. Check station staff before boarding.")
    for r in [rep for rep in REPORTS if rep["stop_id"] in (origin["id"], destination["id"]) and rep["severity"] != "info"][:2]:
        warnings.append(f"Rider report at {r['stop_name']}: {r['note']}")

    return {
        "demo_data": True,
        "origin": origin,
        "destination": destination,
        "persona": persona,
        "language": language,
        "return_time": return_time,
        "filters": {"step_free_only": step_free_only, "no_transfer": no_transfer},
        "fastest": fastest,
        "cheapest": cheapest,
        "backup": backup,
        "recommended": recommended,
        "tradeoff_comparison": tradeoff,
        "warnings": warnings,
    }


def parse_query_offline(query: str) -> Dict[str, Any]:
    lower = query.lower()
    language = "en"
    if re.search(r"[\u0900-\u097F]", query):
        mr_hits = sum(1 for w in ("मला", "पासून", "जायचे", "आहे", "परत", "व्हीलचेअर", "विद्यार्थी", "ज्येष्ठ", "ते") if w in query)
        hi_hits = sum(1 for w in ("मुझे", "से", "जाना", "है", "वापसी", "छात्र", "बुजुर्ग", "तक", "चाहिए", "को") if w in query)
        language = "hi" if hi_hits > mr_hits else "mr"

    persona = "regular"
    if re.search(r"wheelchair|step.?free|ramp|disabled|व्हीलचेअर|व्हीलचेयर|दिव्यांग|रॅम्प|रैंप", lower):
        persona = "wheelchair"
    elif re.search(r"elderly|senior|old|grandpa|grandma|आजोबा|आजी|ज्येष्ठ|वृद्ध|बुजुर्ग|दादा|दादी", lower):
        persona = "elderly"
    elif re.search(r"student|college|school|pass|vidyarthi|विद्यार्थी|छात्र|कॉलेज|शाळा|स्कूल", lower):
        persona = "student"

    step_free_only = persona == "wheelchair" or bool(re.search(r"step.?free|no stairs|ramp|पायऱ्या नको|रैंप", lower))
    no_transfer = bool(re.search(r"no transfer|direct|single bus|थेट|बदल नको|सीधा|डायरेक्ट", lower))

    return_time = "19:30"
    tm = re.search(r"(\d{1,2})(?::(\d{2}))?\s*(am|pm|वाजता|बजे)?", lower)
    if tm:
        h = int(tm.group(1))
        mn = int(tm.group(2)) if tm.group(2) else 0
        mer = tm.group(3) or ""
        if mer == "pm" and h < 12:
            h += 12
        elif mer == "am" and h == 12:
            h = 0
        elif not mer and 1 <= h <= 11 and re.search(r"night|evening|return|रात्री|सायं|शाम|रात|परत|वापसी", lower):
            h += 12
        if 5 <= h <= 23 and 0 <= mn <= 59:
            return_time = f"{h:02d}:{mn:02d}"

    found: List[Tuple[int, int, str]] = []
    for s in STOPS:
        for alias in s["aliases"]:
            idx = lower.find(alias.lower())
            if idx != -1:
                found.append((idx, -len(alias), s["id"]))
    found.sort()
    ordered: List[str] = []
    for _, _, sid in found:
        if sid not in ordered:
            ordered.append(sid)

    return {
        "start_id": ordered[0] if len(ordered) >= 1 else None,
        "destination_id": ordered[1] if len(ordered) >= 2 else None,
        "persona": persona,
        "language": language,
        "return_time": return_time,
        "step_free_only": step_free_only,
        "no_transfer": no_transfer,
    }
