import rawGeoJson from './maharashtraDistrictsGeo.json';

export type MapLayerId =
  | 'districts'
  | 'rivers'
  | 'dams'
  | 'mountains'
  | 'parks'
  | 'minerals';

export type DivisionId =
  | 'konkan'
  | 'pune'
  | 'nashik'
  | 'sambhajinagar'
  | 'amravati'
  | 'nagpur';

export const MAP_VIEWBOX_WIDTH = 840;
export const MAP_VIEWBOX_HEIGHT = 704;

const LON_MIN = 72.45;
const LON_MAX = 81.10;
const LAT_MIN = 15.40;
const LAT_MAX = 22.25;
const COS_MID_LAT = Math.cos((19.0 * Math.PI) / 180);
const PAD_X = 44;
const PAD_Y = 40;

const X_SPAN = (LON_MAX - LON_MIN) * COS_MID_LAT;
const Y_SPAN = LAT_MAX - LAT_MIN;
const SCALE_X = (MAP_VIEWBOX_WIDTH - PAD_X * 2) / X_SPAN;
const SCALE_Y = (MAP_VIEWBOX_HEIGHT - PAD_Y * 2) / Y_SPAN;
const PROJ_SCALE = Math.min(SCALE_X, SCALE_Y);
const DRAW_WIDTH = X_SPAN * PROJ_SCALE;
const DRAW_HEIGHT = Y_SPAN * PROJ_SCALE;
const OFFSET_X = (MAP_VIEWBOX_WIDTH - DRAW_WIDTH) / 2;
const OFFSET_Y = (MAP_VIEWBOX_HEIGHT - DRAW_HEIGHT) / 2;

