export type DepthLayerId =
  | 'districts'
  | 'rivers'
  | 'mountains'
  | 'dams'
  | 'parks'
  | 'power'
  | 'minerals'
  | 'cities';

export type RiverBasinId =
  | 'all'
  | 'godavari'
  | 'krishna'
  | 'bhima'
  | 'tapi'
  | 'wardha_wainganga'
  | 'konkan'
  | 'narmada';

export interface GeoFeatureSourceRef {
  name: string;
  license: string;
  url: string;
}

export interface NeedsReviewSummary {
  id: string;
  nameMr: string;
  nameEn: string;
  layer: DepthLayerId;
  reviewNote: string;
}

export interface MaharashtraGeoMetadata {
  version: string;
  generatedAt: string;
  sources: GeoFeatureSourceRef[];
  surveyOfIndiaNoticeMr: string;
  surveyOfIndiaNoticeEn: string;
  needsReviewCount: number;
  needsReviewItems: NeedsReviewSummary[];
}

export interface MaharashtraGeoProperties {
  id: string;
  layer: DepthLayerId;
  featureType: string;
  type: string;
  nameMr: string;
  nameEn: string;
  shortLabelMr?: string;
  shortLabelEn?: string;
  parent?: string | null;
  parentId?: string;
  basin?: RiverBasinId;
  tier?: 'main' | 'tributary';
  bankSide?: 'main' | 'left' | 'right' | 'konkan';
  markerKind?: 'origin' | 'mouth';
  kind?: string;
  stroke?: string;
  priority: number;
  minZoom: number;
  originMr?: string;
  originEn?: string;
  mouthOrExitMr?: string;
  mouthOrExitEn?: string;
  leftBankTributariesMr?: string[];
  leftBankTributariesEn?: string[];
  rightBankTributariesMr?: string[];
  rightBankTributariesEn?: string[];
  riversJoinedMr?: string;
  riversJoinedEn?: string;
  townMr?: string;
  townEn?: string;
  districtMr?: string;
  districtEn?: string;
  distMr?: string;
  distEn?: string;
  districtsCrossedMr?: string;
  districtsCrossedEn?: string;
  subRangesMr?: string;
  subRangesEn?: string;
  peaksMr?: string;
  riversMr?: string;
  riverMr?: string;
  riverEn?: string;
  districtsMr?: string;
  factsMr?: string;
  factsEn?: string;
  examTipMr?: string;
  examTipEn?: string;
  verified: boolean;
  reviewStatus: 'verified' | 'needs review';
  reviewNote?: string;
  source: string;
}

export interface MaharashtraGeoFeature {
  type: 'Feature';
  geometry:
    | { type: 'Point'; coordinates: [number, number] }
    | { type: 'LineString'; coordinates: Array<[number, number]> };
  properties: MaharashtraGeoProperties;
}

export interface MaharashtraGeoCollection {
  type: 'FeatureCollection';
  metadata: MaharashtraGeoMetadata;
  features: MaharashtraGeoFeature[];
}

export interface LayerToggleMeta {
  id: DepthLayerId;
  labelMr: string;
  labelEn: string;
  accentHex: string;
}

export const DEPTH_LAYER_META: LayerToggleMeta[] = [
  { id: 'districts', labelMr: 'जिल्हे व ६ विभाग', labelEn: 'Districts & Divisions', accentHex: '#002B5B' },
  { id: 'rivers', labelMr: 'नद्या व संगम', labelEn: 'Rivers & Sangams', accentHex: '#1D4ED8' },
  { id: 'mountains', labelMr: 'डोंगररांगा, शिखरे व घाट', labelEn: 'Ranges, Peaks & Ghats', accentHex: '#991B1B' },
  { id: 'dams', labelMr: 'धरणे व सिंचन', labelEn: 'Dams & Projects', accentHex: '#0369A1' },
  { id: 'parks', labelMr: 'उद्याने व अभयारण्ये', labelEn: 'Parks & Sanctuaries', accentHex: '#15803D' },
  { id: 'power', labelMr: 'औष्णिक/जल/अणुऊर्जा', labelEn: 'Power Stations', accentHex: '#B45309' },
  { id: 'minerals', labelMr: 'खनिज पट्टे', labelEn: 'Mineral Belts', accentHex: '#7C2D12' },
  { id: 'cities', labelMr: 'प्रमुख शहरे', labelEn: 'Major Cities', accentHex: '#4338CA' },
];

