export type Language = 'en' | 'mr' | 'hi';
export type Persona = 'regular' | 'student' | 'elderly' | 'wheelchair';
export type ModeType = 'bus' | 'auto' | 'walk';

export interface Stop {
  id: string;
  name: string;
  name_mr: string;
  name_hi: string;
  landmark: string;
  landmark_mr: string;
  landmark_hi: string;
  lat: number;
  lng: number;
  step_free: boolean;
  shelter: boolean;
  lighting: boolean;
  zone: string;
  aliases: string[];
}

export interface RouteLeg {
  mode: ModeType;
  service_code: string;
  service_name: string;
  from_id: string;
  to_id: string;
  from_name: string;
  from_name_mr: string;
  from_name_hi: string;
  to_name: string;
  to_name_mr: string;
  to_name_hi: string;
  from_landmark: string;
  to_landmark: string;
  intermediate_stops: string[];
  minutes: number;
  fare: number;
  full_fare: number;
  step_free: boolean;
  frequency_min: number;
  last_service: string;
  board_hint: string;
  accessibility_note: string;
  path_coords: Array<{ lat: number; lng: number; stop_id: string; name: string }>;
}

export interface Denominations {
  total: number;
  notes: Array<{ value: number; count: number; color: string; label: string }>;
  coins: Array<{ value: number; count: number; color: string; label: string }>;
}

export interface PlannedOption {
  id: string;
  label: string;
  tag: 'recommended' | 'fastest' | 'cheapest' | 'backup';
  legs: RouteLeg[];
  total_minutes: number;
  total_fare: number;
  full_fare: number;
  transfers: number;
  walk_minutes: number;
  step_free: boolean;
  earliest_last_service: string;
  last_service_warning: {
    level: 'safe' | 'tight' | 'missed';
    message: string;
    message_mr: string;
    message_hi: string;
    return_time: string;
    last_service: string;
    margin_minutes: number;
  } | null;
  exact_change: Denominations;
  conductor_card: {
    en: string;
    mr: string;
    hi: string;
    destination_line: string;
  };
  whatsapp_text: string;
  whatsapp_url: string;
}

export interface PlanResponse {
  demo_data: boolean;
  origin: Stop;
  destination: Stop;
  persona: Persona;
  language: Language;
  return_time: string;
  filters: {
    step_free_only: boolean;
    no_transfer: boolean;
  };
  fastest: PlannedOption | null;
  cheapest: PlannedOption | null;
  backup: PlannedOption | null;
  recommended: PlannedOption | null;
  tradeoff_comparison: string;
  explanation: string;
  gemini_status: 'live' | 'offline_fallback';
  gemini_note: string;
  warnings: string[];
}

export interface ParseResponse {
  start_id: string | null;
  destination_id: string | null;
  start_name: string | null;
  destination_name: string | null;
  persona: Persona;
  language: Language;
  return_time: string;
  step_free_only: boolean;
  no_transfer: boolean;
  raw_query: string;
  gemini_status: 'live' | 'offline_fallback';
  gemini_note: string;
}

export interface StopReport {
  id: string;
  stop_id: string;
  stop_name: string;
  condition: 'good' | 'crowded' | 'delay' | 'ramp_blocked' | 'dark_stop' | 'waterlogged';
  note: string;
  severity: 'info' | 'warning' | 'critical';
  created_at: string;
  rider_name: string;
  demo: boolean;
}

export interface BusLensResult {
  verdict: 'confirmed' | 'mismatch' | 'not_confirmed';
  confidence: 'high' | 'medium' | 'low';
  headline: string;
  explanation: string;
  detected_service: string | null;
  detected_destination: string | null;
  detected_fare: number | null;
  checks: {
    service_match: 'match' | 'mismatch' | 'unclear';
    destination_match: 'match' | 'mismatch' | 'unclear';
    fare_match: 'match' | 'mismatch' | 'unclear';
  };
  advice: string;
  gemini_status: 'live' | 'offline_fallback';
  gemini_note: string;
}

export interface ApiMeta {
  app_name: string;
  city: string;
  demo_data: boolean;
  notice: string;
  stop_count: number;
  service_count: number;
  gemini_configured: boolean;
  gemini_model: string;
  maps_configured: boolean;
  features: string[];
}
