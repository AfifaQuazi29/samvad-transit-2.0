import {
  Denominations,
  Language,
  ModeType,
  Persona,
  PlanResponse,
  PlannedOption,
  RouteLeg,
  Stop,
  StopReport,
} from '../types.ts';

export const DEMO_NOTICE =
  'Demo data: routes, fares, timings, and sample reports represent a curated Chhatrapati Sambhajinagar prototype network for hackathon demonstration.';

export const STOPS: Stop[] = [
  {
    id: 'cbs',
    name: 'Central Bus Stand (CBS)',
    name_mr: 'केंद्रीय बस स्थानक (CBS)',
    name_hi: 'केंद्रीय बस स्टैंड (CBS)',
    landmark: 'Opp. Baba Petrol Pump, Samarth Nagar entrance',
    landmark_mr: 'बाबा पेट्रोल पंपासमोर, समर्थ नगर प्रवेशद्वार',
    landmark_hi: 'बाबा पेट्रोल पंप के सामने, समर्थ नगर द्वार',
    lat: 19.8762,
    lng: 75.3433,
    step_free: true,
    shelter: true,
    lighting: true,
    zone: 'Central',
    aliases: ['cbs', 'central bus stand', 'bus stand', 'बस स्टँड', 'केंद्रीय बस स्थानक', 'बस स्टैंड', 'baba'],
  },
  {
    id: 'railway',
    name: 'Railway Station',
    name_mr: 'रेल्वे स्टेशन',
    name_hi: 'रेलवे स्टेशन',
    landmark: 'Station Road, Platform 1 Auto & Bus Bay',
    landmark_mr: 'स्टेशन रोड, प्लॅटफॉर्म १ ऑटो व बस थांबा',
    landmark_hi: 'स्टेशन रोड, प्लेटफॉर्म 1 ऑटो व बस स्टॉप',
    lat: 19.8603,
    lng: 75.3137,
    step_free: true,
    shelter: true,
    lighting: true,
    zone: 'South-West',
    aliases: ['railway', 'railway station', 'train station', 'station', 'रेल्वे स्टेशन', 'रेलवे स्टेशन', 'स्टेशन'],
  },
  {
    id: 'kranti',
    name: 'Kranti Chowk',
    name_mr: 'क्रांती चौक',
    name_hi: 'क्रांति चौक',
    landmark: 'Near Chhatrapati Shivaji Maharaj Statue Flyover',
    landmark_mr: 'छत्रपती शिवाजी महाराज पुतळा उड्डाणपुलाजवळ',
    landmark_hi: 'छत्रपति शिवाजी महाराज प्रतिमा फ्लाईओवर के पास',
    lat: 19.8726,
    lng: 75.3249,
    step_free: true,
    shelter: true,
    lighting: true,
    zone: 'Central',
    aliases: ['kranti', 'kranti chowk', 'क्रांती चौक', 'क्रांति चौक', 'shivaji putala'],
  },
  {
    id: 'nirala',
    name: 'Nirala Bazar',
    name_mr: 'निराळा बाजार',
    name_hi: 'निराला बाजार',
    landmark: 'Paithan Gate Market Junction, beside Signal',
    landmark_mr: 'पैठण गेट बाजार चौक, सिग्नलजवळ',
    landmark_hi: 'पैठन गेट बाजार चौक, सिग्नल के पास',
    lat: 19.8774,
    lng: 75.3315,
    step_free: false,
    shelter: false,
    lighting: true,
    zone: 'Central',
    aliases: ['nirala', 'nirala bazar', 'market', 'निराळा बाजार', 'निराला बाजार', 'बाजार'],
  },
  {
    id: 'ghati',
    name: 'GMCH Ghati Hospital',
    name_mr: 'घाटी रुग्णालय (GMCH)',
    name_hi: 'घाटी अस्पताल (GMCH)',
    landmark: 'Main OPD Gate Ramp, Jubilee Park side',
    landmark_mr: 'मुख्य ओपीडी गेट रॅम्प, जुबिली पार्क बाजू',
    landmark_hi: 'मुख्य ओपीडी गेट रैंप, जुबिली पार्क तरफ',
    lat: 19.8866,
    lng: 75.3282,
    step_free: true,
    shelter: true,
    lighting: true,
    zone: 'Medical',
    aliases: ['ghati', 'gmch', 'hospital', 'medical', 'घाटी', 'रुग्णालय', 'हॉस्पिटल', 'अस्पताल', 'दवाखाना'],
  },
  {
    id: 'bhadkal',
    name: 'Bhadkal Gate',
    name_mr: 'भडकल गेट',
    name_hi: 'भडकल गेट',
    landmark: 'Historic Archway, Dr. Babasaheb Ambedkar Circle',
    landmark_mr: 'ऐतिहासिक प्रवेशद्वार, डॉ. बाबासाहेब आंबेडकर चौक',
    landmark_hi: 'ऐतिहासिक द्वार, डॉ. बाबासाहेब आंबेडकर चौक',
    lat: 19.8938,
    lng: 75.3247,
    step_free: false,
    shelter: false,
    lighting: true,
    zone: 'Heritage',
    aliases: ['bhadkal', 'bhadkal gate', 'भडकल गेट', 'भडकल'],
  },
  {
    id: 'panchakki',
    name: 'Panchakki',
    name_mr: 'पाणचक्की',
    name_hi: 'पनचक्की',
    landmark: 'Old Water Mill Entrance, opposite Law College lane',
    landmark_mr: 'जुनी पाणचक्की प्रवेशद्वार, विधी महाविद्यालय गल्लीसमोर',
    landmark_hi: 'पुरानी पनचक्की द्वार, लॉ कॉलेज गली के सामने',
    lat: 19.8886,
    lng: 75.3177,
    step_free: false,
    shelter: true,
    lighting: true,
    zone: 'Heritage',
    aliases: ['panchakki', 'पाणचक्की', 'पनचक्की'],
  },
  {
    id: 'bibi',
    name: 'Bibi Ka Maqbara',
    name_mr: 'बीबी का मकबरा',
    name_hi: 'बीबी का मकबरा',
    landmark: 'Main Ticket Gate Plaza, Maqbara Road',
    landmark_mr: 'मुख्य तिकीट गेट प्लाझा, मकबरा रोड',
    landmark_hi: 'मुख्य टिकट गेट प्लाजा, मकबरा रोड',
    lat: 19.9015,
    lng: 75.3202,
    step_free: true,
    shelter: true,
    lighting: true,
    zone: 'Heritage',
    aliases: ['bibi', 'maqbara', 'bibi ka maqbara', 'बीबी का मकबरा', 'मकबरा'],
  },
  {
    id: 'bamu',
    name: 'Dr. BAMU University',
    name_mr: 'डॉ. बा.आं.म. विद्यापीठ',
    name_hi: 'डॉ. बीएएमयू विश्वविद्यालय',
    landmark: 'Main Gate Arch, University Road',
    landmark_mr: 'मुख्य प्रवेशद्वार कमान, विद्यापीठ रोड',
    landmark_hi: 'मुख्य द्वार कमान, यूनिवर्सिटी रोड',
    lat: 19.9036,
    lng: 75.3106,
    step_free: true,
    shelter: true,
    lighting: true,
    zone: 'Education',
    aliases: ['bamu', 'university', 'dr bamu', 'vidyapeeth', 'विद्यापीठ', 'यूनिवर्सिटी', 'college', 'कॉलेज'],
  },
  {
    id: 'osmanpura',
    name: 'Osmanpura',
    name_mr: 'उस्मानपुरा',
    name_hi: 'उस्मानपुरा',
    landmark: 'Near Peer Bazaar Signal & Coaching Lane',
    landmark_mr: 'पीर बाजार सिग्नल आणि कोचिंग लेनजवळ',
    landmark_hi: 'पीर बाजार सिग्नल और कोचिंग लेन के पास',
    lat: 19.8626,
    lng: 75.3277,
    step_free: true,
    shelter: true,
    lighting: true,
    zone: 'South',
    aliases: ['osmanpura', 'उस्मानपुरा', 'usmanpura'],
  },
  {
    id: 'seven_hills',
    name: 'Seven Hills',
    name_mr: 'सेव्हन हिल्स',
    name_hi: 'सेवन हिल्स',
    landmark: 'Jalna Road Flyover Base, Bus Bay East',
    landmark_mr: 'जालना रोड उड्डाणपुलाखाली, पूर्व बस थांबा',
    landmark_hi: 'जालना रोड फ्लाईओवर के नीचे, पूर्वी बस बे',
    lat: 19.8748,
    lng: 75.3510,
    step_free: true,
    shelter: true,
    lighting: true,
    zone: 'East',
    aliases: ['seven hills', '7 hills', 'सेव्हन हिल्स', 'सेवन हिल्स'],
  },
  {
    id: 'cidco_bus',
    name: 'CIDCO Bus Stand',
    name_mr: 'सिडको बस स्थानक',
    name_hi: 'सिडको बस स्टैंड',
    landmark: 'Jalna Road Highway Bay, N-3 Sector',
    landmark_mr: 'जालना रोड हायवे थांबा, एन-३ सेक्टर',
    landmark_hi: 'जालना रोड हाईवे स्टॉप, एन-3 सेक्टर',
    lat: 19.8758,
    lng: 75.3568,
    step_free: true,
    shelter: true,
    lighting: true,
    zone: 'CIDCO',
    aliases: ['cidco', 'cidco bus stand', 'सिडको', 'सिडको बस स्थानक', 'सिडको बस स्टैंड'],
  },
  {
    id: 'connaught',
    name: 'Connaught Place',
    name_mr: 'कॅनॉट प्लेस',
    name_hi: 'कनॉट प्लेस',
    landmark: 'CIDCO N-5 Garden Circle, Shopping Plaza',
    landmark_mr: 'सिडको एन-५ गार्डन सर्कल, शॉपिंग प्लाझा',
    landmark_hi: 'सिडको एन-5 गार्डन सर्कल, शॉपिंग प्लाजा',
    lat: 19.8744,
    lng: 75.3608,
    step_free: true,
    shelter: true,
    lighting: true,
    zone: 'CIDCO',
    aliases: ['connaught', 'connaught place', 'cannought', 'कॅनॉट प्लेस', 'कनॉट प्लेस'],
  },
  {
    id: 'prozone',
    name: 'Prozone Mall',
    name_mr: 'प्रोझोन मॉल',
    name_hi: 'प्रोजोन मॉल',
    landmark: 'API Corner Entrance, Chikalthana MIDC',
    landmark_mr: 'एपीआय कॉर्नर प्रवेशद्वार, चिकलठाणा एमआयडीसी',
    landmark_hi: 'एपीआई कॉर्नर द्वार, चिकलठाणा एमआईडीसी',
    lat: 19.8772,
    lng: 75.3746,
    step_free: true,
    shelter: true,
    lighting: true,
    zone: 'Chikalthana',
    aliases: ['prozone', 'prozone mall', 'mall', 'प्रोझोन', 'प्रोजोन', 'मॉल'],
  },
  {
    id: 'airport',
    name: 'Airport (Chikalthana)',
    name_mr: 'विमानतळ (चिकलठाणा)',
    name_hi: 'हवाई अड्डा (चिकलठाणा)',
    landmark: 'Departure Forecourt Bay 2, Jalna Road',
    landmark_mr: 'प्रस्थान गेट बे २, जालना रोड',
    landmark_hi: 'प्रस्थान गेट बे 2, जालना रोड',
    lat: 19.8627,
    lng: 75.3981,
    step_free: true,
    shelter: true,
    lighting: true,
    zone: 'East',
    aliases: ['airport', 'chikalthana', 'विमानतळ', 'एअरपोर्ट', 'हवाई अड्डा', 'एयरपोर्ट'],
  },
  {
    id: 'waluj',
    name: 'Waluj MIDC',
    name_mr: 'वाळूज एमआयडीसी',
    name_hi: 'वालूज एमआईडीसी',
    landmark: 'Bajaj Nagar Main Chowk, Industrial Gate',
    landmark_mr: 'बजाज नगर मुख्य चौक, औद्योगिक गेट',
    landmark_hi: 'बजाज नगर मुख्य चौक, औद्योगिक गेट',
    lat: 19.8390,
    lng: 75.2392,
    step_free: false,
    shelter: true,
    lighting: false,
    zone: 'West',
    aliases: ['waluj', 'midc', 'bajaj nagar', 'वाळूज', 'वालूज', 'एमआयडीसी'],
  },
];