export const RIVER_BASIN_FILTERS: Array<{
  id: RiverBasinId;
  labelMr: string;
  labelEn: string;
  color: string;
}> = [
  { id: 'all', labelMr: 'सर्व खोरी', labelEn: 'All Basins', color: '#1D4ED8' },
  { id: 'godavari', labelMr: 'गोदावरी', labelEn: 'Godavari', color: '#1E40AF' },
  { id: 'wardha_wainganga', labelMr: 'वर्धा–वैनगंगा–पैनगंगा', labelEn: 'Wardha–Wainganga–Penganga', color: '#0284C7' },
  { id: 'bhima', labelMr: 'भीमा', labelEn: 'Bhima', color: '#0D9488' },
  { id: 'krishna', labelMr: 'कृष्णा', labelEn: 'Krishna', color: '#047857' },
  { id: 'tapi', labelMr: 'तापी', labelEn: 'Tapi', color: '#D97706' },
  { id: 'konkan', labelMr: 'कोकण', labelEn: 'Konkan (West)', color: '#2563EB' },
];

let cachedGeoCollection: MaharashtraGeoCollection | null = null;
let loadingPromise: Promise<MaharashtraGeoCollection> | null = null;

/** Lazily loads the single GeoJSON dataset only when non-district layers, search, or river quizzes are opened. */
export async function loadMaharashtraGeoFeatures(): Promise<MaharashtraGeoCollection> {
  if (cachedGeoCollection) return cachedGeoCollection;
  if (!loadingPromise) {
    loadingPromise = import('./maharashtraGeographyFeatures.json').then((mod) => {
      const data = (mod.default || mod) as MaharashtraGeoCollection;
      cachedGeoCollection = data;
      return data;
    });
  }
  return loadingPromise;
}

export interface RiverMapQuizQuestion {
  id: string;
  quizKind: 'tap_feature' | 'tributary_parent';
  requiredLayers: DepthLayerId[];
  basinFilter?: RiverBasinId;
  targetFeatureId?: string;
  parentChoices?: Array<{ id: string; labelMr: string; labelEn: string }>;
  correctParentId?: string;
  promptMr: string;
  promptEn: string;
  hintMr: string;
  hintEn: string;
  explainMr: string;
  explainEn: string;
}