export function projectLonLat(lon: number, lat: number): [number, number] {
  const x = OFFSET_X + (lon - LON_MIN) * COS_MID_LAT * PROJ_SCALE;
  const y = OFFSET_Y + (LAT_MAX - lat) * PROJ_SCALE;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

export const MAP_ATTRIBUTION = {
  sourceName: rawGeoJson.metadata.sourceName,
  sourceUrl: rawGeoJson.metadata.sourceUrl,
  surveyOfIndiaNoticeMr:
    'भारताच्या बाह्य व प्रशासकीय सीमांचे सर्व चित्रण भारतीय सर्वेक्षण विभाग (Survey of India) यांच्या अधिकृत मानकांनुसार आहे.',
  surveyOfIndiaNoticeEn:
    'All India external & administrative boundaries follow official Survey of India depictions.',
};

export interface DivisionRegion {
  id: DivisionId;
  nameMr: string;
  nameEn: string;
  hqMr: string;
  hqEn: string;
  districtsCount: number;
  mineralSharePct: number;
  districtsMr: string;
  districtsEn: string;
  highlightsMr: string[];
  highlightsEn: string[];
  fillLight: string;
  fillDark: string;
  strokeLight: string;
  strokeDark: string;
  labelLonLat: [number, number];
}

export const MH_DIVISIONS: DivisionRegion[] = [
  {
    id: 'konkan',
    nameMr: 'कोकण विभाग',
    nameEn: 'Konkan Division',
    hqMr: 'मुंबई (कोकण भवन, नवी मुंबई)',
    hqEn: 'Mumbai (Konkan Bhavan, Navi Mumbai)',
    districtsCount: 7,
    mineralSharePct: 20,
    districtsMr: 'मुंबई शहर, मुंबई उपनगर, ठाणे, पालघर, रायगड, रत्नागिरी, सिंधुदुर्ग',
    districtsEn: 'Mumbai City, Mumbai Suburban, Thane, Palghar, Raigad, Ratnagiri, Sindhudurg',
    highlightsMr: [
      'अरबी समुद्रास लागून असलेला ७२० किमी लांबीचा किनारपट्टीचा प्रदेश.',
      '१९९० (मुंबई उपनगर) व १ ऑगस्ट २०१४ (पालघर - ३६ वा जिल्हा) येथे नवीन जिल्हे निर्माण झाले.',
      'राज्यातील २०% खनिज साठे (बॉक्साईट व रेडी लोहखनिज) कोकण पट्ट्यात आहेत.',
    ],
    highlightsEn: [
      '720 km Arabian Sea coastline spanning Ulhas basin to Terekhole estuary.',
      'Includes the 31st district Mumbai Suburban (1990) and 36th district Palghar (1 Aug 2014).',
      'Holds ~20% of Maharashtra mineral reserves (Bauxite in Raigad/Ratnagiri, Redi Iron Ore).',
    ],
    fillLight: '#DBEAFE',
    fillDark: '#1E3A5F',
    strokeLight: '#1D4ED8',
    strokeDark: '#60A5FA',
    labelLonLat: [73.28, 18.45],
  },
  {
    id: 'nashik',
    nameMr: 'नाशिक विभाग',
    nameEn: 'Nashik Division',
    hqMr: 'नाशिक',
    hqEn: 'Nashik',
    districtsCount: 5,
    mineralSharePct: 2,
    districtsMr: 'नाशिक, धुळे, नंदुरबार, जळगाव, अहिल्यानगर',
    districtsEn: 'Nashik, Dhule, Nandurbar, Jalgaon, Ahilyanagar',
    highlightsMr: [
      'क्षेत्रफळाने महाराष्ट्रातील सर्वात मोठा जिल्हा अहिल्यानगर (१७,०४८ चौ.किमी) या विभागात आहे.',
      'कळसूबाई (१६४६ मी) व साल्हेर (१५६७ मी) ही सर्वोच्च शिखरे येथेच आहेत.',
      'नंदुरबार व धुळे हे जिल्हे गुजरात व मध्य प्रदेश दोन्ही राज्यांना लागतात.',
    ],
    highlightsEn: [
      'Contains Ahilyanagar (17,048 sq km), Maharashtra’s largest district by area.',
      'Home to the top two peaks: Kalsubai (1646 m) and Salher (1567 m).',
      'Nandurbar and Dhule touch both Gujarat and Madhya Pradesh.',
    ],
    fillLight: '#FEF3C7',
    fillDark: '#523A1A',
    strokeLight: '#B45309',
    strokeDark: '#FBBF24',
    labelLonLat: [74.55, 20.42],
  },
  {
    id: 'pune',
    nameMr: 'पुणे विभाग',
    nameEn: 'Pune Division',
    hqMr: 'पुणे',
    hqEn: 'Pune',
    districtsCount: 5,
    mineralSharePct: 3,
    districtsMr: 'पुणे, सातारा, सांगली, सोलापूर, कोल्हापूर',
    districtsEn: 'Pune, Satara, Sangli, Solapur, Kolhapur',
    highlightsMr: [
      'भीमा (भीमाशंकर) व कृष्णा (महाबळेश्वर) नद्यांचे उगम व प्रमुख खोरे याच विभागात आहे.',
      'साखर कारखाने, सह्याद्री व्याघ्र प्रकल्प व कोयना (शिवसागर) जलविद्युत प्रकल्प प्रमुख वैशिष्ट्ये.',
      'कोल्हापूर, सांगली, सोलापूर हे तीन जिल्हे कर्नाटक सीमेला लागतात.',
    ],
    highlightsEn: [
      'Contains source basins of Bhima (Bhimashankar) and Krishna (Mahabaleshwar).',
      'Houses Koyna Hydro Project, Chandoli NP / Sahyadri Tiger Reserve, and Kolhapur Bauxite belt.',
      'Kolhapur, Sangli, and Solapur border Karnataka to the south.',
    ],
    fillLight: '#DCFCE7',
    fillDark: '#1E4631',
    strokeLight: '#15803D',
    strokeDark: '#4ADE80',
    labelLonLat: [74.55, 17.75],
  },
  {
    id: 'sambhajinagar',
    nameMr: 'छत्रपती संभाजीनगर विभाग (मराठवाडा)',
    nameEn: 'Chh. Sambhajinagar Division (Marathwada)',
    hqMr: 'छत्रपती संभाजीनगर',
    hqEn: 'Chhatrapati Sambhajinagar',
    districtsCount: 8,
    mineralSharePct: 5,
    districtsMr: 'छत्रपती संभाजीनगर, जालना, परभणी, हिंगोली, बीड, लातूर, धाराशिव, नांदेड',
    districtsEn: 'Chh. Sambhajinagar, Jalna, Parbhani, Hingoli, Beed, Latur, Dharashiv, Nanded',
    highlightsMr: [
      'जिल्ह्यांच्या संख्येने सर्वात मोठा प्रशासकीय विभाग (८ जिल्हे).',
      'गोदावरी नदीवरील जायकवाडी (नाथसागर) हे मराठवाड्यातील सर्वात मोठे धरण पैठण येथे आहे.',
      'नांदेड जिल्हा कर्नाटक व तेलंगणा दोन्ही राज्यांच्या सीमेवर आहे.',
    ],
    highlightsEn: [
      'Largest administrative division by district count (8 districts).',
      'Jayakwadi (Nathsagar) Dam on Godavari at Paithan irrigates central Marathwada.',
      'Nanded borders both Telangana and Karnataka.',
    ],
    fillLight: '#F3E8FF',
    fillDark: '#3B235A',
    strokeLight: '#7E22CE',
    strokeDark: '#C084FC',
    labelLonLat: [76.38, 19.15],
  },
  {
    id: 'amravati',
    nameMr: 'अमरावती विभाग (पश्चिम विदर्भ)',
    nameEn: 'Amravati Division (West Vidarbha)',
    hqMr: 'अमरावती',
    hqEn: 'Amravati',
    districtsCount: 5,
    mineralSharePct: 10,
    districtsMr: 'अमरावती, अकोला, वाशिम, बुलढाणा, यवतमाळ',
    districtsEn: 'Amravati, Akola, Washim, Buldhana, Yavatmal',
    highlightsMr: [
      'सातपुडा-गाविलगड टेकड्यांत राज्यातील पहिला मेळघाट व्याघ्र प्रकल्प (१९७३–७४) व गुगामल राष्ट्रीय उद्यान आहे.',
      'बुलढाणा जिल्ह्यात उल्कापातापासून तयार झालेले जगप्रसिद्ध लोणार सरोवर (खाऱ्या पाण्याचे) आहे.',
      'यवतमाळ (वणी) पट्ट्यात दगडी कोळसा व चुनखडी साठे आढळतात.',
    ],
    highlightsEn: [
      'Houses Melghat (Maharashtra’s 1st Tiger Reserve, 1973–74) and Gugamal National Park.',
      'Lonar Crater Lake in Buldhana is the world-famous basaltic impact crater.',
      'Yavatmal (Wani belt) contributes coal & limestone (~10% mineral share).',
    ],
    fillLight: '#FCE7F3',
    fillDark: '#4D1D36',
    strokeLight: '#BE185D',
    strokeDark: '#F472B6',
    labelLonLat: [77.45, 20.55],
  },
  {
    id: 'nagpur',
    nameMr: 'नागपूर विभाग (पूर्व विदर्भ)',
    nameEn: 'Nagpur Division (East Vidarbha)',
    hqMr: 'नागपूर',
    hqEn: 'Nagpur',
    districtsCount: 6,
    mineralSharePct: 60,
    districtsMr: 'वर्धा, नागपूर, भंडारा, गोंदिया, चंद्रपूर, गडचिरोली',
    districtsEn: 'Wardha, Nagpur, Bhandara, Gondia, Chandrapur, Gadchiroli',
    highlightsMr: [
      'महाराष्ट्रातील सर्वाधिक ६०% खनिज संपत्ती (दगडी कोळसा, मँगनीज, सुरजागड लोहखनिज) या विभागात आहे.',
      'ताडोबा-अंधारी (१९५५), पेंच, नवेगाव-नागझिरा आणि बोर (सर्वात लहान व्याघ्र प्रकल्प) येथे आहेत.',
      'गोंदिया (MP+CG) व गडचिरोली (CG+TG) ही महत्त्वाची आंतरराज्यीय संगम केंद्रे आहेत.',
    ],
    highlightsEn: [
      'Accounts for ~60% of Maharashtra’s mineral reserves (Coal, Manganese, Surjagad Iron Ore).',
      'Houses Tadoba-Andhari (1955 NP), Pench, Nawegaon-Nagzira, and Bor (smallest TR in India).',
      'Gondia (MP+CG) & Gadchiroli (CG+TG) form tri-state border links.',
    ],
    fillLight: '#E0E7FF',
    fillDark: '#262C54',
    strokeLight: '#4338CA',
    strokeDark: '#818CF8',
    labelLonLat: [79.68, 20.68],
  },
];

export interface DistrictMeta {
  dtcode11: string;
  rawGeoName: string;
  id: string;
  division: DivisionId;
  nameMr: string;
  nameEn: string;
  aliases: string[];
  formedNoteMr: string;
  formedNoteEn: string;
  bordersMr: string;
  bordersEn: string;
  factMr: string;
  factEn: string;
  trapMr?: string;
  trapEn?: string;
}

export const DISTRICT_METADATA_BY_CODE: Record<string, DistrictMeta> = {
  '519': {
    dtcode11: '519',
    rawGeoName: 'Mumbai',
    id: 'mumbai-city',
    division: 'konkan',
    nameMr: 'मुंबई शहर',
    nameEn: 'Mumbai City',
    aliases: ['Mumbai', 'Bombay', 'मुंबई'],
    formedNoteMr: 'मूळ जिल्हा (१९६०) • क्षेत्रफळाने राज्यातील सर्वात लहान (१५७ चौ.किमी)',
    formedNoteEn: 'Original (1960) • Smallest district of Maharashtra by area (157 sq km)',
    bordersMr: 'केवळ मुंबई उपनगर जिल्हा व तीन बाजूंनी अरबी समुद्र',
    bordersEn: 'Touches only Mumbai Suburban & surrounded by Arabian Sea',
    factMr: 'महाराष्ट्राची राजधानी व भारताची आर्थिक राजधानी; गेटवे ऑफ इंडिया व साष्टी/माहीम बेटांचा इतिहास.',
    factEn: 'Capital of Maharashtra; smallest area & highest population density in state.',
    trapMr: 'मुंबई शहर जिल्ह्यात कोणतेही ग्रामीण तालुके किंवा जिल्हा परिषद नाही.',
    trapEn: 'Mumbai City has no Zilla Parishad or rural talukas.',
  },
  '518': {
    dtcode11: '518',
    rawGeoName: 'Mumbai Suburban',
    id: 'mumbai-suburban',
    division: 'konkan',
    nameMr: 'मुंबई उपनगर',
    nameEn: 'Mumbai Suburban',
    aliases: ['Suburban', 'उपनगर', 'Bandra', 'Borivali'],
    formedNoteMr: '३१ वा जिल्हा • १ ऑक्टोबर १९९० (बृहन्मुंबईतून विभाजन)',
    formedNoteEn: '31st District • Formed 1 Oct 1990',
    bordersMr: 'ठाणे, मुंबई शहर व पश्चिमेस अरबी समुद्र',
    bordersEn: 'Borders Thane, Mumbai City & Arabian Sea',
    factMr: 'संजय गांधी राष्ट्रीय उद्यान (बोरीवली) व कान्हेरी लेणी येथे आहेत; सर्वाधिक लोकसंख्या असलेला जिल्हा (जनगणना २०११).',
    factEn: 'Houses Sanjay Gandhi National Park & Kanheri Caves; highest district population (Census 2011).',
  },
  '517': {
    dtcode11: '517',
    rawGeoName: 'Thane',
    id: 'thane',
    division: 'konkan',
    nameMr: 'ठाणे',
    nameEn: 'Thane',
    aliases: ['ठाणे'],
    formedNoteMr: 'मूळ जिल्हा (१९६०) • १ ऑगस्ट २०१४ रोजी पालघरचे विभाजन',
    formedNoteEn: 'Original (1960) • Bifurcated on 1 Aug 2014 to form Palghar',
    bordersMr: 'पालघर, नाशिक, अहिल्यानगर, पुणे, रायगड, मुंबई उपनगर व अरबी समुद्र',
    bordersEn: 'Palghar, Nashik, Ahilyanagar, Pune, Raigad, Mumbai Suburban',
    factMr: 'भात्सा व तानसा प्रकल्प मुंबईस पाणी पुरवतात; उल्हास नदीची खाडी महत्त्वाची.',
    factEn: 'Bhatsa Dam & Ulhas basin; after 2014 split, Thane NO LONGER touches Gujarat.',
    trapMr: '२०१४ नंतर ठाणे जिल्ह्याची सीमा गुजरात राज्याला लागत नाही!',
    trapEn: 'Trap: Post-2014, Thane does NOT border Gujarat (Palghar does).',
  },
  '732': {
    dtcode11: '732',
    rawGeoName: 'Palghar',
    id: 'palghar',
    division: 'konkan',
    nameMr: 'पालघर',
    nameEn: 'Palghar',
    aliases: ['पालघर'],
    formedNoteMr: '३६ वा जिल्हा • १ ऑगस्ट २०१४ (ठाणे जिल्ह्यातून निर्मिती)',
    formedNoteEn: '36th District • Formed 1 Aug 2014 (from Thane)',
    bordersMr: 'गुजरात राज्य, दादरा-नगर हवेली व दमण-दीव (UT), नाशिक, ठाणे',
    bordersEn: 'Gujarat, Dadra & Nagar Haveli & Daman-Diu, Nashik, Thane',
    factMr: 'जव्हार-मोखाडा आदिवासी पट्टा, तारापूर अणुऊर्जा केंद्र (भारतातील पहिले) व वाढवण बंदर.',
    factEn: 'Houses Tarapur Atomic Power Station (India’s 1st) and upcoming Vadhavan deep-sea port.',
  },
  '520': {
    dtcode11: '520',
    rawGeoName: 'Raigarh',
    id: 'raigad',
    division: 'konkan',
    nameMr: 'रायगड',
    nameEn: 'Raigad',
    aliases: ['Raigarh', 'Kulaba', 'रायगड', 'कुलाबा'],
    formedNoteMr: 'मूळ जिल्हा (१९६०; पूर्वीचे नाव कुलाबा, १ जानेवारी १९८१ पासून रायगड)',
    formedNoteEn: 'Original (1960; formerly Kulaba, renamed Raigad in 1981)',
    bordersMr: 'ठाणे, पुणे, सातारा, रत्नागिरी व अरबी समुद्र',
    bordersEn: 'Thane, Pune, Satara, Ratnagiri & Arabian Sea',
    factMr: 'स्वराज्याची राजधानी किल्ले रायगड, माथेरान थंड हवेचे ठिकाण, पाताळगंगा-आंबा-कुंडलिका नद्या व बॉक्साईट साठे.',
    factEn: 'Raigad Fort (capital of Swarajya), Matheran hill station, Nhava-Sheva (JNPT) port.',
  },
  '528': {
    dtcode11: '528',
    rawGeoName: 'Ratnagiri',
    id: 'ratnagiri',
    division: 'konkan',
    nameMr: 'रत्नागिरी',
    nameEn: 'Ratnagiri',
    aliases: ['रत्नागिरी'],
    formedNoteMr: 'मूळ जिल्हा (१९६०) • १९८१ मध्ये सिंधुदुर्गचे विभाजन',
    formedNoteEn: 'Original (1960) • Sindhudurg carved out in 1981',
    bordersMr: 'रायगड, सातारा, सांगली, कोल्हापूर, सिंधुदुर्ग व अरबी समुद्र',
    bordersEn: 'Raigad, Satara, Sangli, Kolhapur, Sindhudurg',
    factMr: 'राज्यातील सर्वाधिक सागरी किनारपट्टी लांबी असलेला जिल्हा (२३७ किमी); हापूस आंबा, इल्मेनाईट व बॉक्साईट प्रसिद्ध.',
    factEn: 'Longest coastline district in Maharashtra (~237 km); famous for Alphonso mango & Ilmenite/Bauxite.',
  },
  '529': {
    dtcode11: '529',
    rawGeoName: 'Sindhudurg',
    id: 'sindhudurg',
    division: 'konkan',
    nameMr: 'सिंधुदुर्ग',
    nameEn: 'Sindhudurg',
    aliases: ['सिंधुदुर्ग', 'Oros', 'ओरोस'],
    formedNoteMr: '२७ वा जिल्हा • १ मे १९८१ (रत्नागिरीतून विभाजन)',
    formedNoteEn: '27th District • Formed 1 May 1981 (from Ratnagiri)',
    bordersMr: 'रत्नागिरी, कोल्हापूर, गोवा राज्य व कर्नाटक राज्य',
    bordersEn: 'Ratnagiri, Kolhapur, Goa & Karnataka',
    factMr: 'गोवा राज्याला लागणारा महाराष्ट्रातील एकमेव जिल्हा; आंबोली (राज्यातील सर्वाधिक पाऊस) व रेडी लोहखनिज बंदर येथे आहे.',
    factEn: 'ONLY Maharashtra district bordering Goa; home to Amboli (wettest spot) and Redi Iron Ore port.',
  },
  '516': {
    dtcode11: '516',
    rawGeoName: 'Nashik',
    id: 'nashik',
    division: 'nashik',
    nameMr: 'नाशिक',
    nameEn: 'Nashik',
    aliases: ['नाशिक', 'Trimbakeshwar'],
    formedNoteMr: 'मूळ जिल्हा (१९६०)',
    formedNoteEn: 'Original (1960)',
    bordersMr: 'गुजरात, धुळे, जळगाव, छ. संभाजीनगर, अहिल्यानगर, ठाणे, पालघर',
    bordersEn: 'Gujarat, Dhule, Jalgaon, Chh. Sambhajinagar, Ahilyanagar, Thane, Palghar',
    factMr: 'त्र्यंबकेश्वर येथे गोदावरीचा उगम; साल्हेर (१५६७ मी) व सप्तशृंगी शिखरे; थळघाट व गंगापूर मातीचे धरण.',
    factEn: 'Origin of Godavari (Trimbakeshwar); Salher peak (1567 m); Thal Ghat; Gangapur earthen dam.',
  },
  '498': {
    dtcode11: '498',
    rawGeoName: 'Dhule',
    id: 'dhule',
    division: 'nashik',
    nameMr: 'धुळे',
    nameEn: 'Dhule',
    aliases: ['धुळे'],
    formedNoteMr: 'मूळ जिल्हा (१९६०) • १९९८ मध्ये नंदुरबारचे विभाजन',
    formedNoteEn: 'Original (1960) • Bifurcated in 1998 for Nandurbar',
    bordersMr: 'गुजरात, मध्य प्रदेश, नंदुरबार, जळगाव, नाशिक',
    bordersEn: 'Gujarat, Madhya Pradesh, Nandurbar, Jalgaon, Nashik',
    factMr: 'तापी नदीवरील खान्देश प्रदेश; पांझरा व अनेर नद्या; साक्री येथे मोठा सौरऊर्जा प्रकल्प.',
    factEn: 'Touches BOTH Gujarat and Madhya Pradesh; Sakri solar park & Panzara river.',
  },
  '497': {
    dtcode11: '497',
    rawGeoName: 'Nandurbar',
    id: 'nandurbar',
    division: 'nashik',
    nameMr: 'नंदुरबार',
    nameEn: 'Nandurbar',
    aliases: ['नंदुरबार', 'Toranmal'],
    formedNoteMr: '३३ वा जिल्हा • १ जुलै १९९८ (धुळ्यातून विभाजन)',
    formedNoteEn: '33rd District • Formed 1 July 1998 (from Dhule)',
    bordersMr: 'गुजरात, मध्य प्रदेश, धुळे',
    bordersEn: 'Gujarat, Madhya Pradesh, Dhule',
    factMr: 'नर्मदा नदी महाराष्ट्राच्या वायव्य टोकास फक्त ५४ किमी नंदुरबार जिल्ह्यातून वाहते; अस्तंभा शिखर (१३२५ मी) व तोरणमाळ थंड हवेचे ठिकाण.',
    factEn: 'Narmada flows for 54 km exclusively along Nandurbar’s NW edge; Astambha Peak (1325 m) & Toranmal plateau.',
  },
  '499': {
    dtcode11: '499',
    rawGeoName: 'Jalgaon',
    id: 'jalgaon',
    division: 'nashik',
    nameMr: 'जळगाव',
    nameEn: 'Jalgaon',
    aliases: ['जळगाव'],
    formedNoteMr: 'मूळ जिल्हा (१९६०; पूर्वीचा पूर्व खान्देश)',
    formedNoteEn: 'Original (1960; formerly East Khandesh)',
    bordersMr: 'मध्य प्रदेश, बुलढाणा, जालना, छ. संभाजीनगर, नाशिक, धुळे',
    bordersEn: 'Madhya Pradesh, Buldhana, Jalna, Chh. Sambhajinagar, Nashik, Dhule',
    factMr: 'चांगदेव येथे तापी व पूर्णा नद्यांचा संगम; अजिंठा डोंगररांग; यावल अभयारण्य व केळी उत्पादनात आघाडीवर.',
    factEn: 'Tapi-Purna confluence at Changdev; Yawal sanctuary; Satpura foothill banana belt.',
  },
  '522': {
    dtcode11: '522',
    rawGeoName: 'Ahmadnagar',
    id: 'ahilyanagar',
    division: 'nashik',
    nameMr: 'अहिल्यानगर',
    nameEn: 'Ahilyanagar',
    aliases: ['Ahmednagar', 'Ahmadnagar', 'अहमदनगर', 'अहिल्यानगर'],
    formedNoteMr: 'मूळ जिल्हा (१९६०) • २०२३-२४ मध्ये अहिल्यानगर नामांतर',
    formedNoteEn: 'Original (1960) • Renamed Ahilyanagar from Ahmednagar',
    bordersMr: 'नाशिक, छ. संभाजीनगर, बीड, धाराशिव, सोलापूर, पुणे, ठाणे (सर्वाधिक ७ जिल्हे)',
    bordersEn: 'Nashik, Chh. Sambhajinagar, Beed, Dharashiv, Solapur, Pune, Thane (7 districts)',
    factMr: 'क्षेत्रफळाने सर्वात मोठा जिल्हा (१७,०४८ चौ.किमी); कळसूबाई शिखर (१६४६ मी) व भंडारदरा धरण; टोका येथे गोदावरी-प्रवरा संगम.',
    factEn: 'Largest area district in MH; Kalsubai Peak (1646 m), Bhandardara Dam, Harishchandragad.',
  },
  '521': {
    dtcode11: '521',
    rawGeoName: 'Pune',
    id: 'pune',
    division: 'pune',
    nameMr: 'पुणे',
    nameEn: 'Pune',
    aliases: ['पुणे'],
    formedNoteMr: 'मूळ जिल्हा (१९६०)',
    formedNoteEn: 'Original (1960)',
    bordersMr: 'ठाणे, अहिल्यानगर, सोलापूर, सातारा, रायगड',
    bordersEn: 'Thane, Ahilyanagar, Solapur, Satara, Raigad',
    factMr: 'भीमाशंकर येथे भीमेचा उगम; भोरघाट व माळशेज घाट; मुळशी, पानशेत, वरसगाव, खडकवासला धरणे; तोरणा शिखर (१४०४ मी).',
    factEn: 'Bhimashankar (Bhima origin), Torna Peak (1404 m), Bhor Ghat, Mulshi & Khadakwasla dams.',
  },
  '527': {
    dtcode11: '527',
    rawGeoName: 'Satara',
    id: 'satara',
    division: 'pune',
    nameMr: 'सातारा',
    nameEn: 'Satara',
    aliases: ['सातारा', 'Koyna', 'Mahabaleshwar'],
    formedNoteMr: 'मूळ जिल्हा (१९६०)',
    formedNoteEn: 'Original (1960)',
    bordersMr: 'पुणे, सोलापूर, सांगली, रत्नागिरी, रायगड',
    bordersEn: 'Pune, Solapur, Sangli, Ratnagiri, Raigad',
    factMr: 'महाबळेश्वर येथे कृष्णा व इतर ४ नद्यांचा उगम; कोयना धरण (शिवसागर) व कराड येथे कृष्णा-कोयना "प्रीतीसंगम"; कास पठार.',
    factEn: 'Mahabaleshwar (Krishna origin, 1438 m), Koyna Dam, Pritisangam at Karad, Kaas Plateau.',
  },
  '531': {
    dtcode11: '531',
    rawGeoName: 'Sangli',
    id: 'sangli',
    division: 'pune',
    nameMr: 'सांगली',
    nameEn: 'Sangli',
    aliases: ['सांगली'],
    formedNoteMr: 'मूळ जिल्हा (१९६०; पूर्वीचा दक्षिण सातारा)',
    formedNoteEn: 'Original (1960; formerly South Satara)',
    bordersMr: 'सातारा, सोलापूर, कर्नाटक राज्य, कोल्हापूर, रत्नागिरी',
    bordersEn: 'Satara, Solapur, Karnataka, Kolhapur, Ratnagiri',
    factMr: 'चांदोली राष्ट्रीय उद्यान व सह्याद्री व्याघ्र प्रकल्पाचा भाग; कृष्णा व वारणा नद्या; हळद (सांगली) बाजारपेठ.',
    factEn: 'Shares Chandoli NP / Sahyadri Tiger Reserve; Krishna & Warna rivers.',
  },
  '526': {
    dtcode11: '526',
    rawGeoName: 'Solapur',
    id: 'solapur',
    division: 'pune',
    nameMr: 'सोलापूर',
    nameEn: 'Solapur',
    aliases: ['सोलापूर', 'Pandharpur', 'Ujani'],
    formedNoteMr: 'मूळ जिल्हा (१९६०)',
    formedNoteEn: 'Original (1960)',
    bordersMr: 'अहिल्यानगर, धाराशिव, कर्नाटक, सांगली, सातारा, पुणे',
    bordersEn: 'Ahilyanagar, Dharashiv, Karnataka, Sangli, Satara, Pune',
    factMr: 'उजनी धरण (भीमा नदी - यशवंत सागर); पंढरपूर येथे भीमेस "चंद्रभागा" म्हणतात; माळढोक पक्षी अभयारण्य (नान्नज).',
    factEn: 'Ujani Dam on Bhima; Pandharpur ("Chandrabhaga"); Nannaj Great Indian Bustard Sanctuary.',
  },
  '530': {
    dtcode11: '530',
    rawGeoName: 'Kolhapur',
    id: 'kolhapur',
    division: 'pune',
    nameMr: 'कोल्हापूर',
    nameEn: 'Kolhapur',
    aliases: ['कोल्हापूर'],
    formedNoteMr: 'मूळ जिल्हा (१९६०)',
    formedNoteEn: 'Original (1960)',
    bordersMr: 'रत्नागिरी, सांगली, कर्नाटक, सिंधुदुर्ग',
    bordersEn: 'Ratnagiri, Sangli, Karnataka, Sindhudurg',
    factMr: 'राधानगरी धरण (लक्ष्मी सागर) व दाजीपूर गवा अभयारण्य; पंचगंगा नदी (नृसिंहवाडी); राज्यातील प्रमुख बॉक्साईट साठे.',
    factEn: 'Radhanagari Dam, Dajipur Bison Sanctuary, Panchganga river, major Bauxite mines.',
    trapMr: 'कोल्हापूरची सीमा फक्त कर्नाटकला लागते — गोव्याला लागत नाही!',
    trapEn: 'Trap: Kolhapur borders Karnataka ONLY, never Goa.',
  },
  '515': {
    dtcode11: '515',
    rawGeoName: 'Aurangabad',
    id: 'chhatrapati-sambhajinagar',
    division: 'sambhajinagar',
    nameMr: 'छत्रपती संभाजीनगर',
    nameEn: 'Chhatrapati Sambhajinagar',
    aliases: ['Aurangabad', 'औरंगाबाद', 'संभाजीनगर'],
    formedNoteMr: 'मूळ जिल्हा (१९६०) • छत्रपती संभाजीनगर नामांतर',
    formedNoteEn: 'Original (1960) • Renamed Chhatrapati Sambhajinagar',
    bordersMr: 'जळगाव, जालना, बीड, अहिल्यानगर, नाशिक',
    bordersEn: 'Jalgaon, Jalna, Beed, Ahilyanagar, Nashik',
    factMr: 'पैठण येथे गोदावरीवरील भव्य जायकवाडी धरण (नाथसागर); अजिंठा व वेरूळ जागतिक वारसा लेणी व वेरुळ घृष्णेश्वर.',
    factEn: 'Jayakwadi Dam (Paithan); UNESCO World Heritage Ajanta & Ellora caves; Gautala sanctuary.',
  },
  '514': {
    dtcode11: '514',
    rawGeoName: 'Jalna',
    id: 'jalna',
    division: 'sambhajinagar',
    nameMr: 'जालना',
    nameEn: 'Jalna',
    aliases: ['जालना'],
    formedNoteMr: '२८ वा जिल्हा • १ मे १९८१ (छ. संभाजीनगरमधून विभाजन)',
    formedNoteEn: '28th District • Formed 1 May 1981 (from Aurangabad)',
    bordersMr: 'जळगाव, बुलढाणा, परभणी, बीड, छ. संभाजीनगर',
    bordersEn: 'Jalgaon, Buldhana, Parbhani, Beed, Chh. Sambhajinagar',
    factMr: 'कुंडलिका, पूर्णा व दुधना नद्या; बियाणे (Seeds) व पोलाद उद्योगाचे केंद्र.',
    factEn: 'Purna-Dudhana river valley; major seed & steel processing hub.',
  },
  '513': {
    dtcode11: '513',
    rawGeoName: 'Parbhani',
    id: 'parbhani',
    division: 'sambhajinagar',
    nameMr: 'परभणी',
    nameEn: 'Parbhani',
    aliases: ['परभणी'],
    formedNoteMr: 'मूळ जिल्हा (१९६०) • १९९९ मध्ये हिंगोलीचे विभाजन',
    formedNoteEn: 'Original (1960) • Hingoli carved out in 1999',
    bordersMr: 'हिंगोली, नांदेड, लातूर, बीड, जालना',
    bordersEn: 'Hingoli, Nanded, Latur, Beed, Jalna',
    factMr: 'वसंतराव नाईक मराठवाडा कृषी विद्यापीठ (VNMKV); पूर्णा-गोदावरी दोआब व काळी कसदार रेगूर मृदा.',
    factEn: 'Vasantrao Naik Marathwada Agricultural University; rich black cotton (Regur) soil belt.',
  },
  '512': {
    dtcode11: '512',
    rawGeoName: 'Hingoli',
    id: 'hingoli',
    division: 'sambhajinagar',
    nameMr: 'हिंगोली',
    nameEn: 'Hingoli',
    aliases: ['हिंगोली', 'Aundha'],
    formedNoteMr: '३४ वा जिल्हा • १ मे १९९९ (परभणीतून विभाजन)',
    formedNoteEn: '34th District • Formed 1 May 1999 (from Parbhani)',
    bordersMr: 'वाशिम, यवतमाळ, नांदेड, परभणी, बुलढाणा',
    bordersEn: 'Washim, Yavatmal, Nanded, Parbhani, Buldhana',
    factMr: 'पैनगंगा व कयाधू नद्या; औंढा नागनाथ (ज्योतिर्लिंग); येलदरी-सिद्धेश्वर धरण परिसर.',
    factEn: 'Kayadhu & Penganga rivers; Aundha Nagnath Jyotirlinga.',
  },
  '523': {
    dtcode11: '523',
    rawGeoName: 'Bid',
    id: 'beed',
    division: 'sambhajinagar',
    nameMr: 'बीड',
    nameEn: 'Beed',
    aliases: ['Bid', 'बीड'],
    formedNoteMr: 'मूळ जिल्हा (१९६०)',
    formedNoteEn: 'Original (1960)',
    bordersMr: 'छ. संभाजीनगर, जालना, परभणी, लातूर, धाराशिव, अहिल्यानगर',
    bordersEn: 'Chh. Sambhajinagar, Jalna, Parbhani, Latur, Dharashiv, Ahilyanagar',
    factMr: 'सिंदफणा नदी व माजलगाव धरण; बालाघाट डोंगररांग; परळी वैजनाथ औष्णिक विद्युत केंद्र व ज्योतिर्लिंग.',
    factEn: 'Sindphana river, Majalgaon Dam, Balaghat plateau, Parli Vaijnath thermal station.',
  },
  '524': {
    dtcode11: '524',
    rawGeoName: 'Latur',
    id: 'latur',
    division: 'sambhajinagar',
    nameMr: 'लातूर',
    nameEn: 'Latur',
    aliases: ['लातूर'],
    formedNoteMr: '२९ वा जिल्हा • १६ ऑगस्ट १९८२ (धाराशिव/उस्मानाबादमधून विभाजन)',
    formedNoteEn: '29th District • Formed 16 Aug 1982 (from Osmanabad)',
    bordersMr: 'बीड, परभणी, नांदेड, कर्नाटक राज्य, धाराशिव',
    bordersEn: 'Beed, Parbhani, Nanded, Karnataka, Dharashiv',
    factMr: 'मांजरा नदी व तेरणा नदी; १९९३ किल्लारी भूकंप ऐतिहासिक नोंद; डाळी व शैक्षणिक केंद्र.',
    factEn: 'Manjara & Terna rivers; borders Karnataka.',
  },
  '525': {
    dtcode11: '525',
    rawGeoName: 'Osmanabad',
    id: 'dharashiv',
    division: 'sambhajinagar',
    nameMr: 'धाराशिव',
    nameEn: 'Dharashiv',
    aliases: ['Osmanabad', 'उस्मानाबाद', 'धाराशिव'],
    formedNoteMr: 'मूळ जिल्हा (१९६०) • धाराशिव नामांतर',
    formedNoteEn: 'Original (1960) • Officially renamed Dharashiv',
    bordersMr: 'अहिल्यानगर, बीड, लातूर, कर्नाटक राज्य, सोलापूर',
    bordersEn: 'Ahilyanagar, Beed, Latur, Karnataka, Solapur',
    factMr: 'तुळजाभवानी तीर्थक्षेत्र (बालाघाट रांग) व नळदुर्ग किल्ला; मांजरा व सीना नद्यांचे खोरे.',
    factEn: 'Balaghat range, Tuljapur, Naldurg Fort; borders Karnataka.',
  },
  '511': {
    dtcode11: '511',
    rawGeoName: 'Nanded',
    id: 'nanded',
    division: 'sambhajinagar',
    nameMr: 'नांदेड',
    nameEn: 'Nanded',
    aliases: ['नांदेड'],
    formedNoteMr: 'मूळ जिल्हा (१९६०)',
    formedNoteEn: 'Original (1960)',
    bordersMr: 'हिंगोली, यवतमाळ, तेलंगणा राज्य, कर्नाटक राज्य, लातूर, परभणी',
    bordersEn: 'Hingoli, Yavatmal, Telangana, Karnataka, Latur, Parbhani',
    factMr: 'तेलंगणा व कर्नाटक दोन्ही राज्यांना लागणारा जिल्हा; गोदावरी, मांजरा व पैनगंगा नद्या; तख्त सचखंड श्री हजूर साहिब.',
    factEn: 'Borders BOTH Telangana and Karnataka; Godavari, Manjara & Penganga; Sahastrakund waterfalls.',
  },
  '500': {
    dtcode11: '500',
    rawGeoName: 'Buldana',
    id: 'buldhana',
    division: 'amravati',
    nameMr: 'बुलढाणा',
    nameEn: 'Buldhana',
    aliases: ['Buldana', 'बुलढाणा', 'Lonar'],
    formedNoteMr: 'मूळ जिल्हा (१९६०)',
    formedNoteEn: 'Original (1960)',
    bordersMr: 'मध्य प्रदेश, अकोला, वाशिम, हिंगोली, जालना, जळगाव',
    bordersEn: 'Madhya Pradesh, Akola, Washim, Hingoli, Jalna, Jalgaon',
    factMr: 'लोणार सरोवर (उल्कापात निर्मित रामसर स्थळ); सिंदखेड राजा (माँ जिजाऊ जन्मस्थान); पैनगंगा नदी उगम.',
    factEn: 'Lonar Crater Lake (Ramsar site); Sindkhed Raja; Penganga river origin.',
  },
  '501': {
    dtcode11: '501',
    rawGeoName: 'Akola',
    id: 'akola',
    division: 'amravati',
    nameMr: 'अकोला',
    nameEn: 'Akola',
    aliases: ['अकोला'],
    formedNoteMr: 'मूळ जिल्हा (१९६०) • १९९८ मध्ये वाशिमचे विभाजन',
    formedNoteEn: 'Original (1960) • Bifurcated in 1998 for Washim',
    bordersMr: 'अमरावती, वाशिम, बुलढाणा',
    bordersEn: 'Amravati, Washim, Buldhana',
    factMr: 'डॉ. पंजाबराव देशमुख कृषी विद्यापीठ (PDKV); पूर्णा व मोरणा नद्या; कापूस उत्पादनासाठी प्रसिद्ध.',
    factEn: 'Dr. Panjabrao Deshmukh Krishi Vidyapeeth; Purna river basin; cotton hub.',
    trapMr: 'अकोला जिल्ह्याची सीमा मध्य प्रदेशाला लागत नाही (तो फक्त अमरावती, वाशिम व बुलढाणा यांना लागतो).',
    trapEn: 'Trap: Akola does NOT border Madhya Pradesh (entirely enclosed by MH districts).',
  },
  '502': {
    dtcode11: '502',
    rawGeoName: 'Washim',
    id: 'washim',
    division: 'amravati',
    nameMr: 'वाशिम',
    nameEn: 'Washim',
    aliases: ['वाशिम'],
    formedNoteMr: '३२ वा जिल्हा • १ जुलै १९९८ (अकोल्यातून विभाजन)',
    formedNoteEn: '32nd District • Formed 1 July 1998 (from Akola)',
    bordersMr: 'अकोला, अमरावती, यवतमाळ, हिंगोली, बुलढाणा',
    bordersEn: 'Akola, Amravati, Yavatmal, Hingoli, Buldhana',
    factMr: 'काटेपूर्णा व अडाण नद्या; करंजा-सोहळ काळवीट अभयारण्य.',
    factEn: 'Karanja-Sohol Blackbuck Sanctuary; Katepurna-Penganga divide.',
  },
  '503': {
    dtcode11: '503',
    rawGeoName: 'Amravati',
    id: 'amravati',
    division: 'amravati',
    nameMr: 'अमरावती',
    nameEn: 'Amravati',
    aliases: ['अमरावती', 'Melghat', 'Chikhaldara'],
    formedNoteMr: 'मूळ जिल्हा (१९६०)',
    formedNoteEn: 'Original (1960)',
    bordersMr: 'मध्य प्रदेश, नागपूर, वर्धा, यवतमाळ, वाशिम, अकोला, बुलढाणा',
    bordersEn: 'Madhya Pradesh, Nagpur, Wardha, Yavatmal, Washim, Akola, Buldhana',
    factMr: 'मेळघाट (१९७३–७४ राज्यातील पहिला व्याघ्र प्रकल्प), गुगामल राष्ट्रीय उद्यान, चिखलदरा (वैराट ११७७ मी), तापी व वर्धा नद्या.',
    factEn: 'Melghat (1st TR of MH, 1973–74), Gugamal NP, Chikhaldara & Vairat peak (1177 m).',
  },
  '510': {
    dtcode11: '510',
    rawGeoName: 'Yavatmal',
    id: 'yavatmal',
    division: 'amravati',
    nameMr: 'यवतमाळ',
    nameEn: 'Yavatmal',
    aliases: ['यवतमाळ', 'Wani'],
    formedNoteMr: 'मूळ जिल्हा (१९६०)',
    formedNoteEn: 'Original (1960)',
    bordersMr: 'अमरावती, वर्धा, चंद्रपूर, तेलंगणा, नांदेड, हिंगोली, वाशिम',
    bordersEn: 'Amravati, Wardha, Chandrapur, Telangana, Nanded, Hingoli, Washim',
    factMr: 'वणी पट्ट्यात दगडी कोळसा व चुनखडी साठे; टिपेश्वर अभयारण्य; वर्धा व पैनगंगा नदी संगम क्षेत्र.',
    factEn: 'Wani Coal & Limestone belt; Tipeshwar Wildlife Sanctuary; touches Telangana.',
  },
  '504': {
    dtcode11: '504',
    rawGeoName: 'Wardha',
    id: 'wardha',
    division: 'nagpur',
    nameMr: 'वर्धा',
    nameEn: 'Wardha',
    aliases: ['वर्धा', 'Sevagram'],
    formedNoteMr: 'मूळ जिल्हा (१९६०)',
    formedNoteEn: 'Original (1960)',
    bordersMr: 'अमरावती, नागपूर, चंद्रपूर, यवतमाळ (मध्य प्रदेशला लागत नाही!)',
    bordersEn: 'Amravati, Nagpur, Chandrapur, Yavatmal (does NOT touch MP)',
    factMr: 'बोर व्याघ्र प्रकल्प (क्षेत्रफळाने भारतातील सर्वात लहान); सेवाग्राम व पवनार आश्रम.',
    factEn: 'Bor Tiger Reserve (India’s smallest TR); Mahatma Gandhi Sevagram Ashram.',
  },
  '505': {
    dtcode11: '505',
    rawGeoName: 'Nagpur',
    id: 'nagpur',
    division: 'nagpur',
    nameMr: 'नागपूर',
    nameEn: 'Nagpur',
    aliases: ['नागपूर', 'Ramtek'],
    formedNoteMr: 'मूळ जिल्हा (१९६०) • महाराष्ट्राची उपराजधानी',
    formedNoteEn: 'Original (1960) • Second Capital of Maharashtra',
    bordersMr: 'मध्य प्रदेश, भंडारा, चंद्रपूर, वर्धा, अमरावती',
    bordersEn: 'Madhya Pradesh, Bhandara, Chandrapur, Wardha, Amravati',
    factMr: 'पेंच (पं. नेहरू) राष्ट्रीय उद्यान व तोतलाडोह धरण; सावनेर-रामटेक मँगनीज व कामठी-उमरेड कोळसा खाणी.',
    factEn: 'Pench NP & Totladoh Dam; Ramtek Manganese & Umred-Kamptee Coalfields.',
  },
  '506': {
    dtcode11: '506',
    rawGeoName: 'Bhandara',
    id: 'bhandara',
    division: 'nagpur',
    nameMr: 'भंडारा',
    nameEn: 'Bhandara',
    aliases: ['भंडारा', 'Tumsar', 'Gosikhurd'],
    formedNoteMr: 'मूळ जिल्हा (१९६०) • १९९९ मध्ये गोंदियाचे विभाजन',
    formedNoteEn: 'Original (1960) • Gondia carved out in 1999',
    bordersMr: 'मध्य प्रदेश, गोंदिया, गडचिरोली, चंद्रपूर, नागपूर',
    bordersEn: 'Madhya Pradesh, Gondia, Gadchiroli, Chandrapur, Nagpur',
    factMr: '"तलावांचा जिल्हा"; वैनगंगा नदीवर गोसीखुर्द (इंदिरा सागर) धरण; तुमसर येथे मँगनीज.',
    factEn: 'District of Lakes; Gosikhurd Dam on Wainganga; Tumsar Manganese mines.',
  },
  '507': {
    dtcode11: '507',
    rawGeoName: 'Gondiya',
    id: 'gondia',
    division: 'nagpur',
    nameMr: 'गोंदिया',
    nameEn: 'Gondia',
    aliases: ['Gondiya', 'गोंदिया', 'Nawegaon'],
    formedNoteMr: '३५ वा जिल्हा • १ मे १९९९ (भंडाऱ्यातून विभाजन)',
    formedNoteEn: '35th District • Formed 1 May 1999 (from Bhandara)',
    bordersMr: 'मध्य प्रदेश, छत्तीसगड, गडचिरोली, भंडारा',
    bordersEn: 'Madhya Pradesh, Chhattisgarh, Gadchiroli, Bhandara',
    factMr: 'मध्य प्रदेश व छत्तीसगड दोन्ही राज्यांना लागतो; नवेगाव राष्ट्रीय उद्यान व नागझिरा अभयारण्य; तांदूळ उत्पादनामुळे "Rice Bowl".',
    factEn: 'Borders BOTH MP & Chhattisgarh; Nawegaon-Nagzira Tiger Reserve; "Rice Bowl of MH".',
  },
  '509': {
    dtcode11: '509',
    rawGeoName: 'Chandrapur',
    id: 'chandrapur',
    division: 'nagpur',
    nameMr: 'चंद्रपूर',
    nameEn: 'Chandrapur',
    aliases: ['चंद्रपूर', 'Tadoba'],
    formedNoteMr: 'मूळ जिल्हा (१९६०; पूर्वीचा चांदा) • १९८२ मध्ये गडचिरोलीचे विभाजन',
    formedNoteEn: 'Original (1960; formerly Chanda) • Gadchiroli carved out in 1982',
    bordersMr: 'नागपूर, भंडारा, गडचिरोली, तेलंगणा, यवतमाळ, वर्धा',
    bordersEn: 'Nagpur, Bhandara, Gadchiroli, Telangana, Yavatmal, Wardha',
    factMr: 'ताडोबा राष्ट्रीय उद्यान (१९५५ - राज्यातील सर्वात जुने) व व्याघ्र प्रकल्प; बल्लारपूर-वरोरा-घुग्गुस दगडी कोळसा व चंद्रपूर महाऔष्णिक केंद्र.',
    factEn: 'Tadoba NP (1955, oldest in MH); Ballarpur-Warora Coal belt & Super Thermal Power Station.',
  },
  '508': {
    dtcode11: '508',
    rawGeoName: 'Gadchiroli',
    id: 'gadchiroli',
    division: 'nagpur',
    nameMr: 'गडचिरोली',
    nameEn: 'Gadchiroli',
    aliases: ['गडचिरोली', 'Surjagad', 'Sironcha'],
    formedNoteMr: '३० वा जिल्हा • २६ ऑगस्ट १९८२ (चंद्रपुरातून विभाजन)',
    formedNoteEn: '30th District • Formed 26 Aug 1982 (from Chandrapur)',
    bordersMr: 'गोंदिया, छत्तीसगड, तेलंगणा, चंद्रपूर, भंडारा',
    bordersEn: 'Gondia, Chhattisgarh, Telangana, Chandrapur, Bhandara',
    factMr: 'सुरजागड येथे उच्च प्रतीचे लोहखनिज; सर्वाधिक वनाच्छादित जिल्हा (~७०%+); चपराळा (वर्धा+वैनगंगा=प्राणहिता) व सिरोंचा येथे प्राणहिता-गोदावरी संगम.',
    factEn: 'Surjagad high-grade Iron Ore; highest forest cover (~70%+); Chaprala & Sironcha confluences.',
  },
};

export interface ProjectedDistrictFeature {
  dtcode11: string;
  id: string;
  division: DivisionId;
  nameMr: string;
  nameEn: string;
  aliases: string[];
  path: string;
  centroidX: number;
  centroidY: number;
  meta: DistrictMeta;
}

function coordsToSvgRing(ring: number[][]): string {
  if (!ring.length) return '';
  return (
    ring
      .map(([lon, lat], idx) => {
        const [x, y] = projectLonLat(lon, lat);
        return `${idx === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ') + ' Z'
  );
}

function computePolygonCentroid(polygons: number[][][][]): [number, number] {
  let maxPts = 0;
  let largestRing: number[][] = [];
  for (const poly of polygons) {
    if (poly[0] && poly[0].length > maxPts) {
      maxPts = poly[0].length;
      largestRing = poly[0];
    }
  }
  if (!largestRing.length) return [420, 352];
  let areaSum = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < largestRing.length - 1; i++) {
    const [x0, y0] = projectLonLat(largestRing[i][0], largestRing[i][1]);
    const [x1, y1] = projectLonLat(largestRing[i + 1][0], largestRing[i + 1][1]);
    const cross = x0 * y1 - x1 * y0;
    areaSum += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }
  if (Math.abs(areaSum) < 1e-3) {
    const [lon, lat] = largestRing[0];
    return projectLonLat(lon, lat);
  }
  return [
    Number((cx / (3 * areaSum)).toFixed(1)),
    Number((cy / (3 * areaSum)).toFixed(1)),
  ];
}

export const PROJECTED_DISTRICTS: ProjectedDistrictFeature[] = (
  rawGeoJson.features as Array<{
    properties: { dtcode11: string; dtname: string };
    geometry:
      | { type: 'Polygon'; coordinates: number[][][] }
      | { type: 'MultiPolygon'; coordinates: number[][][][] };
  }>
).map((f) => {
  const code = f.properties.dtcode11;
  const meta = DISTRICT_METADATA_BY_CODE[code] || {
    dtcode11: code,
    rawGeoName: f.properties.dtname,
    id: f.properties.dtname.toLowerCase().replace(/\s+/g, '-'),
    division: 'pune' as DivisionId,
    nameMr: f.properties.dtname,
    nameEn: f.properties.dtname,
    aliases: [f.properties.dtname],
    formedNoteMr: '',
    formedNoteEn: '',
    bordersMr: '',
    bordersEn: '',
    factMr: '',
    factEn: '',
  };

  const polys =
    f.geometry.type === 'Polygon'
      ? [f.geometry.coordinates]
      : f.geometry.coordinates;
  const path = polys
    .map((poly) => coordsToSvgRing(poly[0] || []))
    .filter(Boolean)
    .join(' ');
  const [centroidX, centroidY] = computePolygonCentroid(polys);

  return {
    dtcode11: code,
    id: meta.id,
    division: meta.division,
    nameMr: meta.nameMr,
    nameEn: meta.nameEn,
    aliases: meta.aliases,
    path,
    centroidX,
    centroidY,
    meta,
  };
});

export interface MapLayerTabItem {
  id: MapLayerId;
  titleMr: string;
  titleEn: string;
  shortMr: string;
  shortEn: string;
  mnemonicMr: string;
  mnemonicEn: string;
}

export const MAP_LAYER_TABS: MapLayerTabItem[] = [
  {
    id: 'districts',
    titleMr: 'जिल्हे व ६ विभाग',
    titleEn: '36 Districts & Divisions',
    shortMr: 'जिल्हे व सीमा',
    shortEn: 'Districts',
    mnemonicMr:
      'जिल्हा निर्मिती ट्रिक: "सि-जा-ला-ग, मु-वा-नं, हि-गो-पा" (१९८१→२०१४) • ३,०७,७१३ चौ.किमी • ६ प्रशासकीय विभाग',
    mnemonicEn:
      'New Districts (1981–2014): "Si-Ja-La-Ga, Mu-Va-Na, Hi-Go-Pa" • 36 Districts across 6 Administrative Divisions',
  },
  {
    id: 'rivers',
    titleMr: 'नदीप्रणाली',
    titleEn: 'River Systems',
    shortMr: 'नद्या',
    shortEn: 'Rivers',
    mnemonicMr:
      'लांबी क्रम: गोदावरी (६६८ किमी) > भीमा (४५१) / वैनगंगा (४९५) > वर्धा (४५५) > कृष्णा (२८२) > तापी (२०८) > नर्मदा (५४)',
    mnemonicEn:
      'MH Lengths: Godavari (668 km) > Bhima (451 km) / Wainganga (495) > Wardha (455) > Krishna (282) > Tapi (208) > Narmada (54)',
  },
  {
    id: 'dams',
    titleMr: 'प्रमुख धरणे व प्रकल्प',
    titleEn: 'Major Dams & Reservoirs',
    shortMr: 'धरणे',
    shortEn: 'Dams',
    mnemonicMr:
      'जायकवाडी (नाथसागर - गोदावरी) • कोयना (शिवसागर - कोयना) • उजनी (यशवंत सागर - भीमा) • गोसीखुर्द (वैनगंगा)',
    mnemonicEn:
      'Jayakwadi (Nathsagar - Godavari) • Koyna (Shivsagar - Koyna) • Ujani (Yashwant Sagar - Bhima) • Gosikhurd (Wainganga)',
  },
  {
    id: 'mountains',
    titleMr: 'पर्वतरांगा, शिखरे व घाट',
    titleEn: 'Mountains, Peaks & Ghats',
    shortMr: 'पर्वत व घाट',
    shortEn: 'Mountains',
    mnemonicMr:
      'शिखरे: "क-सा-म-ह-स-तो" (कळसूबाई १६४६मी > साल्हेर > महाबळेश्वर > हरिश्चंद्रगड) • रांगा N→S: सातपुडा→सातमाळा→बालाघाट→महादेव',
    mnemonicEn:
      'Peaks: Kalsubai (1646m) > Salher > Mahabaleshwar > Harishchandragad > Saptashrungi > Torna • N→S Hills divide basins',
  },
  {
    id: 'parks',
    titleMr: 'राष्ट्रीय उद्याने व व्याघ्र प्रकल्प',
    titleEn: 'National Parks & Tiger Reserves',
    shortMr: 'अभयारण्ये',
    shortEn: 'Nat. Parks',
    mnemonicMr:
      '६ राष्ट्रीय उद्याने व ६ व्याघ्र प्रकल्प: मेळघाट (१९७३-७४ पहिला) • ताडोबा (१९५५ जुने NP) • बोर (सर्वात लहान TR)',
    mnemonicEn:
      '6 National Parks & 6 Tiger Reserves: Melghat (1st TR 1973–74), Tadoba (Oldest NP 1955), Bor (Smallest TR in India)',
  },
  {
    id: 'minerals',
    titleMr: 'खनिज संपत्ती',
    titleEn: 'Minerals Belt',
    shortMr: 'खनिजे',
    shortEn: 'Minerals',
    mnemonicMr:
      'खनिज साठा वाटप: नागपूर (६०%) > कोकण (२०%) > अमरावती (१०%) > संभाजीनगर (५%) > पुणे (३%) > नाशिक (२%)',
    mnemonicEn:
      'Mineral Reserve Share: Nagpur (60%) > Konkan (20%) > Amravati (10%) > Sambhajinagar (5%) > Pune (3%) > Nashik (2%)',
  },
];

export interface ProjectedPolylineLayerItem {
  id: string;
  layer: MapLayerId;
  nameMr: string;
  nameEn: string;
  stroke: string;
  width: number;
  dashed?: boolean;
  pointsAttr: string;
}

function buildPolylinePoints(lonLats: Array<[number, number]>): string {
  return lonLats
    .map(([lon, lat]) => {
      const [x, y] = projectLonLat(lon, lat);
      return `${x},${y}`;
    })
    .join(' ');
}

export const MAP_POLYLINES: ProjectedPolylineLayerItem[] = [
  // Rivers (WGS84 course approximations following true geography)
  {
    id: 'line-sahyadri-divide',
    layer: 'rivers',
    nameMr: 'सह्याद्री जलविभाजक',
    nameEn: 'Sahyadri Water Divide',
    stroke: '#EA5455',
    width: 3,
    dashed: true,
    pointsAttr: buildPolylinePoints([
      [73.55, 20.42],
      [73.55, 19.85],
      [73.68, 19.05],
      [73.45, 18.45],
      [73.66, 17.92],
      [73.76, 17.22],
      [74.02, 16.05],
    ]),
  },
  {
    id: 'line-narmada',
    layer: 'rivers',
    nameMr: 'नर्मदा (५४ किमी)',
    nameEn: 'Narmada (54 km)',
    stroke: '#0EA5E9',
    width: 3.5,
    pointsAttr: buildPolylinePoints([
      [74.56, 21.96],
      [74.18, 21.94],
      [73.88, 21.74],
    ]),
  },
  {
    id: 'line-tapi',
    layer: 'rivers',
    nameMr: 'तापी-पूर्णा',
    nameEn: 'Tapi-Purna',
    stroke: '#D97706',
    width: 3.5,
    pointsAttr: buildPolylinePoints([
      [77.08, 21.42],
      [76.22, 21.15],
      [75.60, 21.18],
      [74.82, 21.35],
      [74.16, 21.42],
    ]),
  },
  {
    id: 'line-godavari',
    layer: 'rivers',
    nameMr: 'गोदावरी (६६८ किमी)',
    nameEn: 'Godavari (668 km)',
    stroke: '#2563EB',
    width: 4,
    pointsAttr: buildPolylinePoints([
      [73.53, 19.93],
      [74.38, 19.72],
      [75.04, 19.56],
      [75.40, 19.47],
      [76.48, 19.12],
      [77.31, 19.15],
      [77.88, 18.88],
      [79.96, 18.78],
    ]),
  },
  {
    id: 'line-bhima',
    layer: 'rivers',
    nameMr: 'भीमा (४५१ किमी)',
    nameEn: 'Bhima (451 km)',
    stroke: '#0284C7',
    width: 3.2,
    pointsAttr: buildPolylinePoints([
      [73.54, 19.07],
      [74.08, 18.74],
      [74.66, 18.42],
      [75.12, 18.07],
      [75.34, 17.68],
      [76.02, 17.24],
    ]),
  },
  {
    id: 'line-krishna',
    layer: 'rivers',
    nameMr: 'कृष्णा (२८२ किमी)',
    nameEn: 'Krishna (282 km)',
    stroke: '#059669',
    width: 3.5,
    pointsAttr: buildPolylinePoints([
      [73.66, 17.92],
      [74.02, 17.68],
      [74.18, 17.29],
      [74.56, 16.86],
      [74.64, 16.64],
    ]),
  },
  {
    id: 'line-wardha',
    layer: 'rivers',
    nameMr: 'वर्धा (४५५ किमी)',
    nameEn: 'Wardha (455 km)',
    stroke: '#7C3AED',
    width: 3,
    pointsAttr: buildPolylinePoints([
      [78.28, 21.38],
      [78.24, 20.68],
      [78.92, 20.02],
      [79.82, 19.62],
    ]),
  },
  {
    id: 'line-wainganga',
    layer: 'rivers',
    nameMr: 'वैनगंगा → प्राणहिता',
    nameEn: 'Wainganga → Pranhita',
    stroke: '#7C3AED',
    width: 3.5,
    pointsAttr: buildPolylinePoints([
      [79.96, 21.48],
      [79.64, 20.92],
      [79.82, 20.12],
      [79.82, 19.62],
      [79.96, 18.78],
    ]),
  },
  // Mountain ranges
  {
    id: 'range-satpura',
    layer: 'mountains',
    nameMr: 'सातपुडा व गाविलगड रांग',
    nameEn: 'Satpura & Gawilgarh Range',
    stroke: '#9A3412',
    width: 4.5,
    pointsAttr: buildPolylinePoints([
      [73.95, 21.74],
      [74.56, 21.76],
      [75.88, 21.35],
      [77.22, 21.44],
      [77.95, 21.48],
    ]),
  },
  {
    id: 'range-satmala-ajanta',
    layer: 'mountains',
    nameMr: 'सातमाळा-अजिंठा डोंगररांग',
    nameEn: 'Satmala-Ajanta Range',
    stroke: '#B45309',
    width: 4.2,
    pointsAttr: buildPolylinePoints([
      [73.85, 20.46],
      [74.82, 20.44],
      [75.72, 20.52],
      [76.62, 20.16],
      [77.65, 19.86],
    ]),
  },
  {
    id: 'range-harishchandra',
    layer: 'mountains',
    nameMr: 'हरिश्चंद्र-बालाघाट रांग',
    nameEn: 'Harishchandra-Balaghat Range',
    stroke: '#C2410C',
    width: 4.2,
    pointsAttr: buildPolylinePoints([
      [73.78, 19.40],
      [74.75, 19.08],
      [75.65, 18.88],
      [76.48, 18.42],
    ]),
  },
  {
    id: 'range-mahadeo',
    layer: 'mountains',
    nameMr: 'शंभू-महादेव डोंगररांग',
    nameEn: 'Shambhu-Mahadeo Range',
    stroke: '#DC2626',
    width: 4.2,
    pointsAttr: buildPolylinePoints([
      [73.75, 17.85],
      [74.42, 17.56],
      [74.88, 17.28],
    ]),
  },
];

export interface MapHotspotItem {
  id: string;
  layer: MapLayerId;
  lon: number;
  lat: number;
  x: number;
  y: number;
  badgeMr: string;
  badgeEn: string;
  titleMr: string;
  titleEn: string;
  subtitleMr: string;
  subtitleEn: string;
  detailsMr: string[];
  detailsEn: string[];
  trapMr?: string;
  trapEn?: string;
  accent: 'navy' | 'crimson' | 'green' | 'amber';
}

function makeHotspot(
  item: Omit<MapHotspotItem, 'x' | 'y'>
): MapHotspotItem {
  const [x, y] = projectLonLat(item.lon, item.lat);
  return { ...item, x, y };
}

export const MAP_HOTSPOTS: MapHotspotItem[] = [
  // ================= DISTRICTS / BORDERS HIGHLIGHTS =================
  makeHotspot({
    id: 'border-mp',
    layer: 'districts',
    lon: 77.30,
    lat: 21.56,
    badgeMr: 'MP • ८ जिल्हे',
    badgeEn: 'MP • 8 Dists',
    titleMr: 'मध्य प्रदेश सीमा (उत्तर — सर्वाधिक ८ जिल्हे)',
    titleEn: 'Madhya Pradesh Border (North — Max 8 Districts)',
    subtitleMr: 'नंदुरबार ते गोंदिया दरम्यान सर्वात लांब आंतरराज्यीय सीमा',
    subtitleEn: 'Longest interstate border from Nandurbar to Gondia',
    detailsMr: [
      '८ लगतचे जिल्हे (पश्चिम→पूर्व): नंदुरबार, धुळे, जळगाव, बुलढाणा, अमरावती, नागपूर, भंडारा, गोंदिया.',
      'नंदुरबार व धुळे हे दोन जिल्हे गुजरात आणि मध्य प्रदेश या दोन्ही राज्यांना लागून आहेत.',
    ],
    detailsEn: [
      '8 touching districts (W→E): Nandurbar, Dhule, Jalgaon, Buldhana, Amravati, Nagpur, Bhandara, Gondia.',
      'Nandurbar and Dhule both touch BOTH Gujarat and Madhya Pradesh.',
    ],
    trapMr: 'अकोला व वर्धा जिल्ह्यांची सीमा मध्य प्रदेशाला लागत नाही.',
    trapEn: 'Trap: Akola and Wardha do NOT border Madhya Pradesh.',
    accent: 'crimson',
  }),
  makeHotspot({
    id: 'border-gj',
    layer: 'districts',
    lon: 73.12,
    lat: 20.42,
    badgeMr: 'GJ • ४ जिल्हे',
    badgeEn: 'GJ • 4 Dists',
    titleMr: 'गुजरात (वायव्य दिशा) व दादरा-नगर हवेली',
    titleEn: 'Gujarat (NW) & Dadra-Nagar Haveli',
    subtitleMr: 'पालघर, नाशिक, धुळे, नंदुरबार',
    subtitleEn: 'Palghar, Nashik, Dhule, Nandurbar',
    detailsMr: [
      '१ ऑगस्ट २०१४ नंतर पालघरमुळे गुजरातला लागणारे ४ जिल्हे: पालघर, नाशिक, धुळे, नंदुरबार.',
      'दादरा-नगर हवेली व दमण-दीव (UT) ला फक्त पालघर लागतो.',
    ],
    detailsEn: [
      '4 districts border Gujarat: Palghar, Nashik, Dhule, Nandurbar (Thane pre-2014).',
      'Dadra & Nagar Haveli and Daman-Diu borders Palghar.',
    ],
    accent: 'navy',
  }),
  makeHotspot({
    id: 'border-tg-cg',
    layer: 'districts',
    lon: 80.18,
    lat: 19.62,
    badgeMr: 'CG (२) • TG (४)',
    badgeEn: 'CG (2) • TG (4)',
    titleMr: 'छत्तीसगड (२) व तेलंगणा (४) पूर्व-आग्नेय सीमा',
    titleEn: 'Chhattisgarh (2) & Telangana (4) Borders',
    subtitleMr: 'गोंदिया-गडचिरोली (CG) | नांदेड-यवतमाळ-चंद्रपूर-गडचिरोली (TG)',
    subtitleEn: 'Gondia/Gadchiroli (CG) | Nanded, Yavatmal, Chandrapur, Gadchiroli (TG)',
    detailsMr: [
      'छत्तीसगड: फक्त गोंदिया (MP+CG) व गडचिरोली (CG+TG).',
      'तेलंगणा: नांदेड (KA+TG), यवतमाळ, चंद्रपूर, गडचिरोली.',
    ],
    detailsEn: [
      'Chhattisgarh: Gondia and Gadchiroli.',
      'Telangana: Nanded, Yavatmal, Chandrapur, Gadchiroli.',
    ],
    accent: 'amber',
  }),
  makeHotspot({
    id: 'border-ka-ga',
    layer: 'districts',
    lon: 74.18,
    lat: 15.82,
    badgeMr: 'GOA (१) • KA (७)',
    badgeEn: 'Goa (1) • KA (7)',
    titleMr: 'गोवा (१: सिंधुदुर्ग) व कर्नाटक (७ जिल्हे)',
    titleEn: 'Goa (1: Sindhudurg) & Karnataka (7 Districts)',
    subtitleMr: 'कर्नाटक दुसरी सर्वात लांब सीमा • गोवा तेरेखोल नदी सीमा',
    subtitleEn: 'Karnataka 2nd longest border • Goa via Terekhole river',
    detailsMr: [
      'कर्नाटक (७ जिल्हे पश्चिम→पूर्व): सिंधुदुर्ग, कोल्हापूर, सांगली, सोलापूर, धाराशिव, लातूर, नांदेड.',
      'गोवा: केवळ सिंधुदुर्ग (कोल्हापूरची सीमा गोव्याला लागत नाही!).',
    ],
    detailsEn: [
      'Karnataka (W→E): Sindhudurg, Kolhapur, Sangli, Solapur, Dharashiv, Latur, Nanded.',
      'Goa touches ONLY Sindhudurg (NOT Kolhapur).',
    ],
    trapMr: 'MPSC मध्ये "कोल्हापूर गोव्याला लागतो" हा सर्वाधिक फसवा पर्याय असतो.',
    trapEn: 'Trap: Kolhapur never touches Goa.',
    accent: 'green',
  }),

  // ================= LAYER 2: RIVERS =================
  makeHotspot({
    id: 'river-godavari',
    layer: 'rivers',
    lon: 73.53,
    lat: 19.93,
    badgeMr: 'गोदावरी • त्र्यंबकेश्वर',
    badgeEn: 'Godavari • Trimbak',
    titleMr: 'गोदावरी नदीप्रणाली ("दक्षिण गंगा" / ६६८ किमी)',
    titleEn: 'Godavari River System ("Dakshin Ganga" — 668 km)',
    subtitleMr: 'उगम: त्र्यंबकेश्वर (ब्रह्मगिरी, नाशिक) • राज्याचे ~४९% खोरे',
    subtitleEn: 'Origin: Trimbakeshwar (Nashik) • ~49% of Maharashtra plateau',
    detailsMr: [
      'महाराष्ट्रातील लांबी ६६८ किमी (एकूण १४६५ किमी); राज्यातील सर्वात मोठी पूर्ववाहिनी नदी.',
      'प्रमुख उपनद्या: दारणा, प्रवरा-मुळा (टोका), सिंदफणा, पूर्णा, मांजरा, प्राणहिता (सिरोंचा येथे गोदावरीत).',
    ],
    detailsEn: [
      'Length in MH: 668 km (total 1465 km), covering ~49% of Maharashtra.',
      'Tributaries: Darna, Pravara-Mula, Sindphana, Purna, Manjara, Pranhita (Sironcha).',
    ],
    accent: 'navy',
  }),
  makeHotspot({
    id: 'river-bhima',
    layer: 'rivers',
    lon: 73.54,
    lat: 19.07,
    badgeMr: 'भीमा • ४५१ किमी',
    badgeEn: 'Bhima • 451 km',
    titleMr: 'भीमा नदी (पंढरपूर येथे "चंद्रभागा")',
    titleEn: 'Bhima River ("Chandrabhaga" at Pandharpur)',
    subtitleMr: 'उगम: भीमाशंकर (पुणे) • कृष्णेची सर्वात मोठी उपनदी',
    subtitleEn: 'Origin: Bhimashankar (Pune) • Largest tributary of Krishna',
    detailsMr: [
      'महाराष्ट्रातील लांबी ४५१ किमी; मुळा-मुठा, इंद्रायणी, घोड, नीरा (संगम नृसिंहपूर), सीना व मान उपनद्या.',
      'कृष्णा + भीमा संगम महाराष्ट्राबाहेर रायचूर (कर्नाटक) जवळ होतो.',
    ],
    detailsEn: [
      'Length in MH: 451 km; tributaries Mula-Mutha, Indrayani, Ghod, Nira, Sina, Man.',
      'Meets Krishna in Karnataka (near Raichur), not inside Maharashtra.',
    ],
    trapMr: 'भीमा नदी महाराष्ट्रात कृष्णेला मिळत नाही!',
    trapEn: 'Trap: Bhima meets Krishna outside MH (Karnataka).',
    accent: 'navy',
  }),
  makeHotspot({
    id: 'river-krishna',
    layer: 'rivers',
    lon: 73.66,
    lat: 17.92,
    badgeMr: 'कृष्णा • महाबळेश्वर',
    badgeEn: 'Krishna • 282 km',
    titleMr: 'कृष्णा नदीप्रणाली (उगम: महाबळेश्वर, सातारा)',
    titleEn: 'Krishna River Basin (Origin: Mahabaleshwar)',
    subtitleMr: 'महाराष्ट्रातील लांबी २८२ किमी • कोयना, वारणा, पंचगंगा उपनद्या',
    subtitleEn: 'MH length 282 km • Koyna, Warna, Panchganga tributaries',
    detailsMr: [
      'कराड (सातारा) येथे कृष्णा व कोयना यांचा प्रसिद्ध "प्रीतीसंगम" होतो.',
      'कोल्हापूर जिल्ह्यात नृसिंहवाडी येथे कृष्णा-पंचगंगा संगम.',
    ],
    detailsEn: [
      'Famous "Pritisangam" (Krishna + Koyna confluence) is at Karad (Satara).',
      'Meets Panchganga at Narsobachi Wadi (Kurundwad, Kolhapur).',
    ],
    accent: 'green',
  }),
  makeHotspot({
    id: 'river-tapi',
    layer: 'rivers',
    lon: 76.02,
    lat: 21.12,
    badgeMr: 'तापी-पूर्णा • २०८ किमी',
    badgeEn: 'Tapi-Purna • 208 km',
    titleMr: 'तापी-पूर्णा खचदरी प्रणाली (पश्चिमवाहिनी)',
    titleEn: 'Tapi-Purna Rift Valley System (West-Flowing)',
    subtitleMr: 'सातपुडा व सातमाळा-अजिंठा रांगांमधून पश्चिमवाहिनी • चांगदेव संगम',
    subtitleEn: 'Rift valley flow • Confluence at Changdev (Jalgaon)',
    detailsMr: [
      'तापी (उगम: मुलताई, बैतुल MP) महाराष्ट्रात अमरावती (मेळघाट), जळगाव, धुळे, नंदुरबारमधून वाहते.',
      'उपनद्या: पूर्णा (सर्वात मोठी), गिरणा, पांझरा, बोरी, वाघूर, अनेर.',
    ],
    detailsEn: [
      'Flows westward between Satpura & Satmala-Ajanta; tributaries Purna, Girna, Panzara, Vaghur, Aner.',
    ],
    accent: 'amber',
  }),
  makeHotspot({
    id: 'river-wardha-wainganga',
    layer: 'rivers',
    lon: 79.82,
    lat: 19.62,
    badgeMr: 'प्राणहिता (चपराळा)',
    badgeEn: 'Pranhita (Chaprala)',
    titleMr: 'वर्धा + वैनगंगा = प्राणहिता (दक्षिणवाहिनी)',
    titleEn: 'Wardha + Wainganga = Pranhita System',
    subtitleMr: 'संगम: चपराळा (गडचिरोली) → सिरोंचा येथे गोदावरीस मिळते',
    subtitleEn: 'Meet at Chaprala (Gadchiroli) → Join Godavari at Sironcha',
    detailsMr: [
      'वैनगंगा (४९५ किमी) ही विदर्भातील सर्वात लांब दक्षिणवाहिनी नदी; कन्हान व पेंच तिच्या उपनद्या.',
      'पैनगंगा नदी वर्धा नदीला मिळते.',
    ],
    detailsEn: [
      'Wainganga (495 km) + Wardha (455 km) unite at Chaprala to form Pranhita.',
    ],
    accent: 'navy',
  }),
  makeHotspot({
    id: 'river-konkan',
    layer: 'rivers',
    lon: 73.12,
    lat: 19.38,
    badgeMr: 'कोकण • वैतरणा ते तेरेखोल',
    badgeEn: 'Konkan • Estuaries',
    titleMr: 'कोकण पश्चिमवाहिनी नद्या (खाड्या / Estuaries)',
    titleEn: 'Konkan West-Flowing Rivers (Estuaries)',
    subtitleMr: 'दमणगंगा → वैतरणा → उल्हास → सावित्री → वाशिष्ठी → तेरेखोल',
    subtitleEn: 'Damanganga → Vaitarna → Ulhas → Savitri → Vashishti → Terekhole',
    detailsMr: [
      'तीव्र उतारामुळे कोकणातील नद्या त्रिभुज प्रदेश न बनवता मुखाशी खाड्या (Estuaries) तयार करतात.',
      'वैतरणा (पालघर-नाशिक) कोकणातील सर्वाधिक लांब नद्यांपैकी एक (~१५४–१६८ किमी).',
    ],
    detailsEn: [
      'Steep Western Ghats gradient forms Estuaries instead of Deltas along the 720 km Konkan coast.',
    ],
    accent: 'crimson',
  }),

  // ================= LAYER 3: DAMS =================
  makeHotspot({
    id: 'dam-koyna',
    layer: 'dams',
    lon: 73.75,
    lat: 17.40,
    badgeMr: 'कोयना (शिवसागर)',
    badgeEn: 'Koyna (Shivsagar)',
    titleMr: 'कोयना धरण व शिवसागर जलाशय (सातारा)',
    titleEn: 'Koyna Dam — Shivsagar Reservoir (Satara)',
    subtitleMr: 'नदी: कोयना • "महाराष्ट्राची भाग्यरेषा" (~१९६० MW जलविद्युत)',
    subtitleEn: 'River: Koyna • Major Hydroelectric Project (~1960 MW)',
    detailsMr: [
      'सातारा जिल्ह्यातील हेळवाक/पाटण जवळ रबल-काँक्रीट धरण; जलाशयाचे नाव "शिवसागर".',
      'पश्चिमकडे कोकण (पोफळी) येथील भूमिगत वीज केंद्राकडे पाणी वळवले जाते.',
    ],
    detailsEn: [
      'Located in Satara on Koyna river; reservoir is Shivsagar; powers Pophali underground hydro complex.',
    ],
    accent: 'crimson',
  }),
  makeHotspot({
    id: 'dam-jayakwadi',
    layer: 'dams',
    lon: 75.37,
    lat: 19.49,
    badgeMr: 'जायकवाडी (नाथसागर)',
    badgeEn: 'Jayakwadi (Nathsagar)',
    titleMr: 'जायकवाडी धरण — नाथसागर जलाशय (पैठण)',
    titleEn: 'Jayakwadi Dam — Nathsagar Reservoir (Paithan)',
    subtitleMr: 'नदी: गोदावरी • छत्रपती संभाजीनगर जिल्हा • जायकवाडी पक्षी अभयारण्य',
    subtitleEn: 'River: Godavari • Chh. Sambhajinagar District',
    detailsMr: [
      'गोदावरी नदीवरील मराठवाड्यातील सर्वात मोठे बहुउद्देशीय मातीचे धरण; लांबी ~१० किमी.',
      'नाथसागर जलाशय जायकवाडी पक्षी अभयारण्यामुळे (Flamingos) प्रसिद्ध आहे.',
    ],
    detailsEn: [
      'Largest irrigation project in Marathwada across Godavari at Paithan.',
    ],
    accent: 'navy',
  }),
  makeHotspot({
    id: 'dam-ujani',
    layer: 'dams',
    lon: 75.12,
    lat: 18.07,
    badgeMr: 'उजनी (यशवंत सागर)',
    badgeEn: 'Ujani (Yashwant Sagar)',
    titleMr: 'उजनी धरण — यशवंत सागर (माढा, सोलापूर)',
    titleEn: 'Ujani Dam — Yashwant Sagar (Solapur)',
    subtitleMr: 'नदी: भीमा • सोलापूर व अहिल्यानगर जलसंपदा कणा',
    subtitleEn: 'River: Bhima • Lifeline reservoir for Solapur',
    detailsMr: [
      'भीमा नदीवर बांधलेले प्रमुख धरण; जलाशयाचे नाव यशवंत सागर.',
      'पुणे, अहिल्यानगर व सोलापूर सीमेलगत माढा तालुक्यात स्थित; पक्षी निरीक्षणासाठी प्रसिद्ध (भिगवण).',
    ],
    detailsEn: [
      'Constructed across Bhima river in Madha taluka, Solapur; backwaters attract flamingos at Bhigwan.',
    ],
    accent: 'amber',
  }),
  makeHotspot({
    id: 'dam-bhandardara',
    layer: 'dams',
    lon: 73.76,
    lat: 19.55,
    badgeMr: 'भंडारदरा (प्रवरा)',
    badgeEn: 'Bhandardara (Pravara)',
    titleMr: 'भंडारदरा / विल्सन धरण — आर्थर तलाव (अहिल्यानगर)',
    titleEn: 'Bhandardara / Wilson Dam — Arthur Lake',
    subtitleMr: 'नदी: प्रवरा • अकोले तालुका (अहिल्यानगर) • १९२६',
    subtitleEn: 'River: Pravara • Akole (Ahilyanagar) • Built 1926',
    detailsMr: [
      'प्रवरा नदीवर बांधलेले भारतातील प्राचीन उंच दगडी धरणांपैकी एक; जवळच रंधा धबधबा व कळसूबाई शिखर आहे.',
    ],
    detailsEn: [
      'Historic 1926 masonry dam on Pravara river near Kalsubai & Randha Falls.',
    ],
    accent: 'green',
  }),
  makeHotspot({
    id: 'dam-radhanagari',
    layer: 'dams',
    lon: 73.96,
    lat: 16.41,
    badgeMr: 'राधानगरी (लक्ष्मी सागर)',
    badgeEn: 'Radhanagari (Laxmi Sagar)',
    titleMr: 'राधानगरी धरण — लक्ष्मी सागर (कोल्हापूर)',
    titleEn: 'Radhanagari Dam — Laxmi Sagar (Kolhapur)',
    subtitleMr: 'नदी: भोगावती • राजर्षी छत्रपती शाहू महाराज (१९०९ पायाभरणी)',
    subtitleEn: 'River: Bhogawati • Vision of Rajarshi Shahu Maharaj',
    detailsMr: [
      'भोगावती (पंचगंगा प्रणाली) नदीवर कोल्हापूर जिल्ह्यात स्थित स्वयंचलित दरवाज्यांचे ऐतिहासिक धरण.',
    ],
    detailsEn: [
      'Historic dam with automatic gates across Bhogawati river; next to Dajipur sanctuary.',
    ],
    accent: 'green',
  }),
  makeHotspot({
    id: 'dam-bhatsa',
    layer: 'dams',
    lon: 73.42,
    lat: 19.51,
    badgeMr: 'भात्सा (ठाणे)',
    badgeEn: 'Bhatsa (Thane)',
    titleMr: 'भात्सा धरण (शहापूर, ठाणे)',
    titleEn: 'Bhatsa Dam (Shahapur, Thane)',
    subtitleMr: 'नदी: भात्सा (उल्हास उपनदी) • मुंबई महानगर पाणीपुरवठा',
    subtitleEn: 'River: Bhatsa • Major Mumbai drinking water source',
    detailsMr: [
      'बृहन्मुंबई व ठाणे परिसरास पिण्याचे पाणी व जलविद्युत पुरवणारे कोकणातील प्रमुख धरण.',
    ],
    detailsEn: [
      'Major Konkan reservoir supplying potable water to Greater Mumbai and Thane.',
    ],
    accent: 'navy',
  }),
  makeHotspot({
    id: 'dam-totladoh',
    layer: 'dams',
    lon: 79.23,
    lat: 21.66,
    badgeMr: 'तोतलाडोह (पेंच)',
    badgeEn: 'Totladoh (Pench)',
    titleMr: 'तोतलाडोह धरण (पेंच नदी, नागपूर)',
    titleEn: 'Totladoh Dam (Pench River, Nagpur)',
    subtitleMr: 'महाराष्ट्र व मध्य प्रदेश संयुक्त जलविद्युत प्रकल्प',
    subtitleEn: 'Joint MH–MP Hydroelectric Project in Pench Reserve',
    detailsMr: [
      'नागपूरच्या रामटेक तालुक्यात पेंच राष्ट्रीय उद्यान परिसरात स्थित; कामठी-खैरी धरण खालच्या टप्प्यात आहे.',
    ],
    detailsEn: [
      'Located inside Pench NP area (Ramtek, Nagpur); provides hydro & water supply to Nagpur.',
    ],
    accent: 'navy',
  }),
  makeHotspot({
    id: 'dam-gosikhurd',
    layer: 'dams',
    lon: 79.62,
    lat: 20.87,
    badgeMr: 'गोसीखुर्द (वैनगंगा)',
    badgeEn: 'Gosikhurd (Wainganga)',
    titleMr: 'गोसीखुर्द / इंदिरा सागर धरण (पवनी, भंडारा)',
    titleEn: 'Gosikhurd / Indira Sagar Dam (Bhandara)',
    subtitleMr: 'नदी: वैनगंगा • पूर्व विदर्भ राष्ट्रीय सिंचन प्रकल्प',
    subtitleEn: 'River: Wainganga • National Irrigation Project of Vidarbha',
    detailsMr: [
      'भंडारा, नागपूर व चंद्रपूर जिल्ह्यांतील सिंचनासाठी वैनगंगा नदीवर उभारलेला विदर्भातील सर्वात मोठा प्रकल्प.',
    ],
    detailsEn: [
      'Major irrigation project across Wainganga at Pauni (Bhandara).',
    ],
    accent: 'amber',
  }),

  // ================= LAYER 4: MOUNTAINS, PEAKS & GHATS =================
  makeHotspot({
    id: 'peak-kalsubai',
    layer: 'mountains',
    lon: 73.71,
    lat: 19.60,
    badgeMr: 'कळसूबाई • १६४६ मी',
    badgeEn: 'Kalsubai • 1646 m',
    titleMr: 'कळसूबाई (१६४६ मी) व प्रमुख शिखरे ("क-सा-म-ह-स-तो")',
    titleEn: 'Kalsubai (1646 m) — Highest Peak of Maharashtra',
    subtitleMr: 'अहिल्यानगर-नाशिक सीमा • सह्याद्री सर्वोच्च शिखर',
    subtitleEn: 'Ahilyanagar–Nashik border • "Ka-Sa-Ma-Ha-Sa-To" order',
    detailsMr: [
      'उतरता क्रम: कळसूबाई (१६४६ मी - अहिल्यानगर) > साल्हेर (१५६७ मी - नाशिक) > महाबळेश्वर (१४३८ मी - सातारा) > हरिश्चंद्रगड (१४२४ मी) > सप्तशृंगी (१४१६ मी) > तोरणा (१४०४ मी - पुणे).',
    ],
    detailsEn: [
      'Order: Kalsubai (1646m) > Salher (1567m) > Mahabaleshwar (1438m) > Harishchandragad (1424m) > Saptashrungi (1416m) > Torna (1404m).',
    ],
    accent: 'crimson',
  }),
  makeHotspot({
    id: 'peak-salher',
    layer: 'mountains',
    lon: 73.94,
    lat: 20.72,
    badgeMr: 'साल्हेर • १५६७ मी',
    badgeEn: 'Salher • 1567 m',
    titleMr: 'साल्हेर (१५६७ मी — क्रमांक २ शिखर व सर्वोच्च किल्ला)',
    titleEn: 'Salher (1567 m — 2nd Highest Peak & Highest Fort)',
    subtitleMr: 'बागलाण/सटाणा, नाशिक जिल्हा • १६७२ साल्हेरची लढाई',
    subtitleEn: 'Nashik District • Site of 1672 Battle of Salher',
    detailsMr: [
      'महाराष्ट्रातील दुसऱ्या क्रमांकाचे सर्वोच्च शिखर व सर्वात उंचावरील ऐतिहासिक किल्ला; जवळच मुल्हेर व अस्तंभा (१३२५ मी - नंदुरबार) आहेत.',
    ],
    detailsEn: [
      '2nd highest peak & highest fort in Maharashtra, located in northern Nashik (Baglan).',
    ],
    accent: 'amber',
  }),
  makeHotspot({
    id: 'ghat-thal-bhor',
    layer: 'mountains',
    lon: 73.48,
    lat: 19.65,
    badgeMr: 'थळ • माळशेज • भोर',
    badgeEn: 'Thal • Malshej • Bhor',
    titleMr: 'उत्तर-मध्य सह्याद्रीतील प्रमुख घाट (N → S)',
    titleEn: 'North & Central Sahyadri Ghats',
    subtitleMr: 'थळघाट (कसारा) → माळशेज → भोरघाट (खंडाळा)',
    subtitleEn: 'Thal (Kasara) → Malshej → Bhor (Khandala)',
    detailsMr: [
      'थळघाट / कसारा: मुंबई – नाशिक | माळशेज घाट: कल्याण/ठाणे – जुन्नर/अहिल्यानगर | भोरघाट / खंडाळा: मुंबई – पुणे (NH-48).',
    ],
    detailsEn: [
      'Thal (Mumbai–Nashik) | Malshej (Thane–Ahilyanagar) | Bhor (Mumbai–Pune).',
    ],
    accent: 'navy',
  }),
  makeHotspot({
    id: 'ghat-south',
    layer: 'mountains',
    lon: 73.82,
    lat: 16.58,
    badgeMr: 'कुंभार्ली→आंबा→फोंडा→आंबोली',
    badgeEn: 'South Ghats N→S',
    titleMr: 'दक्षिण सह्याद्री घाटक्रम ("कुंभा हा आंबा फोडतो आंबोलीत")',
    titleEn: 'South Sahyadri Ghats Order (N → S)',
    subtitleMr: 'कुंभार्ली → आंबा → फोंडा → आंबोली (सर्वाधिक पाऊस)',
    subtitleEn: 'Kumbharli → Amba → Fonda → Amboli',
    detailsMr: [
      'कुंभार्ली: कराड–चिपळूण | आंबा: कोल्हापूर–रत्नागिरी | फोंडा: कोल्हापूर–पणजी (गोवा) | आंबोली: सावंतवाडी–बेळगाव (~७५० सेमी पाऊस).',
    ],
    detailsEn: [
      'Kumbharli (Karad–Chiplun) → Amba (Kolhapur–Ratnagiri) → Fonda (Kolhapur–Panaji) → Amboli (Sawantwadi–Belagavi).',
    ],
    accent: 'green',
  }),

  // ================= LAYER 5: NATIONAL PARKS & TIGER RESERVES =================
  makeHotspot({
    id: 'np-tadoba',
    layer: 'parks',
    lon: 79.33,
    lat: 20.22,
    badgeMr: 'ताडोबा (१९५५ NP)',
    badgeEn: 'Tadoba (1955 NP)',
    titleMr: 'ताडोबा-अंधारी राष्ट्रीय उद्यान व व्याघ्र प्रकल्प (चंद्रपूर)',
    titleEn: 'Tadoba-Andhari National Park & Tiger Reserve',
    subtitleMr: '१९५५ (राज्यातील पहिले व सर्वात जुने राष्ट्रीय उद्यान) • ~६२५ चौ.किमी',
    subtitleEn: 'Oldest National Park of MH (1955) • Chandrapur District',
    detailsMr: [
      'ताडोबा राष्ट्रीय उद्यान (१९५५) व अंधारी अभयारण्य (१९८६) मिळून व्याघ्र प्रकल्प बनला.',
      'साग व बांबूची जंगले तसेच ताडोबा तलाव व ईरई नदी खोरे याचे प्रमुख वैशिष्ट्य.',
    ],
    detailsEn: [
      'Maharashtra’s oldest National Park (1955); joined with Andhari sanctuary to form Tiger Reserve.',
    ],
    accent: 'crimson',
  }),
  makeHotspot({
    id: 'np-melghat',
    layer: 'parks',
    lon: 77.18,
    lat: 21.40,
    badgeMr: 'मेळघाट (१९७३–७४ TR)',
    badgeEn: 'Melghat (1st TR)',
    titleMr: 'मेळघाट व्याघ्र प्रकल्प व गुगामल राष्ट्रीय उद्यान (अमरावती)',
    titleEn: 'Melghat Tiger Reserve & Gugamal National Park',
    subtitleMr: '१९७३–७४: महाराष्ट्रातील पहिला व्याघ्र प्रकल्प • सातपुडा-गाविलगड',
    subtitleEn: '1st Tiger Reserve of Maharashtra (1973–74) • Amravati',
    detailsMr: [
      'भारतातील पहिल्या ९ व्याघ्र प्रकल्पांपैकी एक; तापी व सिपना नद्यांच्या खोऱ्यात वसलेला.',
      'जवळच चिखलदरा थंड हवेचे ठिकाण व वैराट शिखर आहे.',
    ],
    detailsEn: [
      'Among India’s first 9 Project Tiger reserves (1973–74) in Gawilgarh hills (Satpura).',
    ],
    accent: 'green',
  }),
  makeHotspot({
    id: 'np-pench',
    layer: 'parks',
    lon: 79.22,
    lat: 21.58,
    badgeMr: 'पेंच (१९७५ NP)',
    badgeEn: 'Pench (1975 NP)',
    titleMr: 'पेंच (पं. नेहरू) राष्ट्रीय उद्यान व व्याघ्र प्रकल्प (नागपूर)',
    titleEn: 'Pench (Jawaharlal Nehru) NP & Tiger Reserve',
    subtitleMr: 'स्थापना: १९७५ • नागपूर (महाराष्ट्र–मध्य प्रदेश सीमा)',
    subtitleEn: 'Est. 1975 • Nagpur District along MH–MP border',
    detailsMr: [
      'पेंच नदी या उद्यानातून वाहते; तोतलाडोह धरण या परिसरात आहे.',
    ],
    detailsEn: [
      'Bisected by Pench river across Nagpur (MH) & Seoni/Chhindwara (MP).',
    ],
    accent: 'navy',
  }),
  makeHotspot({
    id: 'np-nawegaon',
    layer: 'parks',
    lon: 80.12,
    lat: 20.92,
    badgeMr: 'नवेगाव-नागझिरा (TR)',
    badgeEn: 'Nawegaon-Nagzira',
    titleMr: 'नवेगाव राष्ट्रीय उद्यान (१९७५) व नागझिरा व्याघ्र प्रकल्प',
    titleEn: 'Nawegaon NP (1975) & Nagzira Tiger Reserve',
    subtitleMr: 'गोंदिया व भंडारा जिल्हे • पूर्व विदर्भ पक्षी व वन्यजीव कॉरिडॉर',
    subtitleEn: 'Gondia & Bhandara Districts',
    detailsMr: [
      'नवेगाव राष्ट्रीय उद्यान (गोंदिया) व नागझिरा अभयारण्य मिळून व्याघ्र प्रकल्प; माधवराव पाटील यांचे ऐतिहासिक संवर्धन कार्य.',
    ],
    detailsEn: [
      'Spans Gondia & Bhandara; vital wildlife corridor linking Kanha and Tadoba.',
    ],
    accent: 'amber',
  }),
  makeHotspot({
    id: 'np-sgnp',
    layer: 'parks',
    lon: 72.91,
    lat: 19.22,
    badgeMr: 'संजय गांधी (१९८३ NP)',
    badgeEn: 'Sanjay Gandhi NP',
    titleMr: 'संजय गांधी राष्ट्रीय उद्यान (बोरीवली — मुंबई उपनगर/ठाणे)',
    titleEn: 'Sanjay Gandhi National Park (Borivali)',
    subtitleMr: '१९८३ • महानगरातील राष्ट्रीय उद्यान • कान्हेरी लेणी & तुळशी-विहार तलाव',
    subtitleEn: 'Est. 1983 • Kanheri Caves, Tulsi & Vihar lakes inside Mumbai',
    detailsMr: [
      'क्षेत्रफळाने महाराष्ट्रातील सर्वात लहान राष्ट्रीय उद्यान (~८७–१०३ चौ.किमी); कान्हेरी बौद्ध लेणी येथे आहेत.',
    ],
    detailsEn: [
      'Smallest National Park in MH inside Mumbai metro; houses ancient Kanheri Caves.',
    ],
    accent: 'navy',
  }),
  makeHotspot({
    id: 'np-chandoli',
    layer: 'parks',
    lon: 73.85,
    lat: 17.14,
    badgeMr: 'चांदोली / सह्याद्री TR',
    badgeEn: 'Chandoli / Sahyadri',
    titleMr: 'चांदोली राष्ट्रीय उद्यान (२००४) व सह्याद्री व्याघ्र प्रकल्प',
    titleEn: 'Chandoli NP (2004) & Sahyadri Tiger Reserve',
    subtitleMr: 'सांगली, सातारा, कोल्हापूर, रत्नागिरी ४ जिल्ह्यांत विस्तार',
    subtitleEn: 'Spans Sangli, Satara, Kolhapur & Ratnagiri',
    detailsMr: [
      'चांदोली राष्ट्रीय उद्यान (२००४) + कोयना अभयारण्य मिळून सह्याद्री व्याघ्र प्रकल्प (२०१०); वारणा नदीचा उगम.',
    ],
    detailsEn: [
      'Chandoli NP + Koyna Sanctuary form Sahyadri Tiger Reserve (est. 2010).',
    ],
    accent: 'green',
  }),
  makeHotspot({
    id: 'np-bor',
    layer: 'parks',
    lon: 78.68,
    lat: 20.95,
    badgeMr: 'बोर (सर्वात लहान TR)',
    badgeEn: 'Bor (Smallest TR)',
    titleMr: 'बोर व्याघ्र प्रकल्प (२०१४ — वर्धा/नागपूर)',
    titleEn: 'Bor Tiger Reserve (Smallest TR in India)',
    subtitleMr: 'क्षेत्रफळाने भारतातील सर्वात लहान व्याघ्र प्रकल्प (~१३८ चौ.किमी गाभा)',
    subtitleEn: 'Smallest Tiger Reserve in India by core area (~138 sq km)',
    detailsMr: [
      'बोर धरणाजवळ वर्धा जिल्ह्यातील हिंगणी/सेलू भागात स्थित; एमपीएससीमध्ये "भारतातील सर्वात लहान व्याघ्र प्रकल्प" असा थेट प्रश्न विचारला जातो.',
    ],
    detailsEn: [
      'Located near Hingni in Wardha district; frequently asked as India’s smallest Tiger Reserve.',
    ],
    accent: 'crimson',
  }),

  // ================= LAYER 6: MINERALS =================
  makeHotspot({
    id: 'min-coal',
    layer: 'minerals',
    lon: 79.35,
    lat: 19.86,
    badgeMr: 'दगडी कोळसा (चंद्रपूर-यवतमाळ)',
    badgeEn: 'Coal (Chandrapur-Wani)',
    titleMr: 'दगडी कोळसा खाणी (नागपूर ६०% • अमरावती १०%)',
    titleEn: 'Vidarbha Gondwana Coalfields',
    subtitleMr: 'बल्लारपूर, वरोरा, घुग्गुस, माजरी (चंद्रपूर) • कामठी-उमरेड (नागपूर) • वणी (यवतमाळ)',
    subtitleEn: 'Ballarpur-Warora (Chandrapur), Kamptee-Umred (Nagpur), Wani (Yavatmal)',
    detailsMr: [
      'महाराष्ट्रातील ९९% कोळसा साठे विदर्भातील वर्धा-वैनगंगा व पैनगंगा खोऱ्यात (गोंडवाना खडक) आढळतात.',
    ],
    detailsEn: [
      'Gondwana rock series in Wardha–Wainganga basins supply coal for Chandrapur & Koradi thermal plants.',
    ],
    accent: 'crimson',
  }),
  makeHotspot({
    id: 'min-manganese',
    layer: 'minerals',
    lon: 79.74,
    lat: 21.38,
    badgeMr: 'मँगनीज (भंडारा-नागपूर)',
    badgeEn: 'Manganese (40% India)',
    titleMr: 'मँगनीज पट्टा — भारतातील ~४०% साठा महाराष्ट्रात',
    titleEn: 'Manganese Belt (Bhandara & Nagpur)',
    subtitleMr: 'भंडारा (तुमसर, डोंगरी बुद्रुक, चिखला) • नागपूर (सावनेर, रामटेक) • सिंधुदुर्ग',
    subtitleEn: 'Tumsar/Dongri Buzurg (Bhandara) & Saoner/Ramtek (Nagpur)',
    detailsMr: [
      'तुमसर (भंडारा) व रामटेक-सावनेर (नागपूर) मँगनीज साठे धातू व पोलाद उद्योगासाठी प्रसिद्ध.',
    ],
    detailsEn: [
      'MOIL mines at Dongri Buzurg (Bhandara) and Mansar/Kandri (Nagpur).',
    ],
    accent: 'amber',
  }),
  makeHotspot({
    id: 'min-iron',
    layer: 'minerals',
    lon: 80.28,
    lat: 19.64,
    badgeMr: 'लोहखनिज (सुरजागड)',
    badgeEn: 'Iron Ore (Surjagad)',
    titleMr: 'सुरजागड (गडचिरोली), चंद्रपूर व रेडी (सिंधुदुर्ग) लोहखनिज',
    titleEn: 'Surjagad (Gadchiroli) & Redi Iron Ore',
    subtitleMr: 'सुरजागड-गडचिरोली (उच्च प्रतीचे हेमॅटाईट) • चंद्रपूर (असोला-लोहारा)',
    subtitleEn: 'Surjagad (Gadchiroli), Asola (Chandrapur), Redi Port (Sindhudurg)',
    detailsMr: [
      'सुरजागड (एटापल्ली, गडचिरोली) येथे उत्कृष्ट प्रतीचे लोहखनिज साठे आहेत; कोकणातील रेडी बंदर निर्यातीसाठी प्रसिद्ध.',
    ],
    detailsEn: [
      'High-grade Hematite at Surjagad (Gadchiroli) and Redi iron ore belt (Sindhudurg).',
    ],
    accent: 'navy',
  }),
  makeHotspot({
    id: 'min-bauxite',
    layer: 'minerals',
    lon: 73.78,
    lat: 16.72,
    badgeMr: 'बॉक्साईट (कोकण-कोल्हापूर २०%)',
    badgeEn: 'Bauxite & Ilmenite (20%)',
    titleMr: 'बॉक्साईट व इल्मेनाईट (दक्षिण कोकण + कोल्हापूर)',
    titleEn: 'Bauxite Belt (Kolhapur, Ratnagiri, Raigad) & Ilmenite',
    subtitleMr: 'शाहूवाडी-राधानगरी (कोल्हापूर) • दापोली-मंडणगड (रत्नागिरी) • श्रीवर्धन (रायगड)',
    subtitleEn: 'Shahuwadi-Radhanagari (Kolhapur), Ratnagiri, Raigad, Sindhudurg',
    detailsMr: [
      'जांभ्या मृदेच्या पठारावर बॉक्साईट साठे आढळतात; इल्मेनाईट रत्नागिरी किनारपट्टीवर सापडते.',
    ],
    detailsEn: [
      'Lateritic plateaus of Kolhapur & Konkan hold major Bauxite reserves; Ratnagiri coast has Ilmenite.',
    ],
    accent: 'green',
  }),
];

export interface MapQuizItem {
  id: string;
  layer: MapLayerId;
  targetType: 'district' | 'hotspot';
  targetId: string;
  promptMr: string;
  promptEn: string;
  hintMr: string;
  hintEn: string;
  explainMr: string;
  explainEn: string;
}

export const MAP_QUIZ_ITEMS: MapQuizItem[] = [
  {
    id: 'mq-1',
    layer: 'districts',
    targetType: 'district',
    targetId: 'sindhudurg',
    promptMr: 'गोवा राज्याची सीमा लागणारा महाराष्ट्रातील एकमेव जिल्हा कोणता? नकाशावर क्लिक करा.',
    promptEn: 'Tap the ONLY Maharashtra district that borders Goa.',
    hintMr: 'दक्षिण कोकणच्या टोकाला — तेरेखोल नदीची सीमा.',
    hintEn: 'Southernmost coastal district in Konkan division.',
    explainMr: 'बरोबर! केवळ सिंधुदुर्ग जिल्ह्याची सीमा गोव्याला लागते; कोल्हापूर फक्त कर्नाटकला लागतो.',
    explainEn: 'Sindhudurg is the only district touching Goa (Kolhapur touches only Karnataka).',
  },
  {
    id: 'mq-2',
    layer: 'districts',
    targetType: 'district',
    targetId: 'palghar',
    promptMr: '१ ऑगस्ट २०१४ रोजी निर्माण झालेला महाराष्ट्राचा ३६ वा जिल्हा निवडा.',
    promptEn: 'Tap the 36th district of Maharashtra formed on 1 August 2014.',
    hintMr: 'ठाणे जिल्ह्यातून वेगळा झालेला व गुजरात/दादरा-नगर हवेलीला लागणारा कोकणातील जिल्हा.',
    hintEn: 'North Konkan coastal district bifurcated from Thane.',
    explainMr: 'पालघर (३६ वा जिल्हा, १ ऑगस्ट २०१४) हा ठाण्यातून वेगळा झाला; तारापूर अणुऊर्जा केंद्र येथे आहे.',
    explainEn: 'Palghar was carved out of Thane on 1 Aug 2014 and houses Tarapur Atomic Power Station.',
  },
  {
    id: 'mq-3',
    layer: 'districts',
    targetType: 'district',
    targetId: 'ahilyanagar',
    promptMr: 'क्षेत्रफळाने महाराष्ट्रातील सर्वात मोठा जिल्हा (१७,०४८ चौ.किमी) कोणता?',
    promptEn: 'Tap the largest district of Maharashtra by area (17,048 sq km).',
    hintMr: 'नाशिक विभागातील जिल्हा; ज्याला सर्वाधिक ७ जिल्ह्यांच्या सीमा लागतात.',
    hintEn: 'Nashik division district bordering 7 other MH districts; formerly Ahmednagar.',
    explainMr: 'अहिल्यानगर हा क्षेत्रफळाने राज्यातील सर्वात मोठा जिल्हा असून कळसूबाई शिखर व भंडारदरा धरण येथे आहेत.',
    explainEn: 'Ahilyanagar is Maharashtra’s largest district by area and contains Kalsubai peak.',
  },
  {
    id: 'mq-4',
    layer: 'districts',
    targetType: 'district',
    targetId: 'gadchiroli',
    promptMr: 'छत्तीसगड आणि तेलंगणा या दोन्ही राज्यांच्या सीमेवर असलेला व सुरजागड लोहखनिज प्रसिद्ध जिल्हा कोणता?',
    promptEn: 'Tap the district touching BOTH Chhattisgarh & Telangana, famous for Surjagad Iron Ore.',
    hintMr: 'नागपूर विभागाच्या आग्नेयेकडील सर्वाधिक वनाच्छादित जिल्हा.',
    hintEn: 'Southeasternmost forested district in Nagpur division.',
    explainMr: 'गडचिरोली (१९८२ मध्ये चंद्रपुरातून निर्माण) छत्तीसगड + तेलंगणा दोन्हीला लागतो व प्राणहिता येथे वाहते.',
    explainEn: 'Gadchiroli borders Chhattisgarh & Telangana and holds Surjagad high-grade Iron Ore.',
  },
  {
    id: 'mq-5',
    layer: 'districts',
    targetType: 'district',
    targetId: 'nandurbar',
    promptMr: 'नर्मदा नदी महाराष्ट्रात केवळ कोणत्या एका जिल्ह्यातून (५४ किमी) वाहते?',
    promptEn: 'Tap the only district through which the Narmada River flows in Maharashtra (54 km).',
    hintMr: 'वायव्य टोकाचा जिल्हा; गुजरात व मध्य प्रदेश दोन्ही राज्यांच्या सीमेवर.',
    hintEn: 'Northwesternmost district touching Gujarat and Madhya Pradesh.',
    explainMr: 'नंदुरबार (१९९८ मध्ये धुळ्यातून निर्मित) जिल्ह्याच्या वायव्य सीमेवरून नर्मदा ५४ किमी वाहते.',
    explainEn: 'Nandurbar (created 1998 from Dhule) shares Maharashtra’s 54 km stretch of the Narmada.',
  },
  {
    id: 'mq-6',
    layer: 'rivers',
    targetType: 'hotspot',
    targetId: 'river-godavari',
    promptMr: 'त्र्यंबकेश्वर येथे उगम पावणारी व महाराष्ट्राच्या ~४९% पठारावरून वाहणारी नदी निवडा.',
    promptEn: 'Tap the river system originating at Trimbakeshwar covering ~49% of Maharashtra.',
    hintMr: 'नाशिकमधून पूर्व दिशेने वाहत पैठण-नांदेड-सिरोंचामार्गे जाणारी "दक्षिण गंगा".',
    hintEn: 'Called "Dakshin Ganga", 668 km length inside Maharashtra.',
    explainMr: 'गोदावरी (६६८ किमी महाराष्ट्रात) ही राज्यातील सर्वात लांब व महत्त्वाची पूर्ववाहिनी नदी आहे.',
    explainEn: 'Godavari originates at Brahmagiri (Trimbakeshwar, Nashik) and flows 668 km across MH.',
  },
  {
    id: 'mq-7',
    layer: 'dams',
    targetType: 'hotspot',
    targetId: 'dam-jayakwadi',
    promptMr: 'गोदावरी नदीवर पैठण येथे बांधलेले व "नाथसागर" जलाशय असलेले धरण निवडा.',
    promptEn: 'Tap the dam built on the Godavari at Paithan whose reservoir is called Nathsagar.',
    hintMr: 'छत्रपती संभाजीनगर जिल्ह्यातील मराठवाड्याचे प्रमुख धरण.',
    hintEn: 'Located in Chhatrapati Sambhajinagar district.',
    explainMr: 'जायकवाडी धरण (नाथसागर) हे गोदावरी नदीवर पैठण येथे असून मराठवाड्याचा प्रमुख सिंचन प्रकल्प आहे.',
    explainEn: 'Jayakwadi Dam (Nathsagar) spans Godavari at Paithan, Chh. Sambhajinagar.',
  },
  {
    id: 'mq-8',
    layer: 'dams',
    targetType: 'hotspot',
    targetId: 'dam-koyna',
    promptMr: '"शिवसागर" जलाशय व महाराष्ट्राच्या सर्वाधिक जलविद्युत निर्मितीसाठी प्रसिद्ध धरण कोणते?',
    promptEn: 'Tap the dam famous for Shivsagar Reservoir and Maharashtra’s largest hydroelectric project.',
    hintMr: 'सातारा जिल्ह्यातील कृष्णेच्या प्रमुख उपनदीवर.',
    hintEn: 'Located in Satara district on Krishna’s tributary.',
    explainMr: 'कोयना धरण (सातारा) येथे शिवसागर जलाशय असून पोफळी येथे वीज निर्मिती होते.',
    explainEn: 'Koyna Dam (Satara) stores Shivsagar Lake and powers ~1960 MW hydro capacity.',
  },
  {
    id: 'mq-9',
    layer: 'mountains',
    targetType: 'hotspot',
    targetId: 'peak-kalsubai',
    promptMr: 'सह्याद्रीतील महाराष्ट्राचे सर्वोच्च शिखर (१६४६ मी) नकाशावर निवडा.',
    promptEn: 'Tap the highest peak in Maharashtra (1646 m).',
    hintMr: 'अहिल्यानगर-नाशिक सीमेवर; भंडारदरा धरणाच्या जवळ.',
    hintEn: 'Ahilyanagar–Nashik border near Bhandardara.',
    explainMr: 'कळसूबाई (१६४६ मी) हे महाराष्ट्राचे सर्वोच्च शिखर आहे; त्याखालोखाल साल्हेर (१५६७ मी) आहे.',
    explainEn: 'Kalsubai (1646 m) on the Ahilyanagar–Nashik border is Maharashtra’s highest peak.',
  },
  {
    id: 'mq-10',
    layer: 'parks',
    targetType: 'hotspot',
    targetId: 'np-bor',
    promptMr: 'क्षेत्रफळाने भारतातील सर्वात लहान व्याघ्र प्रकल्प कोणता? नकाशावर क्लिक करा.',
    promptEn: 'Tap the smallest Tiger Reserve in India by area.',
    hintMr: 'वर्धा-नागपूर परिसरातील बोर धरणाजवळ.',
    hintEn: 'Located in Wardha district.',
    explainMr: 'बोर व्याघ्र प्रकल्प (वर्धा, २०१४ घोषित) हा क्षेत्रफळाने भारतातील सर्वात लहान व्याघ्र प्रकल्प आहे.',
    explainEn: 'Bor Tiger Reserve in Wardha is India’s smallest Tiger Reserve.',
  },
  {
    id: 'mq-11',
    layer: 'parks',
    targetType: 'hotspot',
    targetId: 'np-melghat',
    promptMr: 'महाराष्ट्रातील पहिला व्याघ्र प्रकल्प (१९७३–७४) नकाशावर निवडा.',
    promptEn: 'Tap the 1st Tiger Reserve declared in Maharashtra (1973–74).',
    hintMr: 'अमरावती जिल्ह्यातील गाविलगड टेकड्या व गुगामल राष्ट्रीय उद्यान परिसर.',
    hintEn: 'Located in Satpura/Gawilgarh hills of Amravati.',
    explainMr: 'मेळघाट (अमरावती) हा १९७३–७४ मध्ये घोषित महाराष्ट्रातील पहिला व्याघ्र प्रकल्प आहे.',
    explainEn: 'Melghat Tiger Reserve (Amravati, 1973–74) was among India’s original 9 reserves.',
  },
  {
    id: 'mq-12',
    layer: 'minerals',
    targetType: 'hotspot',
    targetId: 'min-manganese',
    promptMr: 'तुमसर व रामटेक परिसरातील भारतातील ~४०% साठ्याचा खनिज पट्टा निवडा.',
    promptEn: 'Tap the Tumsar–Ramtek belt contributing ~40% of India’s Manganese reserves.',
    hintMr: 'भंडारा आणि नागपूर जिल्ह्यांत ईशान्य विदर्भात.',
    hintEn: 'Located in Bhandara & Nagpur districts.',
    explainMr: 'भंडारा (तुमसर, डोंगरी बुद्रुक) व नागपूर (रामटेक, सावनेर) हा देशातील प्रमुख मँगनीज पट्टा आहे.',
    explainEn: 'Bhandara (Tumsar) and Nagpur (Ramtek/Saoner) hold major Manganese mines.',
  },
];