export const STOP_MAP: Record<string, Stop> = Object.fromEntries(STOPS.map((s) => [s.id, s]));

interface Edge {
  from: string;
  to: string;
  mode: ModeType;
  service_code: string;
  service_name: string;
  minutes: number;
  fare: number;
  step_free: boolean;
  frequency_min: number;
  last_service: string;
  board_hint: string;
  accessibility_note: string;
}

const RAW_BIDIRECTIONAL_EDGES: Edge[] = [
  // B1: Low-floor AC / Electric City Bus Corridor (Step-free!)
  { from: 'railway', to: 'kranti', mode: 'bus', service_code: 'B1', service_name: 'Smart Bus B1 (Low-Floor)', minutes: 8, fare: 10, step_free: true, frequency_min: 12, last_service: '21:45', board_hint: 'Platform 1 bay, blue LED board "B1 AIRPORT"', accessibility_note: 'Hydraulic ramp & wheelchair bay' },
  { from: 'kranti', to: 'cbs', mode: 'bus', service_code: 'B1', service_name: 'Smart Bus B1 (Low-Floor)', minutes: 9, fare: 10, step_free: true, frequency_min: 12, last_service: '21:45', board_hint: 'Flyover north stop, blue shelter', accessibility_note: 'Low-floor entry, audio stop call' },
  { from: 'cbs', to: 'seven_hills', mode: 'bus', service_code: 'B1', service_name: 'Smart Bus B1 (Low-Floor)', minutes: 7, fare: 10, step_free: true, frequency_min: 12, last_service: '21:45', board_hint: 'CBS Bay 3 (Eastbound Jalna Road)', accessibility_note: 'Wheelchair securement available' },
  { from: 'seven_hills', to: 'cidco_bus', mode: 'bus', service_code: 'B1', service_name: 'Smart Bus B1 (Low-Floor)', minutes: 6, fare: 10, step_free: true, frequency_min: 12, last_service: '21:45', board_hint: 'East service lane stop', accessibility_note: 'Level kerb boarding' },
  { from: 'cidco_bus', to: 'connaught', mode: 'bus', service_code: 'B1', service_name: 'Smart Bus B1 (Low-Floor)', minutes: 5, fare: 10, step_free: true, frequency_min: 12, last_service: '21:45', board_hint: 'Bay 2 toward Connaught / Airport', accessibility_note: 'Low-floor entry' },
  { from: 'connaught', to: 'prozone', mode: 'bus', service_code: 'B1', service_name: 'Smart Bus B1 (Low-Floor)', minutes: 9, fare: 10, step_free: true, frequency_min: 12, last_service: '21:45', board_hint: 'Main circle stop outside plaza', accessibility_note: 'Step-free kerb drop' },
  { from: 'prozone', to: 'airport', mode: 'bus', service_code: 'B1', service_name: 'Smart Bus B1 (Low-Floor)', minutes: 10, fare: 15, step_free: true, frequency_min: 15, last_service: '21:30', board_hint: 'API Corner bus bay', accessibility_note: 'Luggage rack & ramp' },

  // B2: Student & Medical Express
  { from: 'railway', to: 'osmanpura', mode: 'bus', service_code: 'B2', service_name: 'City Bus B2 (University Express)', minutes: 7, fare: 10, step_free: true, frequency_min: 15, last_service: '20:30', board_hint: 'Station Gate 2 stop, orange-white bus "B2 BAMU"', accessibility_note: 'Priority seating; ramp on alternate buses' },
  { from: 'osmanpura', to: 'kranti', mode: 'bus', service_code: 'B2', service_name: 'City Bus B2 (University Express)', minutes: 6, fare: 10, step_free: true, frequency_min: 15, last_service: '20:30', board_hint: 'Peer Bazaar signal stop', accessibility_note: 'Reserved elderly seats near front' },
  { from: 'kranti', to: 'nirala', mode: 'bus', service_code: 'B2', service_name: 'City Bus B2 (University Express)', minutes: 6, fare: 10, step_free: false, frequency_min: 15, last_service: '20:30', board_hint: 'East side stand toward Market', accessibility_note: '1 high step at Nirala curb' },
  { from: 'nirala', to: 'ghati', mode: 'bus', service_code: 'B2', service_name: 'City Bus B2 (University Express)', minutes: 7, fare: 10, step_free: false, frequency_min: 15, last_service: '20:30', board_hint: 'Market signal north corner', accessibility_note: 'Busy market boarding' },
  { from: 'ghati', to: 'bhadkal', mode: 'bus', service_code: 'B2', service_name: 'City Bus B2 (University Express)', minutes: 6, fare: 10, step_free: false, frequency_min: 15, last_service: '20:30', board_hint: 'OPD Gate bus stop', accessibility_note: 'Standard floor height' },
  { from: 'bhadkal', to: 'bamu', mode: 'bus', service_code: 'B2', service_name: 'City Bus B2 (University Express)', minutes: 10, fare: 10, step_free: false, frequency_min: 15, last_service: '20:30', board_hint: 'Ambedkar Circle west lane', accessibility_note: 'Standard floor height' },

  // B3: Heritage & Hospital Low-Floor Loop
  { from: 'cbs', to: 'ghati', mode: 'bus', service_code: 'B3', service_name: 'Smart Bus B3 (Heritage Loop)', minutes: 10, fare: 10, step_free: true, frequency_min: 20, last_service: '19:30', board_hint: 'CBS Bay 1 "B3 MAQBARA"', accessibility_note: 'Low-floor step-free bus' },
  { from: 'ghati', to: 'panchakki', mode: 'bus', service_code: 'B3', service_name: 'Smart Bus B3 (Heritage Loop)', minutes: 8, fare: 10, step_free: true, frequency_min: 20, last_service: '19:30', board_hint: 'Ghati OPD ramp bay', accessibility_note: 'Ramp available; ask conductor' },
  { from: 'panchakki', to: 'bibi', mode: 'bus', service_code: 'B3', service_name: 'Smart Bus B3 (Heritage Loop)', minutes: 7, fare: 10, step_free: true, frequency_min: 20, last_service: '19:30', board_hint: 'Panchakki gate opposite stop', accessibility_note: 'Low-floor entry' },
  { from: 'bibi', to: 'bamu', mode: 'bus', service_code: 'B3', service_name: 'Smart Bus B3 (Heritage Loop)', minutes: 8, fare: 10, step_free: true, frequency_min: 20, last_service: '19:30', board_hint: 'Maqbara ticket gate plaza', accessibility_note: 'Step-free boarding pad' },

  // B4: Industrial Corridor
  { from: 'waluj', to: 'railway', mode: 'bus', service_code: 'B4', service_name: 'City Bus B4 (Waluj Link)', minutes: 24, fare: 15, step_free: false, frequency_min: 20, last_service: '21:00', board_hint: 'Bajaj Nagar Chowk bay', accessibility_note: '2 steps up; front seat for seniors' },
  { from: 'railway', to: 'cbs', mode: 'bus', service_code: 'B4', service_name: 'City Bus B4 (Waluj Link)', minutes: 14, fare: 10, step_free: false, frequency_min: 20, last_service: '21:00', board_hint: 'Railway Station Road stop', accessibility_note: '2 steps up' },

  // B5: CIDCO - Medical Direct (Step-Free!)
  { from: 'cidco_bus', to: 'cbs', mode: 'bus', service_code: 'B5', service_name: 'Smart Bus B5 (CIDCO-Medical)', minutes: 11, fare: 10, step_free: true, frequency_min: 18, last_service: '21:15', board_hint: 'CIDCO Bay 4, green board "B5 GHATI"', accessibility_note: 'Full low-floor step-free' },
  { from: 'prozone', to: 'cidco_bus', mode: 'bus', service_code: 'B5', service_name: 'Smart Bus B5 (CIDCO-Medical)', minutes: 10, fare: 10, step_free: true, frequency_min: 18, last_service: '21:15', board_hint: 'Prozone west gate bus bay', accessibility_note: 'Low-floor entry' },

  // Shared Auto Routes (fast last-mile, affordable, late service, NOT wheelchair accessible)
  { from: 'railway', to: 'osmanpura', mode: 'auto', service_code: 'A1', service_name: 'Shared Auto A1', minutes: 6, fare: 15, step_free: false, frequency_min: 3, last_service: '23:00', board_hint: 'Yellow-black share auto stand outside Gate 1', accessibility_note: 'High step; narrow cabin (not step-free)' },
  { from: 'osmanpura', to: 'kranti', mode: 'auto', service_code: 'A1', service_name: 'Shared Auto A1', minutes: 5, fare: 15, step_free: false, frequency_min: 3, last_service: '23:00', board_hint: 'Flag shared auto going to Kranti Chowk', accessibility_note: 'Narrow seating' },
  { from: 'kranti', to: 'nirala', mode: 'auto', service_code: 'A2', service_name: 'Shared Auto A2', minutes: 4, fare: 12, step_free: false, frequency_min: 3, last_service: '22:30', board_hint: 'Share auto stand next to flyover pillar', accessibility_note: 'Not wheelchair accessible' },
  { from: 'nirala', to: 'ghati', mode: 'auto', service_code: 'A2', service_name: 'Shared Auto A2', minutes: 5, fare: 12, step_free: false, frequency_min: 4, last_service: '22:30', board_hint: 'Signal corner toward Ghati', accessibility_note: 'Not wheelchair accessible' },
  { from: 'ghati', to: 'bhadkal', mode: 'auto', service_code: 'A3', service_name: 'Shared Auto A3', minutes: 4, fare: 12, step_free: false, frequency_min: 4, last_service: '22:00', board_hint: 'Auto lane beside OPD gate', accessibility_note: 'Not wheelchair accessible' },
  { from: 'bhadkal', to: 'panchakki', mode: 'auto', service_code: 'A3', service_name: 'Shared Auto A3', minutes: 5, fare: 12, step_free: false, frequency_min: 5, last_service: '21:45', board_hint: 'Gate arch east corner', accessibility_note: 'Not wheelchair accessible' },
  { from: 'panchakki', to: 'bibi', mode: 'auto', service_code: 'A3', service_name: 'Shared Auto A3', minutes: 6, fare: 15, step_free: false, frequency_min: 5, last_service: '21:45', board_hint: 'Share auto toward Maqbara', accessibility_note: 'Not wheelchair accessible' },
  { from: 'bhadkal', to: 'bamu', mode: 'auto', service_code: 'A4', service_name: 'Shared Auto A4', minutes: 7, fare: 15, step_free: false, frequency_min: 3, last_service: '22:15', board_hint: 'Student share auto bay (white roof mark)', accessibility_note: 'Not wheelchair accessible' },
  { from: 'cbs', to: 'seven_hills', mode: 'auto', service_code: 'A5', service_name: 'Shared Auto A5', minutes: 5, fare: 15, step_free: false, frequency_min: 2, last_service: '23:15', board_hint: 'CBS outside auto line toward Jalna Rd', accessibility_note: 'Not wheelchair accessible' },
  { from: 'seven_hills', to: 'cidco_bus', mode: 'auto', service_code: 'A5', service_name: 'Shared Auto A5', minutes: 4, fare: 12, step_free: false, frequency_min: 3, last_service: '23:15', board_hint: 'Service road auto queue', accessibility_note: 'Not wheelchair accessible' },
  { from: 'cidco_bus', to: 'connaught', mode: 'auto', service_code: 'A5', service_name: 'Shared Auto A5', minutes: 3, fare: 10, step_free: false, frequency_min: 3, last_service: '23:15', board_hint: 'CIDCO N-3 corner stand', accessibility_note: 'Not wheelchair accessible' },
  { from: 'connaught', to: 'prozone', mode: 'auto', service_code: 'A6', service_name: 'Shared Auto A6', minutes: 6, fare: 15, step_free: false, frequency_min: 4, last_service: '22:45', board_hint: 'Garden circle east stand', accessibility_note: 'Not wheelchair accessible' },
  { from: 'cbs', to: 'osmanpura', mode: 'auto', service_code: 'A7', service_name: 'Shared Auto A7', minutes: 7, fare: 15, step_free: false, frequency_min: 4, last_service: '22:30', board_hint: 'CBS south exit auto bay', accessibility_note: 'Not wheelchair accessible' },
  { from: 'cbs', to: 'kranti', mode: 'auto', service_code: 'A7', service_name: 'Shared Auto A7', minutes: 6, fare: 12, step_free: false, frequency_min: 2, last_service: '23:30', board_hint: 'Main CBS auto lane', accessibility_note: 'Not wheelchair accessible' },
  { from: 'waluj', to: 'railway', mode: 'auto', service_code: 'A8', service_name: 'Shared Auto A8', minutes: 18, fare: 25, step_free: false, frequency_min: 6, last_service: '22:15', board_hint: 'Waluj Chowk six-seater stand', accessibility_note: 'Not wheelchair accessible' },
  { from: 'prozone', to: 'airport', mode: 'auto', service_code: 'A6', service_name: 'Shared Auto A6', minutes: 8, fare: 20, step_free: false, frequency_min: 6, last_service: '22:30', board_hint: 'API Corner auto stand', accessibility_note: 'Not wheelchair accessible' },

  // Walking links (₹0)
  { from: 'cidco_bus', to: 'connaught', mode: 'walk', service_code: 'WALK', service_name: 'Walk', minutes: 6, fare: 0, step_free: true, frequency_min: 0, last_service: '23:59', board_hint: 'Wide flat footpath beside N-5 park', accessibility_note: 'Smooth kerb-cut pavement' },
  { from: 'kranti', to: 'nirala', mode: 'walk', service_code: 'WALK', service_name: 'Walk', minutes: 9, fare: 0, step_free: false, frequency_min: 0, last_service: '23:59', board_hint: 'Straight east along Paithan Gate Rd', accessibility_note: 'Uneven shops sidewalk' },
  { from: 'ghati', to: 'panchakki', mode: 'walk', service_code: 'WALK', service_name: 'Walk', minutes: 10, fare: 0, step_free: true, frequency_min: 0, last_service: '23:59', board_hint: 'Tree-shaded road past University lane', accessibility_note: 'Gentle slope, wide shoulder' },
  { from: 'bhadkal', to: 'panchakki', mode: 'walk', service_code: 'WALK', service_name: 'Walk', minutes: 8, fare: 0, step_free: false, frequency_min: 0, last_service: '23:59', board_hint: 'Walk west past historic wall', accessibility_note: 'Narrow paved path' },
  { from: 'seven_hills', to: 'cbs', mode: 'walk', service_code: 'WALK', service_name: 'Walk', minutes: 12, fare: 0, step_free: true, frequency_min: 0, last_service: '23:59', board_hint: 'Jalna Rd wide footpath westbound', accessibility_note: 'Signalized crosswalks' },
  { from: 'bibi', to: 'bamu', mode: 'walk', service_code: 'WALK', service_name: 'Walk', minutes: 14, fare: 0, step_free: true, frequency_min: 0, last_service: '23:59', board_hint: 'Quiet University Gate promenade', accessibility_note: 'Mostly flat wide lane' },
];

