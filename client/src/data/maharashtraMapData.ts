export type MapLayerId = 'borders' | 'rivers' | 'ranges' | 'minerals';

export interface MapHotspotItem {
  id: string;
  layer: MapLayerId;
  x: number; // SVG 0..800 coordinate
  y: number; // SVG 0..540 coordinate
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

export interface DivisionRegion {
  id: string;
  nameMr: string;
  nameEn: string;
  districtsCount: number;
  mineralSharePct: number;
  districtsMr: string;
  districtsEn: string;
  path: string;
  labelX: number;
  labelY: number;
  fillLight: string;
  fillDark: string;
}

export const MH_DIVISIONS: DivisionRegion[] = [
  {
    id: 'konkan',
    nameMr: 'कोकण विभाग',
    nameEn: 'Konkan Division',
    districtsCount: 7,
    mineralSharePct: 20,
    districtsMr: 'पालघर, ठाणे, मुंबई शहर, मुंबई उपनगर, रायगड, रत्नागिरी, सिंधुदुर्ग',
    districtsEn: 'Palghar, Thane, Mumbai City, Mumbai Suburban, Raigad, Ratnagiri, Sindhudurg',
    path: 'M122,126 L160,124 L172,210 L185,295 L196,385 L202,456 L176,466 L152,390 L132,276 L118,186 Z',
    labelX: 152,
    labelY: 310,
    fillLight: '#DCE9F9',
    fillDark: '#1E3A5F',
  },
  {
    id: 'nashik',
    nameMr: 'नाशिक विभाग',
    nameEn: 'Nashik Division',
    districtsCount: 5,
    mineralSharePct: 2,
    districtsMr: 'नंदुरबार, धुळे, जळगाव, नाशिक, अहिल्यानगर',
    districtsEn: 'Nandurbar, Dhule, Jalgaon, Nashik, Ahilyanagar',
    path: 'M160,124 L208,66 L296,82 L364,96 L354,174 L286,204 L268,284 L185,295 L172,210 Z',
    labelX: 256,
    labelY: 162,
    fillLight: '#FDE8D7',
    fillDark: '#4D2C1B',
  },
  {
    id: 'pune',
    nameMr: 'पुणे विभाग',
    nameEn: 'Pune Division',
    districtsCount: 5,
    mineralSharePct: 3,
    districtsMr: 'पुणे, सातारा, सांगली, सोलापूर, कोल्हापूर',
    districtsEn: 'Pune, Satara, Sangli, Solapur, Kolhapur',
    path: 'M185,295 L268,284 L352,310 L358,390 L282,420 L242,462 L202,456 L196,385 Z',
    labelX: 258,
    labelY: 368,
    fillLight: '#DCF3E6',
    fillDark: '#1B4332',
  },
  {
    id: 'sambhajinagar',
    nameMr: 'छ. संभाजीनगर विभाग',
    nameEn: 'Chh. Sambhajinagar Division',
    districtsCount: 8,
    mineralSharePct: 5,
    districtsMr: 'छ. संभाजीनगर, जालना, बीड, लातूर, धाराशिव, नांदेड, परभणी, हिंगोली',
    districtsEn: 'Chh. Sambhajinagar, Jalna, Beed, Latur, Dharashiv, Nanded, Parbhani, Hingoli',
    path: 'M286,204 L354,174 L438,186 L474,244 L452,332 L358,390 L352,310 L268,284 Z',
    labelX: 376,
    labelY: 266,
    fillLight: '#FEF3C7',
    fillDark: '#4B3B16',
  },
  {
    id: 'amravati',
    nameMr: 'अमरावती विभाग',
    nameEn: 'Amravati Division',
    districtsCount: 5,
    mineralSharePct: 10,
    districtsMr: 'बुलढाणा, अकोला, वाशिम, अमरावती, यवतमाळ',
    districtsEn: 'Buldhana, Akola, Washim, Amravati, Yavatmal',
    path: 'M364,96 L472,88 L552,118 L544,218 L474,244 L438,186 L354,174 Z',
    labelX: 462,
    labelY: 162,
    fillLight: '#FCE7F3',
    fillDark: '#4D1D36',
  },
  {
    id: 'nagpur',
    nameMr: 'नागपूर विभाग',
    nameEn: 'Nagpur Division',
    districtsCount: 6,
    mineralSharePct: 60,
    districtsMr: 'वर्धा, नागपूर, भंडारा, गोंदिया, चंद्रपूर, गडचिरोली',
    districtsEn: 'Wardha, Nagpur, Bhandara, Gondia, Chandrapur, Gadchiroli',
    path: 'M552,118 L668,96 L706,144 L692,262 L636,304 L544,218 Z',
    labelX: 626,
    labelY: 178,
    fillLight: '#E0E7FF',
    fillDark: '#262C54',
  },
];

export const MAP_LAYER_TABS: {
  id: MapLayerId;
  titleMr: string;
  titleEn: string;
  shortMr: string;
  shortEn: string;
  mnemonicMr: string;
  mnemonicEn: string;
}[] = [
  {
    id: 'borders',
    titleMr: 'नकाशा १: सीमावर्ती राज्ये व ३६ जिल्हे',
    titleEn: 'Map 1: Borders & 36 Districts',
    shortMr: 'सीमा व जिल्हे',
    shortEn: 'Borders & 36',
    mnemonicMr: 'जिल्हा निर्मिती ट्रिक: "सि-जा-ला-ग, मु-वा-नं, हि-गो-पा" (१९८१→२०१४) • क्षेत्रफळ ३,०७,७१३ चौ.किमी (९.३६%)',
    mnemonicEn: 'District Order Trick: "Si-Ja-La-Ga, Mu-Va-Na, Hi-Go-Pa" (1981–2014) • Area 3,07,713 sq.km (9.36% of India)',
  },
  {
    id: 'rivers',
    titleMr: 'नकाशा २: महाराष्ट्राची नदीप्रणाली',
    titleEn: 'Map 2: River Systems',
    shortMr: 'नदीप्रणाली',
    shortEn: 'Rivers',
    mnemonicMr: 'लांबीनुसार क्रम: गोदावरी (६६८ किमी) > भीमा (४५१) > वैनगंगा (४९५) / वर्धा (४५५) > कृष्णा (२८२) > तापी (२०८) > नर्मदा (५४)',
    mnemonicEn: 'East-flowing (Bay of Bengal): Godavari, Bhima, Krishna | South: Wardha-Wainganga (Pranhita) | West (Arabian Sea): Tapi, Narmada, Konkan',
  },
  {
    id: 'ranges',
    titleMr: 'नकाशा ३: डोंगररांगा, शिखरे व घाट',
    titleEn: 'Map 3: Ranges, Peaks & Ghats',
    shortMr: 'डोंगर व घाट',
    shortEn: 'Ranges & Ghats',
    mnemonicMr: 'शिखरे: "क-सा-म-ह-स-तौ" | घाट उत्तर→दक्षिण: "थळ माळावर बोर झाल्यावर कुंभा हा आंबा फोडतो आंबोलीत"',
    mnemonicEn: 'Peaks: Kalsubai (1646m) > Salher > Mahabaleshwar > Harishchandragad > Saptashrungi > Torna | N→S Ghats: Thal→Malshej→Bhor→Kumbharli→Amba→Fonda→Amboli',
  },
  {
    id: 'minerals',
    titleMr: 'नकाशा ४: खनिजे व व्याघ्र प्रकल्प',
    titleEn: 'Map 4: Minerals & Tiger Reserves',
    shortMr: 'खनिजे व व्याघ्र',
    shortEn: 'Minerals & Parks',
    mnemonicMr: 'खनिज साठा वाटप: नागपूर (६०%) > कोकण (२०%) > अमरावती (१०%) > संभाजीनगर (५%) > पुणे (३%) > नाशिक (२%)',
    mnemonicEn: 'Mineral Stock Share: Nagpur (60%) > Konkan (20%) > Amravati (10%) > Sambhajinagar (5%) > Pune (3%) > Nashik (2%) • 6 Tiger Reserves',
  },
];

export const MAP_HOTSPOTS: MapHotspotItem[] = [
  // ================= LAYER 1: BORDERS & DISTRICTS =================
  {
    id: 'border-mp',
    layer: 'borders',
    x: 420,
    y: 52,
    badgeMr: 'MP • ८ जिल्हे',
    badgeEn: 'MP • 8 Dists',
    titleMr: 'मध्य प्रदेश (उत्तर दिशा — सर्वाधिक ८ जिल्हे)',
    titleEn: 'Madhya Pradesh (North — Max 8 Districts)',
    subtitleMr: 'महाराष्ट्राची सर्वात लांब आंतरराज्यीय सीमा',
    subtitleEn: 'Longest interstate border with Maharashtra',
    detailsMr: [
      '८ लगतचे जिल्हे (पश्चिम→पूर्व): नंदुरबार, धुळे, जळगाव, बुलढाणा, अमरावती, नागपूर, भंडारा, गोंदिया.',
      'नंदुरबार व धुळे हे दोन जिल्हे गुजरात व मध्य प्रदेश या दोन्ही राज्यांना लागून आहेत.',
    ],
    detailsEn: [
      '8 touching districts (W→E): Nandurbar, Dhule, Jalgaon, Buldhana, Amravati, Nagpur, Bhandara, Gondia.',
      'Both Nandurbar and Dhule touch BOTH Gujarat and Madhya Pradesh.',
    ],
    trapMr: 'अकोला व वर्धा जिल्ह्यांची सीमा मध्य प्रदेशाला लागत नाही! (अमरावती व यवतमाळ मधून अमरावती MP ला लागते).',
    trapEn: 'Akola and Wardha do NOT touch Madhya Pradesh.',
    accent: 'crimson',
  },
  {
    id: 'border-gj',
    layer: 'borders',
    x: 138,
    y: 78,
    badgeMr: 'GJ • ४ जिल्हे',
    badgeEn: 'GJ • 4 Dists',
    titleMr: 'गुजरात (वायव्य दिशा) + दादरा-नगर हवेली',
    titleEn: 'Gujarat (North-West) + DNH & DD',
    subtitleMr: 'पालघर विभाजनानंतर ४ जिल्हे गुजरातला (आधी ठाणे धरून ५)',
    subtitleEn: '4 current districts border Gujarat (Palghar, Nashik, Dhule, Nandurbar)',
    detailsMr: [
      'सध्याचे लगतचे जिल्हे: पालघर, नाशिक, धुळे, नंदुरबार.',
      'दादरा-नगर हवेली व दमण-दीव केंद्रशासित प्रदेशास केवळ पालघर जिल्हा लागतो.',
    ],
    detailsEn: [
      'Bordering districts: Palghar, Nashik, Dhule, Nandurbar (Thane pre-2014).',
      'Dadra & Nagar Haveli and Daman & Diu touches only Palghar district.',
    ],
    accent: 'navy',
  },
  {
    id: 'border-cg',
    layer: 'borders',
    x: 718,
    y: 170,
    badgeMr: 'CG • २ जिल्हे',
    badgeEn: 'CG • 2 Dists',
    titleMr: 'छत्तीसगड (पूर्व दिशा — २ जिल्हे)',
    titleEn: 'Chhattisgarh (East — 2 Districts)',
    subtitleMr: 'गोंदिया आणि गडचिरोली',
    subtitleEn: 'Gondia & Gadchiroli',
    detailsMr: [
      'छत्तीसगडला फक्त गोंदिया व गडचिरोली हे २ जिल्हे लागतात.',
      'गोंदिया जिल्हा मध्य प्रदेश + छत्तीसगड दोन्हीला लागतो.',
    ],
    detailsEn: [
      'Only Gondia and Gadchiroli touch Chhattisgarh.',
      'Gondia forms a tri-junction touching both MP and Chhattisgarh.',
    ],
    accent: 'navy',
  },
  {
    id: 'border-tg',
    layer: 'borders',
    x: 562,
    y: 300,
    badgeMr: 'TG • ४ जिल्हे',
    badgeEn: 'TG • 4 Dists',
    titleMr: 'तेलंगणा (आग्नेय दिशा — ४ जिल्हे)',
    titleEn: 'Telangana (South-East — 4 Districts)',
    subtitleMr: 'नांदेड, यवतमाळ, चंद्रपूर, गडचिरोली',
    subtitleEn: 'Nanded, Yavatmal, Chandrapur, Gadchiroli',
    detailsMr: [
      'गडचिरोली जिल्हा छत्तीसगड + तेलंगणा या दोन्ही राज्यांना लागतो.',
      'नांदेड जिल्हा कर्नाटक + तेलंगणा या दोन्ही राज्यांना लागतो.',
    ],
    detailsEn: [
      'Gadchiroli touches both Chhattisgarh & Telangana.',
      'Nanded touches both Karnataka & Telangana.',
    ],
    accent: 'amber',
  },
  {
    id: 'border-ka',
    layer: 'borders',
    x: 342,
    y: 446,
    badgeMr: 'KA • ७ जिल्हे',
    badgeEn: 'KA • 7 Dists',
    titleMr: 'कर्नाटक (दक्षिण दिशा — ७ जिल्हे)',
    titleEn: 'Karnataka (South — 7 Districts)',
    subtitleMr: 'महाराष्ट्राची दुसरी सर्वात लांब सीमा',
    subtitleEn: '2nd highest count of bordering districts',
    detailsMr: [
      '७ जिल्हे (पश्चिम→पूर्व): सिंधुदुर्ग, कोल्हापूर, सांगली, सोलापूर, धाराशिव, लातूर, नांदेड.',
      'सिंधुदुर्ग जिल्हा गोवा + कर्नाटक दोन्हीला लागतो.',
    ],
    detailsEn: [
      '7 districts (W→E): Sindhudurg, Kolhapur, Sangli, Solapur, Dharashiv, Latur, Nanded.',
      'Sindhudurg touches both Goa and Karnataka.',
    ],
    accent: 'navy',
  },
  {
    id: 'border-ga',
    layer: 'borders',
    x: 168,
    y: 484,
    badgeMr: 'GOA • १ जिल्हा',
    badgeEn: 'GOA • 1 Dist',
    titleMr: 'गोवा (दक्षिण दिशा — केवळ १ जिल्हा)',
    titleEn: 'Goa (South — Only 1 District)',
    subtitleMr: 'सिंधुदुर्ग (तेरेखोल नदीची सीमा)',
    subtitleEn: 'Sindhudurg (Terekhole river boundary)',
    detailsMr: [
      'केवळ सिंधुदुर्ग जिल्ह्याची सीमा गोव्याला लागून आहे (३१ वा किंवा २७ वा? १९८१ चा २७ वा जिल्हा).',
      'कोल्हापूरची सीमा फक्त कर्नाटकला लागते, गोव्याला नाही!',
    ],
    detailsEn: [
      'Only Sindhudurg district borders Goa along the Terekhole river.',
      'Trap: Kolhapur touches ONLY Karnataka, NOT Goa.',
    ],
    trapMr: 'MPSC मध्ये "कोल्हापूर व सिंधुदुर्ग दोन्ही गोव्याला लागतात" असे खोटे विधान देऊन फसवतात.',
    trapEn: 'MPSC frequently sets false statements claiming Kolhapur also borders Goa.',
    accent: 'crimson',
  },
  {
    id: 'dist-reorg',
    layer: 'borders',
    x: 360,
    y: 230,
    badgeMr: '३६ जिल्हे • १९६०→२०१४',
    badgeEn: '36 Dists • 1960→2014',
    titleMr: '१ मे १९६० नंतरचे १० नवीन जिल्हे (२६ → ३६)',
    titleEn: '10 New Districts Formed After 1 May 1960 (26 → 36)',
    subtitleMr: 'ट्रिक: "सि-जा-ला-ग, मु-वा-नं, हि-गो-पा"',
    subtitleEn: 'Order: Sindhudurg/Jalna (81) → Latur/Gadchiroli (82) → Mumbai Sub (90) → Washim/Nandurbar (98) → Hingoli/Gondia (99) → Palghar (2014)',
    detailsMr: [
      '१९८१: सिंधुदुर्ग (२७ - रत्नागिरी), जालना (२८ - औरंगाबाद)',
      '१९८२: लातूर (२९ - उस्मानाबाद), गडचिरोली (३० - चंद्रपूर)',
      '१९९०: मुंबई उपनगर (३१) | १९९८: वाशिम (३२), नंदुरबार (३३)',
      '१९९९: हिंगोली (३४), गोंदिया (३५) | १ ऑगस्ट २०१४: पालघर (३६ - ठाणे)',
    ],
    detailsEn: [
      '1981: Sindhudurg (27), Jalna (28) | 1982: Latur (29), Gadchiroli (30)',
      '1990: Mumbai Suburban (31) | 1998: Washim (32), Nandurbar (33)',
      '1999: Hingoli (34), Gondia (35) | 1 Aug 2014: Palghar (36 from Thane)',
    ],
    accent: 'green',
  },

  // ================= LAYER 2: RIVERS =================
  {
    id: 'river-godavari',
    layer: 'rivers',
    x: 355,
    y: 248,
    badgeMr: 'गोदावरी • ६६८ किमी',
    badgeEn: 'Godavari • 668 km',
    titleMr: 'गोदावरी नदीप्रणाली ("दक्षिण गंगा" / वृद्धगंगा)',
    titleEn: 'Godavari Basin ("Dakshin Ganga" — 49% of MH)',
    subtitleMr: 'उगम: त्र्यंबकेश्वर (ब्रह्मगिरी, नाशिक) • पूर्ववाहिनी',
    subtitleEn: 'Origin: Trimbakeshwar (Nashik) • Drains East to Bay of Bengal',
    detailsMr: [
      'महाराष्ट्रातील लांबी ६६८ किमी (एकूण १४६५ किमी); राज्याच्या पठाराचा ~४९% भाग व्यापते.',
      'उपनद्या: दारणा, कादवा, प्रवरा-मुळा (संगम टोका/नेवासा), सिंदफणा, पूर्णा, मांजरा, प्राणहिता (सिरोंचा).',
      'धरणे: गंगापूर (नाशिक - पहिले मातीचे धरण), जायकवाडी (नाथसागर, पैठण).',
    ],
    detailsEn: [
      'Length in MH: 668 km (total 1465 km), covering ~49% of Maharashtra.',
      'Tributaries: Darna, Pravara-Mula (meet near Toka), Sindphana, Purna, Manjara, Pranhita (Sironcha).',
      'Key Dams: Gangapur (India’s 1st earthen dam), Jayakwadi (Paithan).',
    ],
    accent: 'navy',
  },
  {
    id: 'river-bhima',
    layer: 'rivers',
    x: 298,
    y: 344,
    badgeMr: 'भीमा • ४५१ किमी',
    badgeEn: 'Bhima • 451 km',
    titleMr: 'भीमा नदी (पंढरपूर येथे "चंद्रभागा")',
    titleEn: 'Bhima River (Known as "Chandrabhaga" at Pandharpur)',
    subtitleMr: 'उगम: भीमाशंकर (पुणे) • कृष्णेची सर्वात मोठी उपनदी',
    subtitleEn: 'Origin: Bhimashankar (Pune) • Largest tributary of Krishna',
    detailsMr: [
      'महाराष्ट्रातील लांबी ४५१ किमी; क्षेत्रफळ ४६,१८४ चौ.किमी.',
      'उपनद्या: मुळा-मुठा, पवना, इंद्रायणी, भामा, घोड, नीरा (संगम नृसिंहपूर), मान, सीना.',
      'कृष्णा + भीमा यांचा संगम महाराष्ट्राबाहेर रायचूर (कर्नाटक) जवळ होतो.',
    ],
    detailsEn: [
      'Length in MH: 451 km; joins Krishna outside Maharashtra near Raichur (Karnataka).',
      'Tributaries: Mula-Mutha, Indrayani, Ghod, Nira (meets at Narsinhapur), Sina, Man.',
    ],
    trapMr: 'भीमा नदी महाराष्ट्रात कृष्णेला मिळत नाही — तिचा संगम कर्नाटकात होतो!',
    trapEn: 'Trap: Bhima meets Krishna in Karnataka, NOT inside Maharashtra.',
    accent: 'navy',
  },
  {
    id: 'river-krishna',
    layer: 'rivers',
    x: 242,
    y: 404,
    badgeMr: 'कृष्णा • २८२ किमी',
    badgeEn: 'Krishna • 282 km',
    titleMr: 'कृष्णा नदीप्रणाली',
    titleEn: 'Krishna River System',
    subtitleMr: 'उगम: महाबळेश्वर (सातारा) • पूर्ववाहिनी',
    subtitleEn: 'Origin: Mahabaleshwar (Satara) • East-flowing',
    detailsMr: [
      'महाराष्ट्रातील लांबी २८२ किमी (एकूण ~१४०० किमी).',
      'उपनद्या: कोयना (कराड येथे "प्रीतीसंगम"), वेण्णा, येरळा, वारणा, पंचगंगा (नृसिंहवाडी/कुरुंदवाड), दूधगंगा.',
    ],
    detailsEn: [
      'MH length: 282 km (total ~1400 km).',
      'Tributaries: Koyna ("Pritisangam" at Karad), Venna, Warna, Panchganga (Kurundwad), Dudhganga.',
    ],
    accent: 'green',
  },
  {
    id: 'river-tapi',
    layer: 'rivers',
    x: 295,
    y: 112,
    badgeMr: 'तापी • २०८ किमी',
    badgeEn: 'Tapi • 208 km',
    titleMr: 'तापी-पूर्णा नदी (खचदरी / पश्चिमवाहिनी)',
    titleEn: 'Tapi-Purna Rift Valley System (West-Flowing)',
    subtitleMr: 'उगम: मुलताई (सातपुडा, बैतुल MP) • संगम: चांगदेव (जळगाव)',
    subtitleEn: 'Origin: Multai (Betul, MP) • Confluence: Changdev (Jalgaon)',
    detailsMr: [
      'सातपुडा व सातमाळा-अजिंठा डोंगररांगांमधील खचदरीतून (Rift Valley) पश्चिमेकडे वाहते.',
      'उपनद्या: पूर्णा (सर्वात मोठी उपनदी), गिरणा, पांझरा, बोरी, वाघूर, अनेर, बुराई.',
    ],
    detailsEn: [
      'Flows westward in a tectonic rift valley between Satpura and Satmala-Ajanta ranges.',
      'Tributaries: Purna, Girna, Panzara, Vaghur, Bori, Aner.',
    ],
    accent: 'amber',
  },
  {
    id: 'river-wardha-wainganga',
    layer: 'rivers',
    x: 616,
    y: 196,
    badgeMr: 'वर्धा-वैनगंगा • प्राणहिता',
    badgeEn: 'Wardha-Wainganga • Pranhita',
    titleMr: 'वर्धा + वैनगंगा = प्राणहिता प्रणाली (दक्षिणवाहिनी)',
    titleEn: 'Wardha + Wainganga = Pranhita System (South-Flowing)',
    subtitleMr: 'संगम: चपराळा (गडचिरोली) → पुढे सिरोंचा येथे गोदावरीस मिळते',
    subtitleEn: 'Confluence at Chaprala → Joins Godavari at Sironcha',
    detailsMr: [
      'वर्धा (४५५ किमी, मुलताई/बैतुल) व वैनगंगा (४९५ किमी, सिवनी/मैकल — विदर्भातील सर्वात लांब दक्षिणवाहिनी नदी).',
      'पैनगंगा वर्धेस मिळते; कन्हान, पेंच व बावनथडी वैनगंगेस मिळतात.',
    ],
    detailsEn: [
      'Wardha (455 km) + Wainganga (495 km, longest south-flowing river in Vidarbha) unite at Chaprala to form Pranhita.',
    ],
    accent: 'navy',
  },
  {
    id: 'river-konkan',
    layer: 'rivers',
    x: 132,
    y: 266,
    badgeMr: 'कोकण • पश्चिमवाहिनी',
    badgeEn: 'Konkan • West Rivers',
    titleMr: 'कोकणातील पश्चिमवाहिनी नद्या (उत्तर → दक्षिण)',
    titleEn: 'Konkan West-Flowing Rivers (North → South)',
    subtitleMr: 'वैतरणा (१६८ किमी - सर्वाधिक लांब) ते तेरेखोल',
    subtitleEn: 'Vaitarna (168 km longest) down to Terekhole (Goa border)',
    detailsMr: [
      'क्रम (उत्तर→दक्षिण): दमणगंगा → सूर्या → वैतरणा → तानसा → उल्हास (कल्याण खाडी) → पाताळगंगा → आंबा → कुंडलिका → सावित्री → भारजा → वाशिष्ठी → शास्त्री → मुचकुंदी → काजळी → शुक → गड → कर्ली → तेरेखोल.',
    ],
    detailsEn: [
      'N→S sequence: Damanganga → Vaitarna → Ulhas → Patalganga → Amba → Kundalika → Savitri → Vashishti → Shastri → Gad → Karli → Terekhole.',
    ],
    trapMr: 'उल्हास नदीची लांबी काही संदर्भांत १२२–१३० किमी तर वैतरणा १५४–१६८ किमी दिली जाते; वेगवान प्रवाहामुळे कोकणात त्रिभुज प्रदेश नसून खाड्या (Estuaries) आढळतात.',
    trapEn: 'Konkan rivers form Estuaries (खाड्या), NOT Deltas, due to steep Sahyadri gradient.',
    accent: 'crimson',
  },

  // ================= LAYER 3: RANGES, PEAKS & GHATS =================
  {
    id: 'peak-kalsubai',
    layer: 'ranges',
    x: 186,
    y: 232,
    badgeMr: 'कळसूबाई • १६४६ मी',
    badgeEn: 'Kalsubai • 1646 m',
    titleMr: 'कळसूबाई (१६४६ मी) व उच्च शिखरांचा क्रम',
    titleEn: 'Kalsubai (1646 m) — Highest Peak of Maharashtra',
    subtitleMr: 'अहिल्यानगर-नाशिक सीमेवर • हरिश्चंद्र-कळसूबाई रांग',
    subtitleEn: 'Ahilyanagar-Nashik border • Mnemonic: "Ka-Sa-Ma-Ha-Sa-To"',
    detailsMr: [
      'ट्रिक "क-सा-म-ह-स-तौ": कळसूबाई (१६४६ मी - अहिल्यानगर) > साल्हेर (१५६७ मी - नाशिक) > महाबळेश्वर (१४३८ मी - सातारा) > हरिश्चंद्रगड (१४२४ मी) > सप्तशृंगी (१४१६ मी) > तोरणा (१४०४ मी - पुणे).',
    ],
    detailsEn: [
      'Descending peaks: Kalsubai (1646m) > Salher (1567m) > Mahabaleshwar (1438m) > Harishchandragad (1424m) > Saptashrungi (1416m) > Torna (1404m).',
    ],
    accent: 'crimson',
  },
  {
    id: 'ghat-thal-bhor',
    layer: 'ranges',
    x: 162,
    y: 268,
    badgeMr: 'थळ • माळशेज • भोर',
    badgeEn: 'Thal • Malshej • Bhor',
    titleMr: 'उत्तर व मध्य सह्याद्रीतील प्रमुख घाट (N → S)',
    titleEn: 'North & Central Sahyadri Mountain Passes',
    subtitleMr: 'थळघाट (कसारा) → माळशेज → भोरघाट (खंडाळा)',
    subtitleEn: 'Thal (Kasara) → Malshej → Bhor (Khandala)',
    detailsMr: [
      'थळघाट / कसारा: मुंबई – नाशिक मार्ग',
      'माळशेज घाट: ठाणे/कल्याण – अहिल्यानगर/जुन्नर',
      'भोरघाट / खंडाळा: मुंबई – पुणे मार्ग (NH-48 / Express Way)',
    ],
    detailsEn: [
      'Thal Ghat (Kasara): Mumbai – Nashik',
      'Malshej Ghat: Kalyan/Thane – Ahilyanagar/Junnar',
      'Bhor Ghat (Khandala): Mumbai – Pune',
    ],
    accent: 'navy',
  },
  {
    id: 'ghat-south',
    layer: 'ranges',
    x: 184,
    y: 416,
    badgeMr: 'कुंभार्ली • आंबा • फोंडा • आंबोली',
    badgeEn: 'Kumbharli • Amba • Fonda • Amboli',
    titleMr: 'दक्षिण सह्याद्रीतील घाटमार्ग (उत्तर → दक्षिण)',
    titleEn: 'South Sahyadri Ghats (North → South)',
    subtitleMr: 'ट्रिक: "कुंभा हा आंबा फोडतो आंबोलीत"',
    subtitleEn: 'Kumbharli → Amba → Fonda → Amboli (Wettest spot in MH)',
    detailsMr: [
      'कुंभार्ली: कराड – चिपळूण | आंबा: कोल्हापूर – रत्नागिरी',
      'फोंडा घाट: कोल्हापूर – पणजी (गोवा) | आंबोली: सावंतवाडी – बेळगाव (महाराष्ट्रातील सर्वाधिक पाऊस).',
    ],
    detailsEn: [
      'Kumbharli: Karad–Chiplun | Amba: Kolhapur–Ratnagiri | Fonda: Kolhapur–Panaji | Amboli: Sawantwadi–Belagavi.',
    ],
    accent: 'green',
  },
  {
    id: 'ranges-ladder',
    layer: 'ranges',
    x: 344,
    y: 196,
    badgeMr: 'जलविभाजक रांगा N→S',
    badgeEn: 'Water Dividers N→S',
    titleMr: 'डोंगररांगा व नदीखोऱ्यांची उत्तर-दक्षिण शिडी',
    titleEn: 'Alternating Mountain Ranges & River Basins (North → South)',
    subtitleMr: 'सातपुडा → तापी → सातमाळा-अजिंठा → गोदावरी → हरिश्चंद्र-बालाघाट → भीमा → शंभू-महादेव → कृष्णा',
    subtitleEn: 'Satpura → Tapi → Satmala-Ajanta → Godavari → Harishchandra-Balaghat → Bhima → Shambhu-Mahadeo → Krishna',
    detailsMr: [
      'सातमाळा-अजिंठा रांग: तापी आणि गोदावरी खोरे वेगळे करते.',
      'हरिश्चंद्र-बालाघाट रांग: गोदावरी आणि भीमा खोरे वेगळे करते.',
      'शंभू-महादेव रांग: भीमा आणि कृष्णा खोरे वेगळे करते.',
    ],
    detailsEn: [
      'Satmala-Ajanta separates Tapi & Godavari basins.',
      'Harishchandra-Balaghat separates Godavari & Bhima basins.',
      'Shambhu-Mahadeo separates Bhima & Krishna basins.',
    ],
    accent: 'amber',
  },

  // ================= LAYER 4: MINERALS & TIGER RESERVES =================
  {
    id: 'min-nagpur',
    layer: 'minerals',
    x: 622,
    y: 172,
    badgeMr: 'नागपूर विभाग • ६०% खनिजे',
    badgeEn: 'Nagpur • 60% Minerals',
    titleMr: 'पूर्व विदर्भ खनिज व व्याघ्र पट्टा (नागपूर ६०%)',
    titleEn: 'East Vidarbha Mineral & Tiger Belt (60% Share)',
    subtitleMr: 'दगडी कोळसा, मँगनीज (४०% भारत साठा) व सुरजागड लोहखनिज',
    subtitleEn: 'Coal, Manganese (40% India share) & Surjagad Iron Ore',
    detailsMr: [
      'कोळसा: चंद्रपूर (बल्लारपूर-वरोरा), नागपूर (कामठी-उमरेड), यवतमाळ (वणी).',
      'मँगनीज: भंडारा (तुमसर, डोंगरी बुद्रुक), नागपूर (सावनेर, रामटेक).',
      'लोहखनिज: सुरजागड (गडचिरोली) व चंद्रपूर.',
      'व्याघ्र प्रकल्प: ताडोबा-अंधारी (चंद्रपूर), पेंच (नागपूर), नवेगाव-नागझिरा (गोंदिया-भंडारा), बोर (वर्धा - देशातील सर्वात लहान).',
    ],
    detailsEn: [
      'Coal: Chandrapur (Ballarpur-Warora), Nagpur (Kamptee-Umred), Yavatmal (Wani).',
      'Manganese: Bhandara (Tumsar) & Nagpur (Ramtek). Iron Ore: Surjagad (Gadchiroli).',
      'Tiger Reserves: Tadoba-Andhari, Pench, Nawegaon-Nagzira, Bor (Wardha - smallest in India).',
    ],
    accent: 'crimson',
  },
  {
    id: 'min-melghat',
    layer: 'minerals',
    x: 470,
    y: 112,
    badgeMr: 'मेळघाट (१९७३-७४) • १०%',
    badgeEn: 'Melghat Tiger Reserve',
    titleMr: 'अमरावती विभाग (१०% खनिजे) + मेळघाट व्याघ्र प्रकल्प',
    titleEn: 'Amravati Division (10% Minerals) & Melghat Reserve',
    subtitleMr: 'महाराष्ट्रातील पहिला व्याघ्र प्रकल्प (१९७३-७४, अमरावती जिल्हा)',
    subtitleEn: '1st Tiger Reserve of Maharashtra (1973–74, Amravati)',
    detailsMr: [
      'मेळघाट (गुगामल राष्ट्रीय उद्यान परिसर) हा सातपुडा पर्वतरांगेतील गाविलगड टेकड्यांत आहे.',
      'यवतमाळ (वणी) येथे दगडी कोळसा व चुनखडी साठे आढळतात.',
    ],
    detailsEn: [
      'Melghat lies in the Gawilgarh hills of Satpura range; first Tiger Reserve declared in Maharashtra.',
      'Yavatmal (Wani belt) holds rich Coal and Limestone deposits.',
    ],
    accent: 'green',
  },
  {
    id: 'min-konkan',
    layer: 'minerals',
    x: 168,
    y: 410,
    badgeMr: 'कोकण-कोल्हापूर • २०%',
    badgeEn: 'Konkan Belt • 20%',
    titleMr: 'दक्षिण कोकण खनिज पट्टा (२०%) + सह्याद्री व्याघ्र प्रकल्प',
    titleEn: 'South Konkan Minerals (20%) & Sahyadri Tiger Reserve',
    subtitleMr: 'बॉक्साईट (अ‍ॅल्युमिनियम कच्चा माल) व रेडी लोहखनिज बंदर',
    subtitleEn: 'Bauxite (Kolhapur/Ratnagiri/Raigad) & Redi Port Iron Ore',
    detailsMr: [
      'बॉक्साईट: कोल्हापूर (शाहूवाडी, राधानगरी), रत्नागिरी, रायगड, सिंधुदुर्ग.',
      'लोहखनिज: सिंधुदुर्ग (रेडी बंदर - लोहखनिज निर्यातीसाठी प्रसिद्ध).',
      'सह्याद्री व्याघ्र प्रकल्प: सातारा, सांगली, कोल्हापूर व रत्नागिरी जिल्ह्यांत पसरलेला.',
    ],
    detailsEn: [
      'Bauxite: Kolhapur, Ratnagiri, Raigad, Sindhudurg. Iron Ore: Redi Port (Sindhudurg).',
      'Sahyadri Tiger Reserve spans Satara, Sangli, Kolhapur, and Ratnagiri.',
    ],
    accent: 'navy',
  },
];
