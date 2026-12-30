import type { Language, Persona } from '../types.ts';

export const UI_COPY: Record<
  Language,
  {
    navPlan: string;
    navMap: string;
    navLens: string;
    navReports: string;
    conductorBtn: string;
    heroTitle: string;
    heroSub: string;
    demoBadge: string;
    askLabel: string;
    askPlaceholder: string;
    speakBtn: string;
    listening: string;
    understandBtn: string;
    fromLabel: string;
    toLabel: string;
    returnLabel: string;
    stepFreeLabel: string;
    noTransferLabel: string;
    planBtn: string;
    swapBtn: string;
    personas: Record<Persona, { label: string; focus: string }>;
    examples: string[];
    fastestLabel: string;
    cheapestLabel: string;
    recommendedLabel: string;
    backupLabel: string;
    tradeoffTitle: string;
    fareCardTitle: string;
    conductorTitle: string;
    whatsappBtn: string;
    readAloudBtn: string;
    busLensTitle: string;
    reportsTitle: string;
    liveAi: string;
    offlineFallback: string;
    mapTitle: string;
    getReadyTitle: string;
  }
> = {
  en: {
    navPlan: 'Plan',
    navMap: 'Map',
    navLens: 'Bus Lens',
    navReports: 'Reports',
    conductorBtn: 'Conductor Card',
    heroTitle: 'Simple journeys across Chhatrapati Sambhajinagar',
    heroSub: 'Compare bus, shared auto, and walk routes with exact change, Marathi/Hindi/English conductor cards, and accessibility checks.',
    demoBadge: 'Demo data · Verified prototype network',
    askLabel: 'Type or speak in Marathi, Hindi, or English',
    askPlaceholder: 'e.g. "I am a student going from Railway Station to BAMU University, return 8:30 PM"',
    speakBtn: 'Speak',
    listening: 'Listening…',
    understandBtn: 'Fill form',
    fromLabel: 'Start stop',
    toLabel: 'Destination',
    returnLabel: 'Return by',
    stepFreeLabel: 'Step-free only',
    noTransferLabel: 'No transfer',
    planBtn: 'Find Best Routes',
    swapBtn: 'Swap',
    personas: {
      regular: { label: 'Regular', focus: 'Balanced speed, cost & backup comparison' },
      student: { label: 'Student', focus: 'Cheapest bus pass fare & return-time alert first' },
      elderly: { label: 'Elderly', focus: 'Large text, fewest transfers & minimal walking' },
      wheelchair: { label: 'Wheelchair', focus: '100% step-free low-floor buses & ramp stops' },
    },
    examples: [
      'Student from Railway Station to BAMU University returning 8:30 PM',
      'Wheelchair route from CBS to Prozone Mall step free',
      'मला रेल्वे स्टेशनपासून घाटी रुग्णालयात जायचे आहे, आजीसाठी, परत ८ वाजता',
      'मुझे क्रांति चौक से बीबी का मकबरा जाना है, वापसी 7:45 PM',
    ],
    fastestLabel: 'Fastest',
    cheapestLabel: 'Cheapest',
    recommendedLabel: 'Recommended',
    backupLabel: 'Backup Route',
    tradeoffTitle: 'Backup comparison',
    fareCardTitle: 'Exact-change fare card',
    conductorTitle: 'Show to conductor or driver',
    whatsappBtn: 'Share on WhatsApp',
    readAloudBtn: 'Read aloud',
    busLensTitle: 'Bus Lens photo check',
    reportsTitle: 'Rider stop condition reports',
    liveAi: 'Gemini Live',
    offlineFallback: 'Offline Fallback',
    mapTitle: 'Route & landmark map',
    getReadyTitle: 'Get ready to alight',
  },
  mr: {
    navPlan: 'मार्ग',
    navMap: 'नकाशा',
    navLens: 'बस लेन्स',
    navReports: 'स्थिती',
    conductorBtn: 'वाहक कार्ड',
    heroTitle: 'छत्रपती संभाजीनगरमधील सोपा व सुरक्षित प्रवास',
    heroSub: 'बस, शेअर ऑटो आणि पायी मार्गांची तुलना करा — सुटे पैसे, मराठी वाहक कार्ड आणि व्हीलचेअर सुलभतेसह.',
    demoBadge: 'डेमो डेटा · नमुना शहर बस व ऑटो नेटवर्क',
    askLabel: 'मराठी, हिंदी किंवा इंग्रजीमध्ये लिहा किंवा बोला',
    askPlaceholder: 'उदा. "रेल्वे स्टेशन ते घाटी रुग्णालय, आजीसाठी, परत ८ वाजता"',
    speakBtn: 'बोला',
    listening: 'ऐकत आहे…',
    understandBtn: 'तपशील भरा',
    fromLabel: 'सुरुवातीचा थांबा',
    toLabel: 'जाण्याचे ठिकाण',
    returnLabel: 'परतीची वेळ',
    stepFreeLabel: 'फक्त स्टेप-फ्री',
    noTransferLabel: 'बदल नको (थेट)',
    planBtn: 'सर्वोत्तम मार्ग शोधा',
    swapBtn: 'अदलाबदल',
    personas: {
      regular: { label: 'सामान्य', focus: 'वेळ, भाडे आणि पर्यायी मार्गांची तुलना' },
      student: { label: 'विद्यार्थी', focus: 'स्वस्त पास भाडे आणि शेवटची गाडी सूचना' },
      elderly: { label: 'ज्येष्ठ नागरिक', focus: 'मोठे अक्षर, कमी चालणे आणि कमी बदल' },
      wheelchair: { label: 'व्हीलचेअर', focus: 'फक्त लो-फ्लोर रॅम्प बस व सुलभ थांबे' },
    },
    examples: [
      'मला रेल्वे स्टेशनपासून घाटी रुग्णालयात जायचे आहे, आजीसाठी, परत ८ वाजता',
      'विद्यार्थी मार्ग सिडको ते विद्यापीठ, परत रात्री ८:३० वाजता',
      'CBS ते प्रोझोन मॉल व्हीलचेअर स्टेप-फ्री बस',
      'Kranti Chowk to Bibi Ka Maqbara return 7:30 PM',
    ],
    fastestLabel: 'सर्वात जलद',
    cheapestLabel: 'सर्वात स्वस्त',
    recommendedLabel: 'शिफारस केलेला',
    backupLabel: 'पर्यायी मार्ग',
    tradeoffTitle: 'पर्यायी मार्गाशी तुलना',
    fareCardTitle: 'सुटे पैसे (नोटा व नाणी)',
    conductorTitle: 'वाहक किंवा चालकांना दाखवा',
    whatsappBtn: 'WhatsApp वर पाठवा',
    readAloudBtn: 'ऐका',
    busLensTitle: 'बस लेन्स फोटो तपासणी',
    reportsTitle: 'प्रवाशांचे थांबा अहवाल',
    liveAi: 'जेमिनी सक्रिय',
    offlineFallback: 'ऑफलाइन बॅकअप',
    mapTitle: 'थांबे व खुणा नकाशा',
    getReadyTitle: 'उतरण्याची तयारी करा',
  },
  hi: {
    navPlan: 'रूट',
    navMap: 'नक्शा',
    navLens: 'बस लेंस',
    navReports: 'रिपोर्ट',
    conductorBtn: 'कंडक्टर कार्ड',
    heroTitle: 'छत्रपति संभाजीनगर में आसान और सुरक्षित सफर',
    heroSub: 'बस, शेयर ऑटो और पैदल मार्गों की तुलना करें — खुले पैसे, बड़े कंडक्टर कार्ड और रैंप जानकारी के साथ।',
    demoBadge: 'डेमो डेटा · नमूना शहर बस व ऑटो नेटवर्क',
    askLabel: 'मराठी, हिंदी या अंग्रेज़ी में लिखें या बोलें',
    askPlaceholder: 'उदा. "मुझे क्रांति चौक से बीबी का मकबरा जाना है, वापसी 7:45 PM"',
    speakBtn: 'बोलें',
    listening: 'सुन रहे हैं…',
    understandBtn: 'फ़ॉर्म भरें',
    fromLabel: 'कहाँ से',
    toLabel: 'कहाँ तक',
    returnLabel: 'वापसी समय',
    stepFreeLabel: 'केवल स्टेप-फ्री',
    noTransferLabel: 'बिना बदले (सीधा)',
    planBtn: 'सबसे अच्छे रास्ते देखें',
    swapBtn: 'बदलें',
    personas: {
      regular: { label: 'सामान्य', focus: 'समय, किराया और बैकअप तुलना' },
      student: { label: 'छात्र', focus: 'सबसे सस्ता छात्र किराया और आखिरी बस सूचना' },
      elderly: { label: 'बुजुर्ग', focus: 'बड़े अक्षर, कम पैदल चलना, कम बदलाव' },
      wheelchair: { label: 'व्हीलचेयर', focus: '100% लो-फ्लोर रैंप बस और सुलभ स्टॉप' },
    },
    examples: [
      'मुझे क्रांति चौक से बीबी का मकबरा जाना है, वापसी 7:45 PM',
      'रेलवे स्टेशन से विद्यापीठ छात्र मार्ग, वापसी रात 8:30 बजे',
      'CBS से प्रोजोन मॉल व्हीलचेयर रैंप बस',
      'Student from Railway Station to BAMU University returning 8:30 PM',
    ],
    fastestLabel: 'सबसे तेज़',
    cheapestLabel: 'सबसे सस्ता',
    recommendedLabel: 'सुझाया गया',
    backupLabel: 'बैकअप रास्ता',
    tradeoffTitle: 'बैकअप मार्ग से तुलना',
    fareCardTitle: 'खुले पैसे (नोट और सिक्के)',
    conductorTitle: 'कंडक्टर या ड्राइवर को दिखाएँ',
    whatsappBtn: 'WhatsApp पर भेजें',
    readAloudBtn: 'बोलकर सुनाएँ',
    busLensTitle: 'बस लेंस फ़ोटो जांच',
    reportsTitle: 'यात्रियों की स्टॉप रिपोर्ट',
    liveAi: 'जेमिनी सक्रिय',
    offlineFallback: 'ऑफ़लाइन बैकअप',
    mapTitle: 'स्टॉप और लैंडमार्क नक्शा',
    getReadyTitle: 'उतरने के लिए तैयार रहें',
  },
};

export function stopName(stop: { name: string; name_mr: string; name_hi: string }, lang: Language): string {
  if (lang === 'mr') return stop.name_mr;
  if (lang === 'hi') return stop.name_hi;
  return stop.name;
}