// Build bidirectional adjacency graph
const GRAPH: Record<string, Edge[]> = {};
for (const stop of STOPS) GRAPH[stop.id] = [];
for (const edge of RAW_BIDIRECTIONAL_EDGES) {
  GRAPH[edge.from].push(edge);
  GRAPH[edge.to].push({
    ...edge,
    from: edge.to,
    to: edge.from,
  });
}

// Initial demo rider reports
const INITIAL_REPORTS: StopReport[] = [
  {
    id: 'rep-1',
    stop_id: 'ghati',
    stop_name: 'GMCH Ghati Hospital',
    condition: 'good',
    note: 'Ramp at OPD gate is clear and shaded benches are open.',
    severity: 'info',
    created_at: '2026-12-30T08:15:00Z',
    rider_name: 'Meena K.',
    demo: true,
  },
  {
    id: 'rep-2',
    stop_id: 'nirala',
    stop_name: 'Nirala Bazar',
    condition: 'crowded',
    note: 'Heavy market crowd near Paithan Gate signal; board near the north corner.',
    severity: 'warning',
    created_at: '2026-12-30T09:05:00Z',
    rider_name: 'Rohan P.',
    demo: true,
  },
  {
    id: 'rep-3',
    stop_id: 'waluj',
    stop_name: 'Waluj MIDC',
    condition: 'dark_stop',
    note: 'Two streetlights near Bajaj Nagar bus shelter are out after 7 PM.',
    severity: 'critical',
    created_at: '2026-12-29T20:20:00Z',
    rider_name: 'Suresh D.',
    demo: true,
  },
  {
    id: 'rep-4',
    stop_id: 'cbs',
    stop_name: 'Central Bus Stand (CBS)',
    condition: 'delay',
    note: 'B1 low-floor bus running ~6 min behind due to Jalna Rd signal work.',
    severity: 'warning',
    created_at: '2026-12-30T09:20:00Z',
    rider_name: 'Aarti S.',
    demo: true,
  },
];

