export interface SubjectTopicMeta {
  id: string;
  labelEn: string;
  labelMr: string;
  weightPriority: 'high' | 'medium';
  matchKeywords: string[];
}

export interface SubjectTestBlueprint {
  subject: string;
  labelEn: string;
  labelMr: string;
  fullCount: number;
  officialMinutesPerQuestion: number;
  blueprintNoteEn: string;
  blueprintNoteMr: string;
  topics: SubjectTopicMeta[];
}

/**
 * Official MPSC Combine Group B & C Prelims 7-subject blueprint and topic list
 * derived directly from d:\MPSC notes, handwritten sheets, Rayat Economics, and 60+ Strategy PDF.
 */
export const SUBJECT_TEST_BLUEPRINTS: SubjectTestBlueprint[] = [
  {
    subject: 'History',
    labelEn: 'History (Maharashtra + India)',
    labelMr: 'इतिहास (महाराष्ट्र + भारत)',
    fullCount: 10,
    officialMinutesPerQuestion: 0.6,
    blueprintNoteEn: '10 Qs in Full Paper (~5 Maharashtra + ~5 India)',
    blueprintNoteMr: 'मुख्य पेपरमध्ये १० प्रश्न (~५ महाराष्ट्र + ~५ भारत)',
    topics: [
      {
        id: 'hist-reformers',
        labelEn: 'Social Reformers of Maharashtra',
        labelMr: 'महाराष्ट्रातील समाजसुधारक',
        weightPriority: 'high',
        matchKeywords: ['reformer', 'phule', 'karve', 'shahu', 'ambedkar', 'agarkar', 'gokhale', 'samaj'],
      },
      {
        id: 'hist-1857',
        labelEn: '1857 Revolt & Pre-1857 Uprisings',
        labelMr: '१८५७ चा उठाव व पूर्व बंडे',
        weightPriority: 'high',
        matchKeywords: ['1857', 'uprising', 'revolt', 'ramoshi', 'bhil', 'gadkari', 'satara', 'kolhapur'],
      },
      {
        id: 'hist-labor',
        labelEn: 'Peasant & Labor Movements (Deccan, AITUC)',
        labelMr: 'शेतकरी व कामगार चळवळी (दख्खन, AITUC)',
        weightPriority: 'medium',
        matchKeywords: ['labor', 'peasant', 'deccan', 'riots', 'lokhande', 'aituc'],
      },
      {
        id: 'hist-revolutionary',
        labelEn: 'Revolutionary Movements (MH & India)',
        labelMr: 'क्रांतिकारी चळवळी (महाराष्ट्र व भारत)',
        weightPriority: 'medium',
        matchKeywords: ['revolutionary', 'abhinav bharat', 'chapekar', 'phadke', 'hsra', 'anushilan'],
      },
      {
        id: 'hist-inc-gandhi',
        labelEn: 'INC Sessions, Gandhian Era & Pratisarkar',
        labelMr: 'राष्ट्रीय काँग्रेस, गांधी युग व प्रतिसरकार',
        weightPriority: 'high',
        matchKeywords: ['inc', 'congress', 'gandhi', 'quit india', 'pratisarkar', 'faizpur', 'lahore'],
      },
      {
        id: 'hist-acts-press',
        labelEn: 'British Acts (1773–1935) & Newspapers',
        labelMr: 'ब्रिटिश कायदे (१७७३–१९३५) व वृत्तपत्रे',
        weightPriority: 'medium',
        matchKeywords: ['act', '1935', '1919', '1909', 'newspaper', 'darpan', 'kesari', 'reform'],
      },
    ],
  },
  {
    subject: 'Geography',
    labelEn: 'Geography (Maharashtra + India)',
    labelMr: 'भूगोल (महाराष्ट्र + भारत)',
    fullCount: 10,
    officialMinutesPerQuestion: 0.6,
    blueprintNoteEn: '10 Qs in Full Paper (~6 Maharashtra + ~4 India)',
    blueprintNoteMr: 'मुख्य पेपरमध्ये १० प्रश्न (~६ महाराष्ट्र + ~४ भारत)',
    topics: [
      {
        id: 'geo-rivers',
        labelEn: 'Rivers, Tributaries, Basins & Sangams',
        labelMr: 'नदीप्रणाली, उपनद्या, खोरे व संगम',
        weightPriority: 'high',
        matchKeywords: ['river', 'drainage', 'godavari', 'krishna', 'bhima', 'tapi', 'wardha', 'wainganga', 'sangam'],
      },
      {
        id: 'geo-mountains',
        labelEn: 'Mountain Ranges, Peaks & Ghats',
        labelMr: 'डोंगररांगा, शिखरे व घाट मार्ग',
        weightPriority: 'high',
        matchKeywords: ['sahyadri', 'mountain', 'peak', 'ghat', 'kalsubai', 'satpura', 'physiography'],
      },
      {
        id: 'geo-districts',
        labelEn: 'Districts, Divisions, Borders & Census 2011',
        labelMr: 'जिल्हे, विभाग, सीमा व जनगणना २०११',
        weightPriority: 'high',
        matchKeywords: ['district', 'division', 'border', 'census', 'population', 'sex ratio', 'literacy'],
      },
      {
        id: 'geo-climate',
        labelEn: 'Climate (Köppen), Monsoon & Soils/Crops',
        labelMr: 'हवामान (कोपेन), मान्सून व मृदा/पिके',
        weightPriority: 'medium',
        matchKeywords: ['climate', 'koppen', 'soil', 'rainfall', 'monsoon', 'crop'],
      },
      {
        id: 'geo-minerals',
        labelEn: 'Forests, National Parks, Minerals & Energy',
        labelMr: 'वने, राष्ट्रीय उद्याने, खनिजे व ऊर्जा',
        weightPriority: 'medium',
        matchKeywords: ['mineral', 'coal', 'manganese', 'bauxite', 'park', 'tiger', 'forest', 'dam'],
      },
      {
        id: 'geo-india',
        labelEn: 'India Physiography, Rivers & Passes',
        labelMr: 'भारताचा प्राकृतिक भूगोल, नद्या व खिंडी',
        weightPriority: 'medium',
        matchKeywords: ['india', 'himalaya', 'tropic', 'ist', 'pass'],
      },
    ],
  },
  {
    subject: 'Polity',
    labelEn: 'Polity & Governance',
    labelMr: 'राज्यशास्त्र व ग्रामप्रशासन',
    fullCount: 15,
    officialMinutesPerQuestion: 0.6,
    blueprintNoteEn: '15 Qs in Full Paper (High weight on FR/DPSP, Governor/Legislature & Panchayati Raj)',
    blueprintNoteMr: 'मुख्य पेपरमध्ये १५ प्रश्न (हक्क, मार्गदर्शक तत्त्वे, राज्यपाल व पंचायत राज वर भर)',
    topics: [
      {
        id: 'pol-preamble',
        labelEn: 'Constitution Making, Preamble & Union/States',
        labelMr: 'संविधान निर्मिती, उद्देशिका व संघराज्य',
        weightPriority: 'high',
        matchKeywords: ['preamble', 'constituent', 'union', 'schedule', 'reorganisation'],
      },
      {
        id: 'pol-fr-dpsp',
        labelEn: 'Fundamental Rights, DPSP & Fundamental Duties',
        labelMr: 'मूलभूत हक्क, मार्गदर्शक तत्त्वे व कर्तव्ये',
        weightPriority: 'high',
        matchKeywords: ['fundamental', 'right', 'dpsp', 'duties', 'writ', 'article 32', 'article 21'],
      },
      {
        id: 'pol-panchayat',
        labelEn: 'Panchayati Raj (73rd/74th CAA & MH Acts)',
        labelMr: 'पंचायत राज (७३/७४ वी दुरुस्ती व महाराष्ट्र कायदे)',
        weightPriority: 'high',
        matchKeywords: ['panchayat', 'gram', '73rd', '74th', 'zilla', 'municipal', 'mehta', 'naik'],
      },
      {
        id: 'pol-state-exec',
        labelEn: 'President, Governor, Parliament & State Legislature',
        labelMr: 'राष्ट्रपती, राज्यपाल, संसद व राज्य विधिमंडळ',
        weightPriority: 'high',
        matchKeywords: ['governor', 'president', 'parliament', 'legislature', 'ordinance', 'pardon', 'money bill'],
      },
      {
        id: 'pol-judiciary',
        labelEn: 'Supreme Court, High Court & Lokayukta',
        labelMr: 'सर्वोच्च व उच्च न्यायालय, लोकायुक्त',
        weightPriority: 'medium',
        matchKeywords: ['court', 'judiciary', 'lokayukta', 'lokpal', 'article 226'],
      },
      {
        id: 'pol-bodies',
        labelEn: 'Constitutional & Statutory Bodies (ECI, CAG, NITI)',
        labelMr: 'घटनात्मक व वैधानिक आयोग (ECI, CAG, NITI)',
        weightPriority: 'medium',
        matchKeywords: ['election', 'cag', 'upsc', 'mpsc', 'niti', 'rti', 'commission'],
      },
      {
        id: 'pol-centre-state',
        labelEn: 'Centre-State Relations & Key Amendments',
        labelMr: 'केंद्र-राज्य संबंध व प्रमुख घटनादुरुस्त्या',
        weightPriority: 'medium',
        matchKeywords: ['centre-state', 'sarkaria', 'punchhi', 'amendment', 'emergency', '279a'],
      },
    ],
  },
  {
    subject: 'Economics',
    labelEn: 'Economy & Planning',
    labelMr: 'अर्थशास्त्र व नियोजन',
    fullCount: 15,
    officialMinutesPerQuestion: 0.6,
    blueprintNoteEn: '15 Qs in Full Paper (Public Finance 4-5 Qs, Schemes 2-3 Qs, Poverty & Banking)',
    blueprintNoteMr: 'मुख्य पेपरमध्ये १५ प्रश्न (सार्वजनिक वित्त ४-५, योजना २-३, दारिद्र्य व बँकिंग)',
    topics: [
      {
        id: 'eco-public-finance',
        labelEn: 'Public Finance, Tax Structure, FRBM & Finance Comm.',
        labelMr: 'सार्वजनिक वित्त, कर रचना, FRBM व वित्त आयोग',
        weightPriority: 'high',
        matchKeywords: ['public finance', 'fiscal', 'deficit', 'tax', 'gst', 'frbm', 'finance commission'],
      },
      {
        id: 'eco-schemes',
        labelEn: 'Government Schemes (Union & Maharashtra)',
        labelMr: 'सरकारी योजना (केंद्र व महाराष्ट्र)',
        weightPriority: 'high',
        matchKeywords: ['scheme', 'yojana', 'mgnrega', 'jan dhan', 'fasal bima', 'msme'],
      },
      {
        id: 'eco-poverty',
        labelEn: 'Poverty & Unemployment Committees',
        labelMr: 'दारिद्र्य व बेरोजगारी समित्या',
        weightPriority: 'high',
        matchKeywords: ['poverty', 'tendulkar', 'rangarajan', 'lakdawala', 'alagh', 'unemployment'],
      },
      {
        id: 'eco-indices',
        labelEn: 'Development Indices (HDI, MPI, GHI, WHI)',
        labelMr: 'विकास निर्देशांक (HDI, MPI, GHI, WHI)',
        weightPriority: 'medium',
        matchKeywords: ['hdi', 'mpi', 'index', 'indices', 'ghi', 'hunger', 'happiness'],
      },
      {
        id: 'eco-banking',
        labelEn: 'Banking, Monetary Policy & RBI Tools',
        labelMr: 'बँकिंग, चलनविषयक धोरण व RBI साधने',
        weightPriority: 'high',
        matchKeywords: ['rbi', 'banking', 'mpc', 'repo', 'crr', 'slr', 'rrb', 'narasimham', 'inflation', 'cpi', 'wpi'],
      },
      {
        id: 'eco-national-income',
        labelEn: 'National Income (GDP, GVA, NSO)',
        labelMr: 'राष्ट्रीय उत्पन्न (GDP, GVA, NSO)',
        weightPriority: 'high',
        matchKeywords: ['national income', 'gdp', 'gva', 'gnp', 'nso', 'cso', 'naoroji', 'mahalanobis'],
      },
      {
        id: 'eco-agri-ind',
        labelEn: 'Agriculture, Industry, Trade & Population',
        labelMr: 'कृषी, उद्योग, परकीय व्यापार व लोकसंख्या',
        weightPriority: 'medium',
        matchKeywords: ['agriculture', 'industry', 'trade', 'wto', 'population', 'nabard', 'sidbi', 'fdi'],
      },
    ],
  },
  {
    subject: 'General Science',
    labelEn: 'General Science (Bio, Phy, Chem)',
    labelMr: 'सामान्य विज्ञान (जीव, भौतिक, रसायन)',
    fullCount: 15,
    officialMinutesPerQuestion: 0.6,
    blueprintNoteEn: '15 Qs in Full Paper (Biology ~9 [Zoo 4, Bot 3, Health 2], Chem 3, Physics 3)',
    blueprintNoteMr: 'मुख्य पेपरमध्ये १५ प्रश्न (जीवशास्त्र ~९ [प्राणी ४, वनस्पती ३, आरोग्य २], रसायन ३, भौतिक ३)',
    topics: [
      {
        id: 'sci-zoology',
        labelEn: 'Zoology & Animal Classification (Phyla)',
        labelMr: 'प्राणी वर्गीकरण (Phyla व वैशिष्ट्ये)',
        weightPriority: 'high',
        matchKeywords: ['zoology', 'animal', 'phylum', 'mollusca', 'arthropoda', 'annelida', 'taxonomy', 'whittaker'],
      },
      {
        id: 'sci-botany',
        labelEn: 'Botany, Plant Kingdom, Nutrients & Diseases',
        labelMr: 'वनस्पती वर्गीकरण, पोषकद्रव्ये व रोग',
        weightPriority: 'high',
        matchKeywords: ['botany', 'plant', 'cryptogam', 'bryophyta', 'pteridophyta', 'hormone', 'nitrogen', 'tikka'],
      },
      {
        id: 'sci-health',
        labelEn: 'Human Body Systems, Blood, Vitamins & Pathogens',
        labelMr: 'मानवी शरीरसंस्था, रक्त, जीवनसत्त्वे व रोगजंतू',
        weightPriority: 'high',
        matchKeywords: ['human', 'heart', 'blood', 'vitamin', 'disease', 'malaria', 'virus', 'bacteria', 'nephron'],
      },
      {
        id: 'sci-chemistry',
        labelEn: 'Chemistry: Periodic Table, Atoms, Alloys & pH',
        labelMr: 'रसायनशास्त्र: आवर्तसारणी, अणू, संमिश्रे व pH',
        weightPriority: 'medium',
        matchKeywords: ['chemistry', 'periodic', 'atom', 'alloy', 'acid', 'base', 'ph', 'carbon', 'isotope'],
      },
      {
        id: 'sci-physics',
        labelEn: 'Physics: Light/Optics, Sound, EM Waves & Electricity',
        labelMr: 'भौतिकशास्त्र: प्रकाश, ध्वनी, विद्युतचुंबकीय लहरी व वीज',
        weightPriority: 'medium',
        matchKeywords: ['physics', 'optics', 'lens', 'mirror', 'sound', 'electricity', 'ohm', 'radioactivity', 'spectrum'],
      },
    ],
  },
  {
    subject: 'Math & Reasoning',
    labelEn: 'Maths & Reasoning',
    labelMr: 'गणित व बुद्धिमत्ता चाचणी',
    fullCount: 20,
    officialMinutesPerQuestion: 0.6,
    blueprintNoteEn: '20 Qs in Full Paper (~10 Arithmetic + ~10 Reasoning, Code-verified numericals)',
    blueprintNoteMr: 'मुख्य पेपरमध्ये २० प्रश्न (~१० अंकगणित + ~१० बुद्धिमत्ता, अचूक गणित पडताळणीसह)',
    topics: [
      {
        id: 'math-number-lcm',
        labelEn: 'Number System, Divisibility & LCM–HCF',
        labelMr: 'संख्यापद्धती, विभाज्यता व लसावि-मसावि',
        weightPriority: 'high',
        matchKeywords: ['number', 'divisibility', 'lcm', 'hcf', 'fraction', 'surds'],
      },
      {
        id: 'math-pct-ratio',
        labelEn: 'Percentage, Profit-Loss, Ratio, Average & Age',
        labelMr: 'टक्केवारी, नफा-तोटा, गुणोत्तर, सरासरी व वय',
        weightPriority: 'high',
        matchKeywords: ['percentage', 'profit', 'loss', 'ratio', 'age', 'average'],
      },
      {
        id: 'math-work-speed-si',
        labelEn: 'Time-Work, Speed-Trains, SI–CI & Mensuration',
        labelMr: 'काळ-काम, वेग-रेल्वे, सरळ-चक्रवाढ व्याज व क्षेत्रफळ',
        weightPriority: 'high',
        matchKeywords: ['work', 'speed', 'train', 'interest', 'compound', 'mensuration', 'statistics'],
      },
      {
        id: 'reason-series-coding',
        labelEn: 'Number/Letter Series, Coding & Odd One Out',
        labelMr: 'मालिका, सांकेतिक भाषा व गटात न बसणारे पद',
        weightPriority: 'high',
        matchKeywords: ['series', 'coding', 'odd', 'alphabet', 'missing'],
      },
      {
        id: 'reason-logic',
        labelEn: 'Blood Relations, Directions, Syllogism & Seating',
        labelMr: 'नातेसंबंध, दिशा ज्ञान, तर्क व बैठक व्यवस्था',
        weightPriority: 'medium',
        matchKeywords: ['blood', 'direction', 'syllogism', 'seating', 'venn'],
      },
      {
        id: 'reason-clock-cal',
        labelEn: 'Clock Angle, Calendar & Counting Figures',
        labelMr: 'घड्याळ कोन, दिनदर्शिका व आकृती मोजणी',
        weightPriority: 'medium',
        matchKeywords: ['clock', 'calendar', 'counting', 'triangle', 'angle'],
      },
    ],
  },
  {
    subject: 'Current Affairs',
    labelEn: 'Current Affairs (Last 12–18 Months)',
    labelMr: 'चालू घडामोडी (मागील १२–१८ महिने)',
    fullCount: 15,
    officialMinutesPerQuestion: 0.6,
    blueprintNoteEn: '15 Qs in Full Paper (Awards, Sports, Appointments, Schemes, Indices, Defence & Space)',
    blueprintNoteMr: 'मुख्य पेपरमध्ये १५ प्रश्न (पुरस्कार, क्रीडा, नेमणुका, योजना, निर्देशांक, संरक्षण व अंतराळ)',
    topics: [
      {
        id: 'ca-schemes-econ',
        labelEn: 'Schemes, Policies, State Updates & Budgets',
        labelMr: 'शासकीय योजना, धोरणे, राज्य घडामोडी व अर्थसंकल्प',
        weightPriority: 'high',
        matchKeywords: ['scheme', 'budget', 'goa', 'maharashtra', 'gst', 'commission', 'msme', 'cbam'],
      },
      {
        id: 'ca-awards-sports',
        labelEn: 'Awards, Honours, Literature & Sports',
        labelMr: 'पुरस्कार, सन्मान, साहित्य व क्रीडा',
        weightPriority: 'high',
        matchKeywords: ['award', 'padma', 'nobel', 'booker', 'sahitya', 'cricket', 'chess', 'sport'],
      },
      {
        id: 'ca-appoint-obit',
        labelEn: 'Key Appointments, Committees & Obituaries',
        labelMr: 'प्रमुख नेमणुका, समित्या व निधनवार्ता',
        weightPriority: 'high',
        matchKeywords: ['appointment', 'commission', 'chair', 'obituary', 'pay commission'],
      },
      {
        id: 'ca-defence-space',
        labelEn: 'Defence, Missiles & Space (ISRO / NISAR / Axiom)',
        labelMr: 'संरक्षण, क्षेपणास्त्रे व अंतराळ मोहिमा (ISRO)',
        weightPriority: 'high',
        matchKeywords: ['isro', 'space', 'nisar', 'axiom', 'defence', 'missile', 'ins', 'pinaka', 'icgs'],
      },
      {
        id: 'ca-indices-env',
        labelEn: 'Global Indices, Environment & Summits',
        labelMr: 'जागतिक निर्देशांक, पर्यावरण व परिषदा',
        weightPriority: 'medium',
        matchKeywords: ['index', 'climate', 'environment', 'summit', 'cop', 'ai'],
      },
    ],
  },
];

export function getSubjectBlueprint(subject: string): SubjectTestBlueprint {
  const clean = subject.trim().toLowerCase();
  return (
    SUBJECT_TEST_BLUEPRINTS.find(
      (b) =>
        b.subject.toLowerCase() === clean ||
        (clean === 'economy' && b.subject === 'Economics') ||
        (clean === 'maths and reasoning' && b.subject === 'Math & Reasoning')
    ) ?? SUBJECT_TEST_BLUEPRINTS[0]
  );
}

export function scaleSubjectTestMinutes(questionCount: number): number {
  return Math.max(1, Math.round(questionCount * 0.6));
}