export const ENHANCED_MAP_QUIZ_ITEMS: RiverMapQuizQuestion[] = [
  {
    id: 'rgq-karad',
    quizKind: 'tap_feature',
    requiredLayers: ['rivers'],
    basinFilter: 'krishna',
    targetFeatureId: 'sangam-karad',
    promptMr: 'निनावी नकाशावर कृष्णा व कोयना नद्यांचा "प्रीतिसंगम" (कराड) कोठे आहे? निळ्या बिंदूवर टॅप करा.',
    promptEn: 'On the unlabelled river map, tap the blue confluence dot for Krishna–Koyna (Pritisangam, Karad).',
    hintMr: 'सातारा जिल्ह्यात कोयना उत्तरेकडून दक्षिणेस येऊन पूर्वेकडे वळते तेथे.',
    hintEn: 'Satara district where north-south Koyna bends east to join Krishna.',
    explainMr: 'कराड (सातारा) येथे कोयना व कृष्णा नद्यांचा प्रीतिसंगम होतो.',
    explainEn: 'Pritisangam at Karad (Satara) is the confluence of Krishna and Koyna.',
  },
  {
    id: 'rgq-toka',
    quizKind: 'tap_feature',
    requiredLayers: ['rivers'],
    basinFilter: 'godavari',
    targetFeatureId: 'sangam-toka',
    promptMr: 'निनावी नकाशावर गोदावरी व प्रवरा नद्यांचा संगम (टोका / कायगाव) ओळखा आणि निळ्या बिंदूवर टॅप करा.',
    promptEn: 'Identify and tap the unlabelled Godavari–Pravara confluence (Toka) on the map.',
    hintMr: 'अहिल्यानगर–छ. संभाजीनगर सीमेवर, जायकवाडी धरणाच्या पश्चिमेस.',
    hintEn: 'On the Ahilyanagar–Chh. Sambhajinagar border just upstream of Jayakwadi.',
    explainMr: 'प्रवरा (उजव्या तीराची उपनदी) नेवासा तालुक्यातील कायगाव टोका येथे गोदावरीस मिळते.',
    explainEn: 'Pravara (right-bank) meets Godavari at Pravara Sangam / Toka.',
  },
  {
    id: 'rgq-trib-manjra',
    quizKind: 'tributary_parent',
    requiredLayers: ['rivers'],
    targetFeatureId: 'river-manjra',
    parentChoices: [
      { id: 'river-godavari', labelMr: 'गोदावरी (उजवा तीर)', labelEn: 'Godavari (Right Bank)' },
      { id: 'river-krishna', labelMr: 'कृष्णा (डावा तीर)', labelEn: 'Krishna (Left Bank)' },
      { id: 'river-tapi', labelMr: 'तापी (डावा तीर)', labelEn: 'Tapi (Left Bank)' },
      { id: 'river-bhima', labelMr: 'भीमा (उजवा तीर)', labelEn: 'Bhima (Right Bank)' },
    ],
    correctParentId: 'river-godavari',
    promptMr: 'नकाशावर ठळक केलेली "मांजरा" उपनदी कोणत्या मुख्य नदीस जाऊन मिळते?',
    promptEn: 'Which main river does the highlighted tributary "Manjra" join?',
    hintMr: 'ही नदी बालाघाट रांगेत (बीड) उगम पावून लातूर–नांदेडमार्गे पुढे जाते.',
    hintEn: 'Originates on Balaghat hills (Beed) and flows SE via Latur–Nanded.',
    explainMr: 'मांजरा ही गोदावरीची बालाघाटमधून निघणारी प्रमुख उजव्या तीराची उपनदी असून कंदाकुर्ती येथे गोदावरीत मिळते.',
    explainEn: 'Manjra is a major right-bank tributary of Godavari joining at Kandakurthi.',
  },
  {
    id: 'rgq-narsingpur',
    quizKind: 'tap_feature',
    requiredLayers: ['rivers'],
    basinFilter: 'bhima',
    targetFeatureId: 'sangam-narsingpur',
    promptMr: 'निनावी नकाशावर भीमा व नीरा नद्यांचा संगम (नीरा नरसिंगपूर) शोधा आणि टॅप करा.',
    promptEn: 'Locate and tap the unlabelled Bhima–Nira confluence (Nira Narsingpur).',
    hintMr: 'पुणे (इंदापूर) व सोलापूर (माळशिरस) सीमेवर, उजनी धरणाजवळ.',
    hintEn: 'Near Ujani Dam on the Pune–Solapur district border.',
    explainMr: 'नीरा नदी भोर परिसरात उगम पावून नीरा नरसिंगपूर येथे भीमेस उजवीकडून मिळते.',
    explainEn: 'Nira meets Bhima from the right bank at Nira Narsingpur.',
  },
  {
    id: 'rgq-trib-panchganga',
    quizKind: 'tributary_parent',
    requiredLayers: ['rivers'],
    targetFeatureId: 'river-panchganga',
    parentChoices: [
      { id: 'river-bhima', labelMr: 'भीमा नदी', labelEn: 'Bhima River' },
      { id: 'river-krishna', labelMr: 'कृष्णा नदी', labelEn: 'Krishna River' },
      { id: 'river-godavari', labelMr: 'गोदावरी नदी', labelEn: 'Godavari River' },
      { id: 'river-savitri', labelMr: 'सावित्री नदी', labelEn: 'Savitri River' },
    ],
    correctParentId: 'river-krishna',
    promptMr: 'नकाशावर ठळक केलेली "पंचगंगा" उपनदी कोणत्या मुख्य नदीस मिळते?',
    promptEn: 'Which main river does the highlighted tributary "Panchganga" join?',
    hintMr: 'नरसोबाची वाडी (कोल्हापूर) येथे संगम होतो.',
    hintEn: 'Joins at Narsobachi Wadi in Kolhapur district.',
    explainMr: 'कासारी–कुंभी–तुळशी–भोगावती यांपासून तयार होणारी पंचगंगा नरसोबाची वाडी येथे कृष्णेस मिळते.',
    explainEn: 'Panchganga joins the Krishna River at Narsobachi Wadi.',
  },
  {
    id: 'rgq-chaprala',
    quizKind: 'tap_feature',
    requiredLayers: ['rivers'],
    basinFilter: 'wardha_wainganga',
    targetFeatureId: 'sangam-chaprala',
    promptMr: 'वर्धा आणि वैनगंगा नद्या एकत्र येऊन "प्राणहिता" तयार होणारे चपराळा संगम स्थळ नकाशावर निवडा.',
    promptEn: 'Tap the confluence (Chaprala) where Wardha and Wainganga unite to form Pranhita.',
    hintMr: 'गडचिरोली व चंद्रपूर सीमेवर पूर्व विदर्भात.',
    hintEn: 'Eastern Vidarbha on Gadchiroli–Chandrapur border.',
    explainMr: 'चपराळा (गडचिरोली) जवळ वर्धा व वैनगंगा मिळून प्राणहिता बनते जी पुढे सिरोंचा येथे गोदावरीस मिळते.',
    explainEn: 'Wardha and Wainganga unite near Chaprala to become the Pranhita.',
  },
];