let REPORTS: StopReport[] = [...INITIAL_REPORTS];

export function getReports(stopId?: string): StopReport[] {
  if (!stopId) return [...REPORTS].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return REPORTS.filter((r) => r.stop_id === stopId).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function addReport(input: {
  stop_id: string;
  condition: StopReport['condition'];
  note: string;
  rider_name?: string;
}): StopReport | null {
  const stop = STOP_MAP[input.stop_id];
  if (!stop) return null;
  const severity: StopReport['severity'] =
    input.condition === 'ramp_blocked' || input.condition === 'dark_stop'
      ? 'critical'
      : input.condition === 'crowded' || input.condition === 'delay' || input.condition === 'waterlogged'
        ? 'warning'
        : 'info';
  const report: StopReport = {
    id: `rep-${Date.now()}`,
    stop_id: stop.id,
    stop_name: stop.name,
    condition: input.condition,
    note: input.note.trim().slice(0, 280),
    severity,
    created_at: new Date().toISOString(),
    rider_name: (input.rider_name || 'Local Rider').trim().slice(0, 40),
    demo: false,
  };
  REPORTS = [report, ...REPORTS].slice(0, 60);
  return report;
}

export function getServiceCount(): number {
  return new Set(RAW_BIDIRECTIONAL_EDGES.filter((e) => e.mode !== 'walk').map((e) => e.service_code)).size;
}

function toMinutes(hhmm: string): number {
  const match = hhmm.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return 18 * 60;
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
}

// Compute realistic fare with flat base + incremental stops on same bus service (no double-charging base fare per segment!)
function computeLegFare(mode: ModeType, serviceCode: string, hopCount: number, persona: Persona): { fare: number; fullFare: number } {
  if (mode === 'walk') return { fare: 0, fullFare: 0 };
  let fullFare = 10;
  if (mode === 'bus') {
    if (serviceCode === 'B4' && hopCount >= 1) fullFare = Math.min(25, 10 + hopCount * 5);
    else if (hopCount <= 2) fullFare = 10;
    else if (hopCount <= 4) fullFare = 15;
    else if (hopCount <= 6) fullFare = 20;
    else fullFare = 25;
  } else {
    // Shared auto
    fullFare = Math.min(40, 10 + hopCount * 5);
    if (serviceCode === 'A8') fullFare = Math.max(25, fullFare);
    if (serviceCode === 'A6' && hopCount >= 2) fullFare = Math.max(20, fullFare);
  }
  const fare = persona === 'student' && mode === 'bus' ? Math.max(5, Math.ceil(fullFare * 0.5)) : fullFare;
  return { fare, fullFare };
}

export function computeExactChange(amount: number): Denominations {
  const rounded = Math.max(0, Math.round(amount));
  let rem = rounded;

  const noteSpecs = [
    { value: 500, color: '#6b7280', label: '₹500 Note' },
    { value: 200, color: '#ea580c', label: '₹200 Note' },
    { value: 100, color: '#7c3aed', label: '₹100 Note' },
    { value: 50, color: '#0891b2', label: '₹50 Note' },
    { value: 20, color: '#84cc16', label: '₹20 Note' },
    { value: 10, color: '#b45309', label: '₹10 Note' },
  ];
  const coinSpecs = [
    { value: 10, color: '#d4af37', label: '₹10 Coin' },
    { value: 5, color: '#c0841a', label: '₹5 Coin' },
    { value: 2, color: '#94a3b8', label: '₹2 Coin' },
    { value: 1, color: '#64748b', label: '₹1 Coin' },
  ];

  const notes: Denominations['notes'] = [];
  for (const n of noteSpecs) {
    // Prefer ₹10 coin when exact remainder is 10-14? Keep ₹10 note for 20+ or ₹10 coin for crisp variety!
    if (n.value === 10 && rem === 10) continue;
    const count = Math.floor(rem / n.value);
    if (count > 0) {
      notes.push({ value: n.value, count, color: n.color, label: n.label });
      rem -= count * n.value;
    }
  }
  const coins: Denominations['coins'] = [];
  for (const c of coinSpecs) {
    const count = Math.floor(rem / c.value);
    if (count > 0) {
      coins.push({ value: c.value, count, color: c.color, label: c.label });
      rem -= count * c.value;
    }
  }
  return { total: rounded, notes, coins };
}

interface PathState {
  cost: number;
  stopId: string;
  lastService: string | null;
  transfers: number;
  edges: Edge[];
  visited: Set<string>;
}

function findPath(
  startId: string,
  destId: string,
  options: {
    objective: 'fastest' | 'cheapest' | 'balanced';
    persona: Persona;
    stepFreeOnly: boolean;
    noTransfer: boolean;
    penalizeService?: string;
    avoidEdges?: Set<string>;
  }
): Edge[] | null {
  if (startId === destId) return [];

  const queue: PathState[] = [
    { cost: 0, stopId: startId, lastService: null, transfers: 0, edges: [], visited: new Set([startId]) },
  ];
  const bestSeen = new Map<string, number>();

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const current = queue.shift()!;

    if (current.stopId === destId) {
      return current.edges;
    }

    const stateKey = `${current.stopId}|${current.lastService || 'START'}|${current.transfers}`;
    const prevBest = bestSeen.get(stateKey);
    if (prevBest !== undefined && prevBest <= current.cost) continue;
    bestSeen.set(stateKey, current.cost);

    if (current.edges.length > 10) continue;

    for (const edge of GRAPH[current.stopId] || []) {
      if (current.visited.has(edge.to)) continue;
      if (options.stepFreeOnly && !edge.step_free) continue;
      if (options.persona === 'wheelchair' && edge.mode === 'auto') continue;
      if (options.persona === 'wheelchair' && !edge.step_free) continue;

      const edgeSig = `${edge.service_code}:${edge.from}->${edge.to}`;
      if (options.avoidEdges?.has(edgeSig)) continue;

      const isTransfer =
        current.lastService !== null &&
        current.lastService !== edge.service_code &&
        !(edge.mode === 'walk' && current.lastService === 'WALK');

      const nextTransfers =
        isTransfer && edge.mode !== 'walk' && current.lastService !== 'WALK'
          ? current.transfers + 1
          : current.transfers;

      if (options.noTransfer && nextTransfers > 0) continue;
      if (nextTransfers > 2) continue;

      let stepCost = 0;
      const transferWait = isTransfer && edge.mode !== 'walk' ? Math.max(4, Math.round(edge.frequency_min * 0.5)) : 0;

      if (options.objective === 'fastest') {
        stepCost = edge.minutes + transferWait + (isTransfer ? 3 : 0);
        if (options.persona === 'elderly' && edge.mode === 'walk') stepCost += edge.minutes * 1.4;
        if (options.persona === 'elderly' && isTransfer) stepCost += 8;
        if (edge.mode === 'walk') stepCost += 2;
      } else if (options.objective === 'cheapest') {
        const marginalFare =
          edge.mode === 'walk'
            ? 0
            : current.lastService === edge.service_code
              ? edge.mode === 'bus'
                ? 2.5
                : 5
              : options.persona === 'student' && edge.mode === 'bus'
                ? edge.fare * 0.5
                : edge.fare;
        stepCost = marginalFare * 10 + edge.minutes * 0.25 + (isTransfer ? 6 : 0);
        if (options.persona === 'elderly' && edge.mode === 'walk') stepCost += 12;
      } else {
        // balanced backup
        stepCost = edge.minutes * 0.8 + (edge.mode === 'walk' ? 3 : edge.fare * 0.8) + (isTransfer ? 5 : 0);
      }

      if (options.penalizeService && edge.service_code === options.penalizeService) {
        stepCost += 45;
      }

      const nextVisited = new Set(current.visited);
      nextVisited.add(edge.to);

      queue.push({
        cost: current.cost + stepCost,
        stopId: edge.to,
        lastService: edge.service_code,
        transfers: nextTransfers,
        edges: [...current.edges, edge],
        visited: nextVisited,
      });
    }
  }

  return null;
}

function buildOption(
  edges: Edge[],
  tag: PlannedOption['tag'],
  label: string,
  persona: Persona,
  returnTime: string,
  language: Language
): PlannedOption {
  const legs: RouteLeg[] = [];
  for (const edge of edges) {
    const prev = legs[legs.length - 1];
    if (prev && prev.service_code === edge.service_code && prev.mode === edge.mode) {
      prev.to_id = edge.to;
      prev.to_name = STOP_MAP[edge.to].name;
      prev.to_name_mr = STOP_MAP[edge.to].name_mr;
      prev.to_name_hi = STOP_MAP[edge.to].name_hi;
      prev.to_landmark = STOP_MAP[edge.to].landmark;
      prev.intermediate_stops.push(STOP_MAP[edge.from].name);
      prev.minutes += edge.minutes;
      prev.step_free = prev.step_free && edge.step_free;
      if (toMinutes(edge.last_service) < toMinutes(prev.last_service)) {
        prev.last_service = edge.last_service;
      }
      prev.path_coords.push({
        lat: STOP_MAP[edge.to].lat,
        lng: STOP_MAP[edge.to].lng,
        stop_id: edge.to,
        name: STOP_MAP[edge.to].name,
      });
    } else {
      const fromStop = STOP_MAP[edge.from];
      const toStop = STOP_MAP[edge.to];
      legs.push({
        mode: edge.mode,
        service_code: edge.service_code,
        service_name: edge.service_name,
        from_id: edge.from,
        to_id: edge.to,
        from_name: fromStop.name,
        from_name_mr: fromStop.name_mr,
        from_name_hi: fromStop.name_hi,
        to_name: toStop.name,
        to_name_mr: toStop.name_mr,
        to_name_hi: toStop.name_hi,
        from_landmark: fromStop.landmark,
        to_landmark: toStop.landmark,
        intermediate_stops: [],
        minutes: edge.minutes,
        fare: edge.fare,
        full_fare: edge.fare,
        step_free: edge.step_free,
        frequency_min: edge.frequency_min,
        last_service: edge.last_service,
        board_hint: edge.board_hint,
        accessibility_note: edge.accessibility_note,
        path_coords: [
          { lat: fromStop.lat, lng: fromStop.lng, stop_id: fromStop.id, name: fromStop.name },
          { lat: toStop.lat, lng: toStop.lng, stop_id: toStop.id, name: toStop.name },
        ],
      });
    }
  }

  let totalMinutes = 0;
  let totalFare = 0;
  let fullFare = 0;
  let walkMinutes = 0;
  let earliestLast = '23:59';
  let allStepFree = true;

  for (let i = 0; i < legs.length; i++) {
    const leg = legs[i];
    const hopCount = leg.intermediate_stops.length + 1;
    const f = computeLegFare(leg.mode, leg.service_code, hopCount, persona);
    leg.fare = f.fare;
    leg.full_fare = f.fullFare;
    totalMinutes += leg.minutes;
    if (i > 0 && leg.mode !== 'walk') {
      totalMinutes += Math.max(4, Math.round(leg.frequency_min * 0.4)); // realistic transfer wait
    }
    totalFare += leg.fare;
    fullFare += leg.full_fare;
    if (leg.mode === 'walk') walkMinutes += leg.minutes;
    if (!leg.step_free) allStepFree = false;
    if (leg.mode !== 'walk' && toMinutes(leg.last_service) < toMinutes(earliestLast)) {
      earliestLast = leg.last_service;
    }
  }

  const rideLegs = legs.filter((l) => l.mode !== 'walk');
  const transfers = Math.max(0, rideLegs.length - 1);

  // Last-service warning check
  let lastServiceWarning: PlannedOption['last_service_warning'] = null;
  if (rideLegs.length > 0 && returnTime) {
    const retMin = toMinutes(returnTime);
    const lastMin = toMinutes(earliestLast);
    const margin = lastMin - retMin;
    if (margin < 0) {
      lastServiceWarning = {
        level: 'missed',
        return_time: returnTime,
        last_service: earliestLast,
        margin_minutes: margin,
        message: `Return time ${returnTime} is AFTER the last service (${earliestLast}). Switch to a shared auto or leave earlier.`,
        message_mr: `परतीची वेळ (${returnTime}) शेवटच्या सेवेनंतर (${earliestLast}) आहे. शेअर ऑटो वापरा किंवा लवकर निघा.`,
        message_hi: `वापसी का समय (${returnTime}) आखिरी सेवा (${earliestLast}) के बाद है। शेयर ऑटो लें या पहले निकलें।`,
      };
    } else if (margin <= 40) {
      lastServiceWarning = {
        level: 'tight',
        return_time: returnTime,
        last_service: earliestLast,
        margin_minutes: margin,
        message: `Tight buffer: last service leaves at ${earliestLast} (${margin} min after your ${returnTime} return time).`,
        message_mr: `कमी वेळ आहे: शेवटची गाडी ${earliestLast} वाजता आहे (तुमच्या ${returnTime} च्या वेळेनंतर फक्त ${margin} मिनिटे).`,
        message_hi: `समय कम है: आखिरी सेवा ${earliestLast} बजे है (आपकी ${returnTime} की वापसी के ${margin} मिनट बाद)।`,
      };
    } else {
      lastServiceWarning = {
        level: 'safe',
        return_time: returnTime,
        last_service: earliestLast,
        margin_minutes: margin,
        message: `Safe margin: services run until ${earliestLast} (${margin} min after ${returnTime}).`,
        message_mr: `सुरक्षित वेळ: गाड्या ${earliestLast} वाजेपर्यंत सुरू आहेत (${returnTime} नंतर ${margin} मिनिटे शिल्लक).`,
        message_hi: `सुरक्षित समय: सेवाएं ${earliestLast} बजे तक चलती हैं (${returnTime} के बाद ${margin} मिनट बाकी)।`,
      };
    }
  }

  const firstLeg = legs[0];
  const lastLeg = legs[legs.length - 1];
  const serviceSummary = rideLegs.map((l) => l.service_code).join(' → ') || 'Walk';

  const destNameEn = lastLeg.to_name;
  const destNameMr = lastLeg.to_name_mr;
  const destNameHi = lastLeg.to_name_hi;
  const boardMr = firstLeg.from_name_mr;
  const boardHi = firstLeg.from_name_hi;
  const concessionMr = persona === 'student' && rideLegs.some((l) => l.mode === 'bus') ? ' (विद्यार्थी पास सवलत)' : '';
  const concessionHi = persona === 'student' && rideLegs.some((l) => l.mode === 'bus') ? ' (छात्र रियायत)' : '';
  const accessMr = persona === 'wheelchair' || persona === 'elderly' ? ' कृपया बस सावकाश थांबवा, चढण्यास मदत लागेल.' : '';
  const accessHi = persona === 'wheelchair' || persona === 'elderly' ? ' कृपया बस धीरे रोकें, चढ़ने में सहायता चाहिए।' : '';

  const conductorCard = {
    en: `Please give 1 ticket from ${firstLeg.from_name} to ${destNameEn} (${serviceSummary}, ₹${totalFare}).${persona === 'elderly' || persona === 'wheelchair' ? ' Please stop carefully for accessible boarding.' : ''}`,
    mr: `कृपया ${boardMr} ते ${destNameMr} साठी १ तिकीट द्या (${serviceSummary}, ₹${totalFare}${concessionMr}).${accessMr}`,
    hi: `कृपया ${boardHi} से ${destNameHi} के लिए 1 टिकट दें (${serviceSummary}, ₹${totalFare}${concessionHi}).${accessHi}`,
    destination_line: `${serviceSummary} · ${destNameEn} / ${destNameMr}`,
  };

  const localizedMsg =
    language === 'mr' ? conductorCard.mr : language === 'hi' ? conductorCard.hi : conductorCard.en;

  const whatsappText = [
    `SamvadTransit Journey (Chhatrapati Sambhajinagar — Demo Data)`,
    `From: ${firstLeg.from_name} (${boardMr})`,
    `To: ${destNameEn} (${destNameMr})`,
    `Route: ${serviceSummary}`,
    `Time: ${totalMinutes} min | Fare: ₹${totalFare} | Transfers: ${transfers}`,
    `Return check: ${lastServiceWarning ? lastServiceWarning.message : 'OK'}`,
    `Conductor note: ${localizedMsg}`,
  ].join('\n');

  return {
    id: `${tag}-${serviceSummary}-${totalMinutes}-${totalFare}`,
    label,
    tag,
    legs,
    total_minutes: totalMinutes,
    total_fare: totalFare,
    full_fare: fullFare,
    transfers,
    walk_minutes: walkMinutes,
    step_free: allStepFree,
    earliest_last_service: earliestLast,
    last_service_warning: lastServiceWarning,
    exact_change: computeExactChange(totalFare),
    conductor_card: conductorCard,
    whatsapp_text: whatsappText,
    whatsapp_url: `https://wa.me/?text=${encodeURIComponent(whatsappText)}`,
  };
}

function signatureOf(edges: Edge[]): string {
  return edges.map((e) => `${e.service_code}:${e.to}`).join('|');
}

export function planJourney(params: {
  startId: string;
  destId: string;
  persona: Persona;
  language: Language;
  returnTime: string;
  stepFreeOnly: boolean;
  noTransfer: boolean;
}): Omit<PlanResponse, 'explanation' | 'gemini_status' | 'gemini_note'> {
  const origin = STOP_MAP[params.startId] || STOPS[0];
  const destination = STOP_MAP[params.destId] || STOPS[4];
  const warnings: string[] = [];

  if (origin.id === destination.id) {
    warnings.push('Start and destination are the same stop. Choose a different destination to compare routes.');
    return {
      demo_data: true,
      origin,
      destination,
      persona: params.persona,
      language: params.language,
      return_time: params.returnTime,
      filters: { step_free_only: params.stepFreeOnly, no_transfer: params.noTransfer },
      fastest: null,
      cheapest: null,
      backup: null,
      recommended: null,
      tradeoff_comparison: 'Same stop selected — no transit trip needed.',
      warnings,
    };
  }

  const fastEdges = findPath(origin.id, destination.id, {
    objective: 'fastest',
    persona: params.persona,
    stepFreeOnly: params.stepFreeOnly,
    noTransfer: params.noTransfer,
  });

  const cheapEdges = findPath(origin.id, destination.id, {
    objective: 'cheapest',
    persona: params.persona,
    stepFreeOnly: params.stepFreeOnly,
    noTransfer: params.noTransfer,
  });

  if (!fastEdges && !cheapEdges) {
    const why = params.stepFreeOnly && params.noTransfer
      ? 'No direct step-free route exists between these stops. Try turning off "No transfer" or "Step-free only".'
      : params.stepFreeOnly
        ? 'No 100% step-free route connects these stops in our demo network. Try allowing one mixed connection.'
        : 'No direct single-service route found. Try turning off "No transfer".';
    warnings.push(why);
    return {
      demo_data: true,
      origin,
      destination,
      persona: params.persona,
      language: params.language,
      return_time: params.returnTime,
      filters: { step_free_only: params.stepFreeOnly, no_transfer: params.noTransfer },
      fastest: null,
      cheapest: null,
      backup: null,
      recommended: null,
      tradeoff_comparison: why,
      warnings,
    };
  }

  const primaryEdges = fastEdges || cheapEdges!;
  const fastest = buildOption(primaryEdges, 'fastest', 'Fastest Option', params.persona, params.returnTime, params.language);

  let cheapest: PlannedOption | null = null;
  if (cheapEdges && signatureOf(cheapEdges) !== signatureOf(primaryEdges)) {
    cheapest = buildOption(cheapEdges, 'cheapest', 'Cheapest Option', params.persona, params.returnTime, params.language);
  } else {
    // Still surface cheapest view as same option marked accordingly
    cheapest = buildOption(cheapEdges || primaryEdges, 'cheapest', 'Cheapest Option', params.persona, params.returnTime, params.language);
  }

  // Find a genuinely different backup route by penalizing the primary service code
  const mainService = fastest.legs.find((l) => l.mode !== 'walk')?.service_code;
  let backupEdges = findPath(origin.id, destination.id, {
    objective: 'balanced',
    persona: params.persona,
    stepFreeOnly: params.stepFreeOnly,
    noTransfer: false,
    penalizeService: mainService,
  });

  if (
    backupEdges &&
    (signatureOf(backupEdges) === signatureOf(primaryEdges) ||
      (cheapEdges && signatureOf(backupEdges) === signatureOf(cheapEdges)))
  ) {
    // Try avoiding the first ride edge directly
    const avoid = new Set<string>();
    const firstRide = primaryEdges.find((e) => e.mode !== 'walk');
    if (firstRide) avoid.add(`${firstRide.service_code}:${firstRide.from}->${firstRide.to}`);
    backupEdges = findPath(origin.id, destination.id, {
      objective: 'fastest',
      persona: params.persona,
      stepFreeOnly: false,
      noTransfer: false,
      avoidEdges: avoid,
    });
  }

  const backup =
    backupEdges && signatureOf(backupEdges) !== signatureOf(primaryEdges)
      ? buildOption(backupEdges, 'backup', 'Backup Route', params.persona, params.returnTime, params.language)
      : null;

  // Choose recommended according to persona!
  let recommended: PlannedOption = fastest;
  if (params.persona === 'student' && cheapest) {
    recommended = cheapest;
  } else if (params.persona === 'elderly') {
    const candidates = [fastest, cheapest, backup].filter(Boolean) as PlannedOption[];
    candidates.sort((a, b) => a.transfers * 25 + a.walk_minutes * 2 + a.total_minutes - (b.transfers * 25 + b.walk_minutes * 2 + b.total_minutes));
    recommended = candidates[0];
  } else if (params.persona === 'wheelchair') {
    const candidates = [fastest, cheapest, backup].filter((c): c is PlannedOption => !!c && c.step_free);
    if (candidates.length > 0) recommended = candidates[0];
  }

  recommended = { ...recommended, tag: 'recommended' };

  // Build plain tradeoff comparison vs backup route
  let tradeoff = '';
  if (backup) {
    const timeDiff = backup.total_minutes - recommended.total_minutes;
    const fareDiff = backup.total_fare - recommended.total_fare;
    const timeText =
      timeDiff > 0 ? `${timeDiff} min slower` : timeDiff < 0 ? `${Math.abs(timeDiff)} min faster` : 'same duration';
    const fareText =
      fareDiff > 0 ? `₹${fareDiff} more` : fareDiff < 0 ? `₹${Math.abs(fareDiff)} cheaper` : 'same fare';
    const transferText =
      backup.transfers === recommended.transfers
        ? `same ${backup.transfers} transfer${backup.transfers === 1 ? '' : 's'}`
        : `${backup.transfers} vs ${recommended.transfers} transfer${recommended.transfers === 1 ? '' : 's'}`;
    const accessText =
      backup.step_free === recommended.step_free
        ? ''
        : backup.step_free
          ? ' Backup is fully step-free.'
          : ' Backup is NOT step-free.';
    tradeoff = `Backup (${backup.legs.map((l) => l.service_code).join(' → ')}) is ${timeText}, ${fareText}, with ${transferText}.${accessText}`;
  } else {
    tradeoff = 'No distinct backup corridor available under current filters. Relaxing step-free or transfer filters reveals alternatives.';
  }

  if (recommended.last_service_warning && recommended.last_service_warning.level !== 'safe') {
    warnings.push(recommended.last_service_warning.message);
  }
  if (params.persona === 'wheelchair' && !recommended.step_free) {
    warnings.push('Warning: No fully step-free path matched. Check backup or ask station staff before boarding.');
  }

  // Check active stop reports on origin/destination
  const relevantReports = REPORTS.filter(
    (r) => (r.stop_id === origin.id || r.stop_id === destination.id) && r.severity !== 'info'
  ).slice(0, 2);
  for (const r of relevantReports) {
    warnings.push(`Rider report at ${r.stop_name}: ${r.note}`);
  }

  return {
    demo_data: true,
    origin,
    destination,
    persona: params.persona,
    language: params.language,
    return_time: params.returnTime,
    filters: { step_free_only: params.stepFreeOnly, no_transfer: params.noTransfer },
    fastest,
    cheapest,
    backup,
    recommended,
    tradeoff_comparison: tradeoff,
    warnings,
  };
}

// Offline rule-based multilingual parser fallback
export function parseQueryOffline(query: string): {
  start_id: string | null;
  destination_id: string | null;
  persona: Persona;
  language: Language;
  return_time: string;
  step_free_only: boolean;
  no_transfer: boolean;
} {
  const lower = query.toLowerCase();

  // Detect Devanagari script -> Marathi or Hindi
  let language: Language = 'en';
  if (/[\u0900-\u097F]/.test(query)) {
    const marathiHints = ['मला', 'पासून', 'जायचे', 'आहे', 'परत', 'व्हीलचेअर', 'विद्यार्थी', 'ज्येष्ठ', 'कधी', 'ते', 'पर्यंत', 'नाही'];
    const hindiHints = ['मुझे', 'से', 'जाना', 'है', 'वापसी', 'छात्र', 'बुजुर्ग', 'कब', 'तक', 'चाहिए', 'को'];
    const mrScore = marathiHints.filter((w) => query.includes(w)).length;
    const hiScore = hindiHints.filter((w) => query.includes(w)).length;
    language = hiScore > mrScore ? 'hi' : 'mr';
  }

  // Detect persona
  let persona: Persona = 'regular';
  if (/wheelchair|step.?free|ramp|disabled|व्हीलचेअर|व्हीलचेयर|दिव्यांग|रॅम्प|रैंप/.test(lower)) {
    persona = 'wheelchair';
  } else if (/elderly|senior|old|grandpa|grandma|आजोबा|आजी|ज्येष्ठ|वृद्ध|बुजुर्ग|दादा|दादी/.test(lower)) {
    persona = 'elderly';
  } else if (/student|college|school|pass|vidyarthi|विद्यार्थी|छात्र|कॉलेज|शाळा|स्कूल/.test(lower)) {
    persona = 'student';
  }

  const step_free_only = persona === 'wheelchair' || /step.?free|no stairs|ramp|पायऱ्या नको|रैंप/.test(lower);
  const no_transfer = /no transfer|direct|single bus|थेट|बदल नको|सीधा|डायरेक्ट/.test(lower);

  // Extract return time (e.g., 8 pm, 20:30, 9:15 PM, रात्री ८)
  let return_time = '19:30';
  const timeMatch = lower.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm|वाजता|बजे)?/);
  if (timeMatch) {
    let h = parseInt(timeMatch[1], 10);
    const m = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
    const mer = timeMatch[3] || '';
    if (mer === 'pm' && h < 12) h += 12;
    else if (mer === 'am' && h === 12) h = 0;
    else if (!mer && h >= 1 && h <= 11 && /night|evening|return|रात्री|सायं|शाम|रात|परत|वापसी/.test(lower)) {
      if (h < 12) h += 12;
    }
    if (h >= 5 && h <= 23 && m >= 0 && m <= 59) {
      return_time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
  }

  // Match stops in order of appearance in query string
  const found: Array<{ idx: number; stopId: string; len: number }> = [];
  for (const stop of STOPS) {
    for (const alias of stop.aliases) {
      const idx = lower.indexOf(alias.toLowerCase());
      if (idx !== -1) {
        found.push({ idx, stopId: stop.id, len: alias.length });
      }
    }
  }
  found.sort((a, b) => a.idx - b.idx || b.len - a.len);

  const uniqueOrdered: string[] = [];
  for (const f of found) {
    if (!uniqueOrdered.includes(f.stopId)) uniqueOrdered.push(f.stopId);
  }

  return {
    start_id: uniqueOrdered[0] || null,
    destination_id: uniqueOrdered[1] || null,
    persona,
    language,
    return_time,
    step_free_only,
    no_transfer,
  };
}
