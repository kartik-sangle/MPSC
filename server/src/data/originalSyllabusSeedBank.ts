import type { McqQuestion, QuestionArchetype } from '../types.js';

export type OriginalSeedQuestion = Omit<McqQuestion, 'id' | 'questionNumber' | 'questionType'> & {
  questionType: QuestionArchetype;
  difficultyBand: 'easy' | 'medium' | 'hard';
  aliases?: string[];
};

/**
 * Brand-new, original bilingual MPSC Practice Questions freshly authored from
 * syllabus blueprints and verified notes (strict Devanagari Marathi validated).
 */
export const ORIGINAL_SYLLABUS_SEED_BANK: OriginalSeedQuestion[] = [
  {
    "subject": "History",
    "subSubject": "Maharashtra",
    "topic": "Social Reformers of Maharashtra",
    "questionType": "match_the_pairs",
    "difficultyBand": "medium",
    "sourceFile": "photo_2026-09-29_18-49-18.jpg / 60+ Strategy.pdf",
    "sourcePage": "Handwritten History Note #1 & Strategy p.25",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Match the following social reform institutions of Maharashtra with their principal founders:\nA. Seva Sadan (1909)\nB. Depressed Classes Mission (1906)\nC. Servants of India Society (1905)\nD. Vidhava Vivahottejak Mandali (1893)\n1. Maharshi Dhondo Keshav Karve  2. Gopal Krishna Gokhale  3. Maharshi Vitthal Ramji Shinde  4. Ramabai Ranade",
      "mr": "महाराष्ट्रातील समाजसुधारणा संस्था आणि त्यांचे संस्थापक यांच्या योग्य जोड्या लावा:\nअ. सेवा सदन (१९०९)\nब. डिप्रेस्ड क्लासेस मिशन (१९०६)\nक. भारत सेवक समाज (१९०५)\nड. विधवा विवाहोत्तेजक मंडळी (१८९३)\n१. महर्षी धोंडो केशव कर्वे  २. गोपाळ कृष्ण गोखले  ३. महर्षी विठ्ठल रामजी शिंदे  ४. रमाबाई रानडे"
    },
    "options": {
      "en": [
        "A-4, B-3, C-2, D-1",
        "A-3, B-4, C-2, D-1",
        "A-4, B-2, C-3, D-1",
        "A-1, B-3, C-2, D-4"
      ],
      "mr": [
        "अ-४, ब-३, क-२, ड-१",
        "अ-३, ब-४, क-२, ड-१",
        "अ-४, ब-२, क-३, ड-१",
        "अ-१, ब-३, क-२, ड-४"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Ramabai Ranade co-founded Pune Seva Sadan (1909); Maharshi V. R. Shinde founded the Depressed Classes Mission (1906) in Mumbai; Gopal Krishna Gokhale established Servants of India Society (1905) in Pune; Maharshi D. K. Karve started Vidhava Vivahottejak Mandali (1893) at Wardha/Pune.",
      "mr": "रमाबाई रानडे यांनी पुणे सेवा सदन (१९०९), महर्षी वि. रा. शिंदे यांनी डिप्रेस्ड क्लासेस मिशन (१९०६), गोपाळ कृष्ण गोखले यांनी भारत सेवक समाज (१९०५), तर महर्षी धों. के. कर्वे यांनी विधवा विवाहोत्तेजक मंडळी (१८९३) ची स्थापना केली."
    }
  },
  {
    "subject": "History",
    "subSubject": "India",
    "topic": "Moderate & Extremist Phase (INC)",
    "questionType": "chronological_or_spatial_order",
    "difficultyBand": "hard",
    "sourceFile": "60+ Strategy.pdf",
    "sourcePage": "Strategy p.22-25",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Arrange the following landmarks of the Indian National Movement in correct chronological order:\nA. Formation of Home Rule League by Lokmanya Tilak\nB. Surat Split between Moderates and Extremists\nC. Lucknow Pact between Congress and Muslim League\nD. Partition of Bengal implemented",
      "mr": "भारतीय राष्ट्रीय चळवळीतील खालील ऐतिहासिक घटनांचा योग्य कालानुक्रम लावा:\nअ. लोकमान्य टिळकांनी होमरूल लीगची स्थापना करणे\nब. मवाळ आणि जहाल यांच्यातील सुरत फूट\nक. काँग्रेस आणि मुस्लिम लीग यांच्यातील लखनौ करार\nड. बंगालची फाळणी अंमलात आणणे"
    },
    "options": {
      "en": [
        "D, B, A, C",
        "B, D, A, C",
        "D, B, C, A",
        "B, D, C, A"
      ],
      "mr": [
        "ड, ब, अ, क",
        "ब, ड, अ, क",
        "ड, ब, क, अ",
        "ब, ड, क, अ"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Bengal Partition took effect on 16 Oct 1905 (D), Surat Split occurred in Dec 1907 (B), Tilak launched Indian Home Rule League at Belgaum in April 1916 (A), and the Lucknow Pact was concluded in Dec 1916 (C).",
      "mr": "बंगालची फाळणी १६ ऑक्टोबर १९०५ (ड), सुरत फूट डिसेंबर १९०७ (ब), टिळकांची होमरूल लीग स्थापना एप्रिल १९१६ (अ) आणि लखनौ करार डिसेंबर १९१६ (क) रोजी झाला."
    }
  },
  {
    "subject": "Geography",
    "subSubject": "Maharashtra",
    "topic": "Physiography, Mountain Peaks & Ghats",
    "questionType": "incorrect_statement_or_pair",
    "difficultyBand": "medium",
    "sourceFile": "photo_2026-09-29_18-49-18.jpg / 60+ Strategy.pdf",
    "sourcePage": "Handwritten Geography #1-2 & Strategy p.19-20",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Identify the INCORRECT pair of Mountain Ghat Pass and the route/cities it connects in Maharashtra:",
      "mr": "महाराष्ट्रातील घाट मार्ग आणि त्यांनी जोडलेली शहरे/मार्ग यांची अयोग्य जोडी ओळखा:"
    },
    "options": {
      "en": [
        "Kasara (Thal) Ghat — Mumbai to Nashik",
        "Bhor (Khandala) Ghat — Mumbai to Pune",
        "Kumbharli Ghat — Karad to Chiplun",
        "Amboli Ghat — Pune to Satara"
      ],
      "mr": [
        "कसारा (थळ) घाट — मुंबई ते नाशिक",
        "भोर (खंडाळा) घाट — मुंबई ते पुणे",
        "कुंभार्ली घाट — कराड ते चिपळूण",
        "आंबोली घाट — पुणे ते सातारा"
      ]
    },
    "correctOptionIndex": 3,
    "explanation": {
      "en": "Amboli Ghat connects Kolhapur to Sawantwadi/Vengurla (Sindhudurg). Pune to Satara crosses Khambatki Ghat.",
      "mr": "आंबोली घाट कोल्हापूर ते सावंतवाडी/वेंगुर्ला (सिंधुदुर्ग) यांना जोडतो. पुणे ते सातारा मार्गावर खंबाटकी घाट लागतो."
    }
  },
  {
    "subject": "Geography",
    "subSubject": "India",
    "topic": "Indian Drainage & Soils",
    "questionType": "odd_one_out",
    "difficultyBand": "easy",
    "sourceFile": "60+ Strategy.pdf",
    "sourcePage": "Strategy p.18-21",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Which among the following Peninsular Indian rivers is the ODD one out in terms of drainage direction (westward vs eastward)?",
      "mr": "प्रवाह दिशेच्या दृष्टीने (पश्चिमवाहिनी विरुद्ध पूर्ववाहिनी) खालीलपैकी गटात न बसणारी द्वीपकल्पीय नदी कोणती?"
    },
    "options": {
      "en": [
        "Narmada",
        "Tapi",
        "Mahi",
        "Mahanadi"
      ],
      "mr": [
        "नर्मदा",
        "तापी",
        "माही",
        "महानदी"
      ]
    },
    "correctOptionIndex": 3,
    "explanation": {
      "en": "Narmada, Tapi, and Mahi flow westward into the Arabian Sea forming estuaries, whereas Mahanadi flows eastward through Chhattisgarh and Odisha into the Bay of Bengal.",
      "mr": "नर्मदा, तापी आणि माही या पश्चिमवाहिनी नद्या अरबी समुद्राला मिळतात, तर महानदी ही पूर्ववाहिनी नदी बंगालच्या उपसागराला मिळते."
    }
  },
  {
    "subject": "Polity",
    "topic": "Parliament & State Legislature Articles",
    "questionType": "multi_statement_ab",
    "difficultyBand": "medium",
    "sourceFile": "कलमे.pdf / photo_2026-09-30_15-50-30.jpg",
    "sourcePage": "Articles PDF p.6-14 & Handwritten Polity #3",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Consider the following constitutional provisions:\nA. Article 213 empowers the Governor to promulgate Ordinances when the State Legislature is not in session.\nB. Under Article 161, the Governor can pardon a death sentence awarded under Union or State law.\nWhich statement(s) is/are correct?",
      "mr": "खालील घटनात्मक तरतुदी विचारात घ्या:\nअ. अनुच्छेद २१३ अन्वये राज्य विधिमंडळाचे अधिवेशन सुरू नसताना राज्यपालांना अध्यादेश काढण्याचा अधिकार आहे.\nब. अनुच्छेद १६१ अन्वये राज्यपाल केंद्र किंवा राज्य कायद्यानुसार दिलेली फाशीची शिक्षा माफ करू शकतात.\nवरीलपैकी कोणते विधान/विधाने बरोबर आहेत?"
    },
    "options": {
      "en": [
        "Only A",
        "Only B",
        "Both A and B",
        "Neither A nor B"
      ],
      "mr": [
        "फक्त अ",
        "फक्त ब",
        "अ आणि ब दोन्ही",
        "अ आणि ब दोन्हीही नाही"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Statement A is correct (Governor Ordinance: Art 213; President: Art 123). Statement B is wrong: only the President under Article 72 can pardon a death sentence completely or commute court-martial sentences.",
      "mr": "विधान अ बरोबर आहे (राज्यपालांचा अध्यादेश: अनुच्छेद २१३). विधान ब चूक आहे कारण अनुच्छेद ७२ नुसार केवळ राष्ट्रपतीच मृत्युदंडाची शिक्षा पूर्णपणे माफ करू शकतात."
    }
  },
  {
    "subject": "Polity",
    "topic": "73rd & 74th Amendments & Panchayati Raj",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "photo_2026-09-30_15-50-30.jpg",
    "sourcePage": "Handwritten Polity #6 & Articles PDF",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Which Committee appointed by the Government of Maharashtra laid the foundation for the three-tier Panchayati Raj structure in the state?",
      "mr": "महाराष्ट्र शासनाने नेमलेल्या कोणत्या समितीच्या शिफारसीवरून राज्यात त्रिस्तरीय पंचायतराज व्यवस्थेची पायाभरणी झाली?"
    },
    "options": {
      "en": [
        "Vasantrao Naik Committee (1960)",
        "Bongirwar Committee (1970)",
        "L. N. Bongirwar Committee",
        "P. B. Patil Committee (1984)"
      ],
      "mr": [
        "वसंतराव नाईक समिती (१९६०)",
        "बोंगिरवार समिती (१९७०)",
        "ल. ना. बोंगिरवार समिती",
        "पी. बी. पाटील समिती (१९८४)"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "The Vasantrao Naik Committee (1960) recommended making the Zilla Parishad the strongest tier, leading to the Maharashtra Zilla Parishads and Panchayat Samitis Act, 1961 (enforced 1 May 1962).",
      "mr": "वसंतराव नाईक समितीने (१९६०) जिल्हा परिषद हा सर्वात सक्षम स्तर ठेवण्याची शिफारस केली; त्यानुसार १ मे १९६२ पासून महाराष्ट्रात पंचायतराज सुरू झाले."
    }
  },
  {
    "subject": "Economics",
    "topic": "Public Finance, Budget & Deficits",
    "questionType": "multi_statement_ab",
    "difficultyBand": "medium",
    "sourceFile": "5_6338972971247347056.pdf / 60+ Strategy.pdf",
    "sourcePage": "Rayat Economics p.5 & Strategy p.13",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Consider the following budgetary relationships:\nA. Primary Deficit equals Fiscal Deficit minus Interest Payments.\nB. Revenue Deficit occurs when Capital Expenditure exceeds Capital Receipts.\nWhich of the above is/are correct?",
      "mr": "अर्थसंकल्पीय तुटींबाबत खालील विधाने विचारात घ्या:\nअ. प्राथमिक तूट म्हणजेच राजकोषीय तूट वजा व्याज देणी होय.\nब. भांडवली खर्च भांडवली जमेपेक्षा जास्त झाल्यास महसुली तूट निर्माण होते.\nवरीलपैकी कोणते विधान/विधाने बरोबर आहेत?"
    },
    "options": {
      "en": [
        "Only A",
        "Only B",
        "Both A and B",
        "Neither A nor B"
      ],
      "mr": [
        "फक्त अ",
        "फक्त ब",
        "अ आणि ब दोन्ही",
        "अ आणि ब दोन्हीही नाही"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Primary Deficit = Fiscal Deficit - Interest Payments (Statement A is right). Revenue Deficit = Revenue Expenditure - Revenue Receipts, not capital items (Statement B is wrong).",
      "mr": "प्राथमिक तूट = राजकोषीय तूट - व्याज देणी (विधान अ बरोबर). महसुली तूट ही महसुली खर्च व महसुली जमा यांतील फरक असते, भांडवली खात्याशी तिचा संबंध नसतो (विधान ब चूक)."
    }
  },
  {
    "subject": "Economics",
    "topic": "GST 2.0, Finance Commission & Taxation",
    "questionType": "multi_statement_ab",
    "difficultyBand": "hard",
    "sourceFile": "5_6338972971247347056.pdf",
    "sourcePage": "Rayat Economics p.6-8",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Evaluate the following statements regarding Union Finance Commissions and Tax Reforms in India:\nA. Dr. Arvind Panagariya was appointed Chairman of the 16th Finance Commission for the award period 2026–2031.\nB. The 15th Finance Commission recommended a vertical devolution of 45% of divisible central taxes to states.\nWhich statement(s) is/are correct?",
      "mr": "भारतातील केंद्रीय वित्त आयोग आणि कर सुधारणांबाबत खालील विधाने तपासा:\nअ. २०२६–२०३१ कालावधीसाठी १६ व्या वित्त आयोगाचे अध्यक्ष म्हणून डॉ. अरविंद पनगडिया यांची नियुक्ती करण्यात आली.\nब. १५ व्या वित्त आयोगाने केंद्राच्या विभाज्य कर उत्पन्नातून राज्यांना ४५% उभा वाटा देण्याची शिफारस केली होती.\nवरीलपैकी कोणते विधान/विधाने बरोबर आहेत?"
    },
    "options": {
      "en": [
        "Only A",
        "Only B",
        "Both A and B",
        "Neither A nor B"
      ],
      "mr": [
        "फक्त अ",
        "फक्त ब",
        "अ आणि ब दोन्ही",
        "अ आणि ब दोन्हीही नाही"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "16th FC (constituted 31 Dec 2023) is chaired by Dr. Arvind Panagariya for 2026–31 (A is right). The 15th FC recommended 41% devolution (adjusted from 14th FC’s 42% after J&K became UTs), NOT 45% (B is wrong).",
      "mr": "१६ व्या वित्त आयोगाचे अध्यक्ष डॉ. अरविंद पनगडिया आहेत (अ बरोबर). १५ व्या वित्त आयोगाने राज्यांना ४१% वाटा सुचवला होता (४२% वरून जम्मू-काश्मीर केंद्रशासित प्रदेशामुळे ४१% केला), ४५% नव्हे (ब चूक)."
    }
  },
  {
    "subject": "General Science",
    "subSubject": "Biology-Zoology",
    "topic": "Animal Kingdom & Cell Biology",
    "questionType": "incorrect_statement_or_pair",
    "difficultyBand": "medium",
    "sourceFile": "Biology Class Notes.pdf / 60+ Strategy.pdf",
    "sourcePage": "Biology Notes p.2-6 & Strategy p.26",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Which of the following pairs of Animal Phylum and its characteristic excretory/locomotory feature is INCORRECTLY matched?",
      "mr": "प्राणी संघ आणि त्यांचे वैशिष्ट्यपूर्ण अवयव यांची खालीलपैकी अयोग्य जोडी कोणती?"
    },
    "options": {
      "en": [
        "Porifera — Canal system with choanocytes",
        "Platyhelminthes — Flame cells for osmoregulation",
        "Annelida — Nephridia for excretion",
        "Arthropoda — Water vascular system with tube feet"
      ],
      "mr": [
        "सछिद्र प्राणी संघ — कोॲनोसाइट्सयुक्त नलिका संस्था",
        "चपटे कृमी संघ — ज्योत पेशी",
        "वलयी प्राणी संघ — नेफ्रिडिया उत्सर्जन अवयव",
        "संधिपाद प्राणी संघ — नलिकापादासह जलवाहिनी संस्था"
      ]
    },
    "correctOptionIndex": 3,
    "explanation": {
      "en": "Water vascular system with tube feet is the hallmark feature of Phylum Echinodermata (e.g., Starfish), whereas Arthropoda use Malpighian tubules / green glands for excretion.",
      "mr": "नलिकापादासह जलवाहिनी संस्था हे कंटकचर्मी (उदा. तारामासा) संघाचे वैशिष्ट्य आहे, संधिपाद प्राण्यांचे नाही (त्यांच्यात माल्पिजियन नलिका असतात)."
    }
  },
  {
    "subject": "General Science",
    "subSubject": "Biology-Botany",
    "topic": "Plant Tissues & Photosynthesis",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "Biology Class Notes.pdf",
    "sourcePage": "Biology Notes p.7-9",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "During light-dependent reactions of photosynthesis, which metal ion sits at the core of the chlorophyll porphyrin ring and aids light absorption?",
      "mr": "प्रकाशसंश्लेषण प्रक्रियेत हरितद्रव्याच्या (क्लोरोफिल) रचनेच्या केंद्रस्थानी कोणते मूलद्रव्य असते?"
    },
    "options": {
      "en": [
        "Iron (Fe)",
        "Magnesium (Mg)",
        "Potassium (K)",
        "Zinc (Zn)"
      ],
      "mr": [
        "लोह (Fe)",
        "मॅग्नेशियम (Mg)",
        "पोटॅशियम (K)",
        "जस्त (Zn)"
      ]
    },
    "correctOptionIndex": 1,
    "explanation": {
      "en": "Magnesium (Mg) forms the central atom of the chlorophyll molecule. Iron is central to haemoglobin/cytochromes, whereas Mg deficiency causes interveinal chlorosis in older leaves.",
      "mr": "हरितद्रव्य (क्लोरोफिल) रेणूच्या केंद्रस्थानी मॅग्नेशियम (Mg) अणू असतो; हिमोग्लोबिनच्या केंद्रस्थानी लोह असते."
    }
  },
  {
    "subject": "General Science",
    "subSubject": "Biology-Health",
    "topic": "Human Diseases & Vitamins",
    "questionType": "match_the_pairs",
    "difficultyBand": "medium",
    "sourceFile": "Biology Class Notes.pdf / photo_2026-10-02_19-09-55.jpg",
    "sourcePage": "Biology Notes p.11-12 & Handwritten Science",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Match the Deficiency Vitamin with its Chemical Name:\nA. Vitamin B1  B. Vitamin B12  C. Vitamin C  D. Vitamin E\n1. Tocopherol  2. Ascorbic acid  3. Cyanocobalamin  4. Thiamine",
      "mr": "जीवनसत्त्वे आणि त्यांची रासायनिक नावे यांच्या योग्य जोड्या लावा:\nअ. जीवनसत्त्व ब१  ब. जीवनसत्त्व ब१२  क. जीवनसत्त्व क  ड. जीवनसत्त्व इ\n१. टोकोफेरॉल  २. ॲस्कॉर्बिक आम्ल  ३. सायनोकोबालामिन  ४. थायमिन"
    },
    "options": {
      "en": [
        "A-4, B-3, C-2, D-1",
        "A-3, B-4, C-2, D-1",
        "A-4, B-2, C-3, D-1",
        "A-1, B-3, C-2, D-4"
      ],
      "mr": [
        "अ-४, ब-३, क-२, ड-१",
        "अ-३, ब-४, क-२, ड-१",
        "अ-४, ब-२, क-३, ड-१",
        "अ-१, ब-३, क-२, ड-४"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "B1 = Thiamine (Beriberi), B12 = Cyanocobalamin (cobalt-containing, Pernicious anaemia), C = Ascorbic acid (Scurvy), E = Tocopherol (antioxidant / fertility).",
      "mr": "ब१ = थायमिन, ब१२ = सायनोकोबालामिन (कोबाल्टयुक्त), क = ॲस्कॉर्बिक आम्ल आणि इ = टोकोफेरॉल अशी अचूक रासायनिक नावे आहेत."
    }
  },
  {
    "subject": "General Science",
    "subSubject": "Physics",
    "topic": "Electricity, Sound & EM Waves",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "photo_2026-10-02_19-09-55.jpg / 60+ Strategy.pdf",
    "sourcePage": "Handwritten Physics & Strategy p.27",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "If three resistors of 6 ohms each are connected in parallel across a constant voltage source, what is their equivalent total resistance?",
      "mr": "प्रत्येकी ६ ओहम रोध असलेले तीन रोधक समांतर जोडणीत जोडल्यास त्यांचा एकूण समतुल्य रोध किती ओहम असेल?"
    },
    "options": {
      "en": [
        "18 ohms",
        "6 ohms",
        "3 ohms",
        "2 ohms"
      ],
      "mr": [
        "१८ ओहम",
        "६ ओहम",
        "३ ओहम",
        "२ ओहम"
      ]
    },
    "correctOptionIndex": 3,
    "explanation": {
      "en": "In parallel combination, 1/R_eq = 1/6 + 1/6 + 1/6 = 3/6 = 1/2, so R_eq = 2 ohms (in series it would be 18 ohms).",
      "mr": "समांतर जोडणीत 1/R = 1/6 + 1/6 + 1/6 = 3/6 = 1/2 म्हणून एकूण समतुल्य रोध R = २ ओहम मिळतो."
    }
  },
  {
    "subject": "General Science",
    "subSubject": "Chemistry",
    "topic": "Periodic Table, Acids-Bases & Isotopes",
    "questionType": "odd_one_out",
    "difficultyBand": "easy",
    "sourceFile": "photo_2026-10-02_19-09-55.jpg",
    "sourcePage": "Handwritten Science Chemistry & Strategy p.27",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Which of the following is the ODD one out based on acidic vs basic aqueous pH (< 7 vs > 7)?",
      "mr": "जलीय द्रावणाच्या सामू मूल्याच्या (आम्लारी > ७ विरुद्ध आम्लधर्मी < ७) आधारे गटात न बसणारा पर्याय ओळखा:"
    },
    "options": {
      "en": [
        "Lemon juice",
        "Vinegar",
        "Gastric juice",
        "Milk of Magnesia"
      ],
      "mr": [
        "लिंबाचा रस",
        "व्हिनेगर",
        "जठर रस",
        "मिल्क ऑफ मॅग्नेशिया"
      ]
    },
    "correctOptionIndex": 3,
    "explanation": {
      "en": "Lemon juice (~2.2), vinegar (~3.0), and gastric juice (~1.5) are acidic (pH < 7), whereas Milk of Magnesia [Mg(OH)2, pH ~10.5] is a basic antacid.",
      "mr": "लिंबाचा रस, व्हिनेगर आणि जठर रस हे आम्लधर्मी (pH < ७) आहेत, तर मिल्क ऑफ मॅग्नेशिया [Mg(OH)2, pH ~१०.५] हे आम्लारीधर्मी प्रतिआम्ल आहे."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Arithmetic",
    "topic": "Simple Interest & Rate Formula",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Maths Syllabus (#15 SI/CI)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "Find the simple interest earned on Rs. 5000 invested at 8% per annum for 3 years.",
      "mr": "५००० रुपये मुदलावर द.सा.द.शे. ८% दराने ३ वर्षांसाठी होणारे सरळव्याज किती रुपये असेल?"
    },
    "options": {
      "en": [
        "Rs. 1200",
        "Rs. 1000",
        "Rs. 1400",
        "Rs. 1250"
      ],
      "mr": [
        "१२०० रुपये",
        "१००० रुपये",
        "१४०० रुपये",
        "१२५० रुपये"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "SI = (P x R x T) / 100 = (5000 x 8 x 3) / 100 = 1200.",
      "mr": "सरळव्याज = (मुद्दल x दर x काळ) / १०० = (५००० x ८ x ३) / १०० = १२०० रुपये."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Reasoning",
    "topic": "Clock Angle Problem",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Reasoning Syllabus (#10 Clock)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "What is the angle between the hour hand and the minute hand of a clock at 4:20?",
      "mr": "घड्याळात ४ वाजून २० मिनिटांनी तास काटा आणि मिनिट काटा यांच्यात किती अंशाचा कोन होईल?"
    },
    "options": {
      "en": [
        "0 degrees",
        "10 degrees",
        "20 degrees",
        "15 degrees"
      ],
      "mr": [
        "० अंश",
        "१० अंश",
        "२० अंश",
        "१५ अंश"
      ]
    },
    "correctOptionIndex": 1,
    "explanation": {
      "en": "Using |30H - (11/2)M| with H = 4, M = 20: |30(4) - 5.5(20)| = |120 - 110| = 10 degrees.",
      "mr": "सूत्र |30H - (11/2)M| वापरून (H=4, M=20): |30(4) - 110| = |120 - 110| = १० अंश."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Reasoning",
    "topic": "Number Series Missing Term",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Reasoning Syllabus (#12 Number Series)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "Find the missing number in the series: 5, 11, 21, 35, 53, ?",
      "mr": "खालील संख्यामालिकेत प्रश्नचिन्हाच्या जागी कोणती संख्या येईल: 5, 11, 21, 35, 53, ?"
    },
    "options": {
      "en": [
        "71",
        "73",
        "75",
        "79"
      ],
      "mr": [
        "७१",
        "७३",
        "७५",
        "७९"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "First differences are 6, 10, 14, 18 (constant 2nd difference +4). Next difference is 22 -> 53 + 22 = 75.",
      "mr": "संख्यांमधील फरक अनुक्रमे ६, १०, १४, १८ (द्वितीय फरक +४ स्थिर) असा आहे. पुढचा फरक २२ असल्याने ५३ + २२ = ७५."
    }
  },
  {
    "subject": "Current Affairs",
    "topic": "Indian States & Administrative Reorganization",
    "questionType": "multi_statement_ab",
    "difficultyBand": "medium",
    "sourceFile": "Day 01 - विस्तृत विश्लेषण (2).pdf",
    "sourcePage": "Day 01 Analysis p.14-15",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Consider the following statements regarding Goa’s newly notified third district \"Kushavati\" (31 December 2025):\nA. Its headquarters was declared at Quepem.\nB. It comprises Dharbandora, Sanguem, Quepem, and Canacona talukas.\nWhich statement(s) is/are correct?",
      "mr": "गोवा राज्यातील नवनिर्मित तिसऱ्या \"कुशावती\" जिल्ह्याबाबत (३१ डिसेंबर २०२५) खालील विधाने विचारात घ्या:\nअ. या जिल्ह्याचे मुख्यालय केपे येथे निश्चित करण्यात आले.\nब. यामध्ये धारबांदोडा, सांगुएम, केपे आणि काणकोण या चार तालुक्यांचा समावेश आहे.\nवरीलपैकी कोणते विधान/विधाने बरोबर आहेत?"
    },
    "options": {
      "en": [
        "Only A",
        "Only B",
        "Both A and B",
        "Neither A nor B"
      ],
      "mr": [
        "फक्त अ",
        "फक्त ब",
        "अ आणि ब दोन्ही",
        "अ आणि ब दोन्हीही नाही"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "Both statements are accurate: Goa notified Kushavati as its third district on 31 Dec 2025 with headquarters at Quepem and 4 southern interior talukas.",
      "mr": "दोन्ही विधाने बरोबर आहेत: ३१ डिसेंबर २०२५ रोजी गोव्याने केपे मुख्यालयासह चार तालुक्यांचा समावेश असलेला कुशावती हा तिसरा जिल्हा जाहीर केला."
    }
  },
  {
    "subject": "Current Affairs",
    "topic": "Environment, Trade & Climate Policies",
    "questionType": "direct_factual",
    "difficultyBand": "hard",
    "sourceFile": "Day 01 - विस्तृत विश्लेषण (2).pdf",
    "sourcePage": "Day 01 Analysis p.1-3",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Starting 1 January 2026, which European Union regulatory mechanism moved into its definitive phase to address \"carbon leakage\" on high-emission imports like steel, cement, and aluminium?",
      "mr": "१ जानेवारी २०२६ पासून पोलाद, सिमेंट आणि ॲल्युमिनियम यांसारख्या उच्च-उत्सर्जन आयातीवरील \"कार्बन गळती\" रोखण्यासाठी युरोपियन युनियनची कोणती यंत्रणा अंतिम टप्प्यात लागू झाली?"
    },
    "options": {
      "en": [
        "Carbon Border Adjustment Mechanism (CBAM)",
        "Global Methane Pledge Protocol",
        "Bonn Climate Mitigation Fund",
        "Basel Transboundary Carbon Pact"
      ],
      "mr": [
        "कार्बन बॉर्डर ॲडजस्टमेंट मेकॅनिझम (CBAM)",
        "ग्लोबल मिथेन प्लेज प्रोटोकॉल",
        "बॉन हवामान निवारण निधी",
        "बासेल सीमापार कार्बन करार"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "The EU Carbon Border Adjustment Mechanism (CBAM) ran in transitional reporting mode from Oct 2023 to Dec 2025 and entered its definitive phase on 1 Jan 2026.",
      "mr": "युरोपियन युनियनची CBAM प्रणाली ऑक्टोबर २०२३ ते डिसेंबर २०२५ संक्रमण टप्प्यानंतर १ जानेवारी २०२६ पासून पूर्णपणे लागू झाली."
    }
  },
  {
    "subject": "Polity",
    "topic": "Constitutional Bodies & Officers",
    "questionType": "incorrect_statement_or_pair",
    "difficultyBand": "medium",
    "sourceFile": "कलमे.pdf / photo_2026-09-30_15-50-30.jpg",
    "sourcePage": "Articles PDF p.8-15 & Handwritten Polity #4",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Identify the INCORRECT pair of Constitutional Body/Office and its governing Article of the Constitution of India:",
      "mr": "भारतीय संविधानातील घटनात्मक संस्था/पदे आणि संबंधित अनुच्छेद यांची अयोग्य जोडी ओळखा:"
    },
    "options": {
      "en": [
        "Comptroller and Auditor General (CAG) — Article 148",
        "Attorney General of India — Article 76",
        "Inter-State Council — Article 263",
        "Finance Commission of India — Article 324"
      ],
      "mr": [
        "भारताचे नियंत्रक व महालेखापरीक्षक (CAG) — अनुच्छेद १४८",
        "भारताचे महान्यायवादी — अनुच्छेद ७६",
        "आंतरराज्य परिषद — अनुच्छेद २६३",
        "भारतीय वित्त आयोग — अनुच्छेद ३२४"
      ]
    },
    "correctOptionIndex": 3,
    "explanation": {
      "en": "Finance Commission is constituted under Article 280, whereas Article 324 establishes the Election Commission of India.",
      "mr": "भारतीय वित्त आयोगाची तरतूद अनुच्छेद २८० अंतर्गत आहे; अनुच्छेद ३२४ भारतीय निवडणूक आयोगाशी संबंधित आहे."
    }
  },
  {
    "subject": "Polity",
    "topic": "Fundamental Duties & Amendments",
    "questionType": "multi_statement_ab",
    "difficultyBand": "easy",
    "sourceFile": "photo_2026-09-30_15-50-30.jpg / 60+ Strategy.pdf",
    "sourcePage": "Handwritten Polity #1 & Strategy p.15",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Consider the following statements about Fundamental Duties (Part IV-A):\nA. Ten Fundamental Duties were initially inserted by the 42nd Constitutional Amendment Act, 1976 based on the Swaran Singh Committee.\nB. The 11th Fundamental Duty (education of children aged 6–14) was added by the 86th Amendment Act, 2002.\nWhich statement(s) is/are correct?",
      "mr": "मूलभूत कर्तव्यांबाबत (भाग ४-अ) खालील विधाने विचारात घ्या:\nअ. सरदार स्वर्णसिंग समितीच्या शिफारसीनुसार ४२ व्या घटनादुरुस्तीने (१९७६) सुरुवातीला दहा मूलभूत कर्तव्ये समाविष्ट केली गेली.\nब. ८६ व्या घटनादुरुस्ती अधिनियम, २००२ द्वारे ६ ते १४ वयोगटातील बालकांच्या शिक्षणाबाबत ११ वे कर्तव्य जोडले गेले.\nवरीलपैकी कोणते विधान/विधाने बरोबर आहेत?"
    },
    "options": {
      "en": [
        "Only A",
        "Only B",
        "Both A and B",
        "Neither A nor B"
      ],
      "mr": [
        "फक्त अ",
        "फक्त ब",
        "अ आणि ब दोन्ही",
        "अ आणि ब दोन्हीही नाही"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "Both statements are correct. Part IV-A (Article 51A) currently contains 11 Fundamental Duties.",
      "mr": "दोन्ही विधाने अचूक आहेत. संविधानाच्या भाग ४-अ (अनुच्छेद ५१अ) मध्ये सध्या एकूण ११ मूलभूत कर्तव्ये आहेत."
    }
  },
  {
    "subject": "Polity",
    "topic": "State Anti-Corruption Framework",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "photo_2026-09-30_15-50-30.jpg",
    "sourcePage": "Handwritten Polity Note #5",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Which Indian state enacted legislation in 1971 to become the first state in India to establish the institution of Lokayukta?",
      "mr": "१९७१ मध्ये कायदा करून भारतात सर्वप्रथम \"लोकायुक्त\" संस्था स्थापन करणारे राज्य कोणते?"
    },
    "options": {
      "en": [
        "Maharashtra",
        "Odisha",
        "Karnataka",
        "Rajasthan"
      ],
      "mr": [
        "महाराष्ट्र",
        "ओडिशा",
        "कर्नाटक",
        "राजस्थान"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Maharashtra enacted the Maharashtra Lokayukta and Upa-Lokayuktas Act in 1971 (operational in 1972), becoming the first state to establish the Lokayukta institution (though Odisha passed an unimplemented Act in 1970).",
      "mr": "महाराष्ट्राने १९७१ मध्ये लोकायुक्त व उपलोकायुक्त कायदा करून (१९७२ पासून अंमलबजावणी) देशात सर्वप्रथम लोकायुक्त संस्था कार्यान्वित केली."
    }
  },
  {
    "subject": "Economics",
    "topic": "FRBM & Fiscal Discipline",
    "questionType": "multi_statement_ab",
    "difficultyBand": "hard",
    "sourceFile": "5_6338972971247347056.pdf",
    "sourcePage": "Rayat Economics p.6",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Consider the following statements regarding Fiscal Responsibility and Budget Management (FRBM) in India:\nA. The Union FRBM Act, 2003 came into operational effect on 5 July 2004.\nB. Maharashtra enacted its own Fiscal Responsibility and Budget Management Act in 2005.\nWhich statement(s) is/are correct?",
      "mr": "भारतातील राजकोषीय जबाबदारी आणि अर्थसंकल्पीय व्यवस्थापन (FRBM) कायद्याबाबत खालील विधाने विचारात घ्या:\nअ. केंद्रीय FRBM कायदा २००३ हा ५ जुलै २००४ पासून अंमलात आला.\nब. महाराष्ट्र राज्याने स्वतःचा राजकोषीय जबाबदारी कायदा २००५ मध्ये संमत केला.\nवरीलपैकी कोणते विधान/विधाने बरोबर आहेत?"
    },
    "options": {
      "en": [
        "Only A",
        "Only B",
        "Both A and B",
        "Neither A nor B"
      ],
      "mr": [
        "फक्त अ",
        "फक्त ब",
        "अ आणि ब दोन्ही",
        "अ आणि ब दोन्हीही नाही"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "Both facts are verified in Rayat Economics notes: Central FRBM Act (2003) took effect on 5 July 2004 and Maharashtra enacted its FRBM legislation in 2005.",
      "mr": "दोन्ही विधाने बरोबर आहेत: केंद्रीय FRBM कायदा ५ जुलै २००४ पासून लागू झाला आणि महाराष्ट्राने २००५ मध्ये स्वतःचा FRBM कायदा केला."
    }
  },
  {
    "subject": "Economics",
    "topic": "Parliamentary Financial Committees",
    "questionType": "match_the_pairs",
    "difficultyBand": "medium",
    "sourceFile": "5_6338972971247347056.pdf",
    "sourcePage": "Rayat Economics p.8",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Match the following Financial Committees of Parliament with their membership structure:\nA. Public Accounts Committee (PAC)\nB. Estimates Committee\nC. Committee on Public Undertakings (CoPU)\n1. 30 members from Lok Sabha only  2. 22 members (15 LS + 7 RS), established 1921  3. 22 members (15 LS + 7 RS), Krishna Menon Committee (1964)",
      "mr": "संसदेच्या आर्थिक समित्या आणि त्यांची सदस्य संख्या यांच्या योग्य जोड्या लावा:\nअ. लोकलेखा समिती\nब. अंदाज समिती\nक. सार्वजनिक उपक्रम समिती\n१. ३० सदस्य (केवळ लोकसभा)  २. २२ सदस्य (१५ लो.स. + ७ रा.स.), स्थापना १९२१  ३. २२ सदस्य (१५ लो.स. + ७ रा.स.), कृष्ण मेनन समिती (१९६४)"
    },
    "options": {
      "en": [
        "A-2, B-1, C-3",
        "A-1, B-2, C-3",
        "A-2, B-3, C-1",
        "A-3, B-1, C-2"
      ],
      "mr": [
        "अ-२, ब-१, क-३",
        "अ-१, ब-२, क-३",
        "अ-२, ब-३, क-१",
        "अ-३, ब-१, क-२"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "PAC (1921) has 22 members (15 LS + 7 RS); Estimates Committee (1950) is the largest parliamentary committee with 30 members exclusively from Lok Sabha; CoPU (1964, Krishna Menon Comm.) also has 22 members (15+7).",
      "mr": "लोकलेखा समिती (१९२१) व सार्वजनिक उपक्रम समिती (१९६४) मध्ये प्रत्येकी २२ सदस्य (१५+७) असतात, तर अंदाज समितीत केवळ लोकसभेचे ३० सदस्य असतात."
    }
  },
  {
    "subject": "Economics",
    "topic": "RBI & Monetary Policy Instruments",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "5_6338972971247347056.pdf / 60+ Strategy.pdf",
    "sourcePage": "Rayat Economics p.12 & Strategy p.14",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "What is the policy term used for the minimum interest rate below which scheduled commercial banks are generally not permitted to lend to borrowers (introduced after April 2016)?",
      "mr": "एप्रिल २०१६ पासून लागू झालेल्या प्रणालीअंतर्गत, अनुसूचित व्यावसायिक बँका सर्वसाधारणपणे ज्या किमान व्याजदरापेक्षा कमी दराने कर्ज देऊ शकत नाहीत, त्या दराला काय म्हणतात?"
    },
    "options": {
      "en": [
        "MCLR (Marginal Cost of Funds based Lending Rate)",
        "Call Money Rate",
        "Statutory Liquidity Ratio (SLR)",
        "Reverse Repo Rate"
      ],
      "mr": [
        "निधीच्या सीमांत खर्चावर आधारित कर्ज दर (MCLR)",
        "कॉल मनी दर",
        "वैधानिक तरलता प्रमाण (SLR)",
        "रिव्हर्स रेपो दर"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "RBI replaced the earlier Base Rate regime with the Marginal Cost of Funds based Lending Rate (MCLR) from 1 April 2016 to improve monetary policy transmission.",
      "mr": "पतमार्ग परिणामकारक होण्यासाठी आरबीआयने १ एप्रिल २०१६ पासून बेस रेटऐवजी MCLR प्रणाली लागू केली."
    }
  },
  {
    "subject": "Economics",
    "topic": "Maharashtra 6th Finance Commission & GST",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "5_6338972971247347056.pdf",
    "sourcePage": "Rayat Economics p.8",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Who was appointed as Chairman of the 6th Maharashtra State Finance Commission constituted in February 2025 for the 2026–2031 award cycle?",
      "mr": "२०२६–२०३१ कालावधीसाठी फेब्रुवारी २०२५ मध्ये स्थापन करण्यात आलेल्या ६ व्या महाराष्ट्र राज्य वित्त आयोगाचे अध्यक्ष कोण आहेत?"
    },
    "options": {
      "en": [
        "Dr. Nitin Kareer",
        "Nand Kishore Singh",
        "Arvind Panagariya",
        "Dr. V. Anantha Nageswaran"
      ],
      "mr": [
        "डॉ. नितीन करीर",
        "नंद किशोर सिंह",
        "अरविंद पनगडिया",
        "डॉ. व्ही. अनंत नागेश्वरन"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Former Chief Secretary Dr. Nitin Kareer was appointed Chairman of the 6th Maharashtra State Finance Commission (18 February 2025) for local body devolution (2026–31).",
      "mr": "माजी मुख्य सचिव डॉ. नितीन करीर यांची १८ फेब्रुवारी २०२५ रोजी ६ व्या महाराष्ट्र राज्य वित्त आयोगाच्या अध्यक्षपदी नियुक्ती करण्यात आली."
    }
  },
  {
    "subject": "Economics",
    "topic": "Banking History & Nationalization",
    "questionType": "chronological_or_spatial_order",
    "difficultyBand": "hard",
    "sourceFile": "5_6338972971247347056.pdf",
    "sourcePage": "Rayat Economics Banking Timeline",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Arrange the following institutional milestones in Indian Banking in chronological order:\nA. Establishment of NABARD\nB. Nationalization of 14 major commercial banks\nC. Nationalization of Imperial Bank as State Bank of India\nD. Establishment of Reserve Bank of India (RBI)",
      "mr": "भारतीय बँकिंग क्षेत्रातील खालील संस्थात्मक घटनांचा योग्य कालानुक्रम लावा:\nअ. नाबार्ड (NABARD) ची स्थापना\nब. १४ प्रमुख व्यापारी बँकांचे राष्ट्रीयीकरण\nक. इम्पीरियल बँकेचे भारतीय स्टेट बँक (SBI) मध्ये राष्ट्रीयीकरण\nड. भारतीय रिझर्व्ह बँकेची (RBI) स्थापना"
    },
    "options": {
      "en": [
        "D, C, B, A",
        "D, B, C, A",
        "C, D, B, A",
        "D, C, A, B"
      ],
      "mr": [
        "ड, क, ब, अ",
        "ड, ब, क, अ",
        "क, ड, ब, अ",
        "ड, क, अ, ब"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "RBI was established on 1 Apr 1935 (D), SBI formed on 1 July 1955 (C), 14 banks nationalized on 19 July 1969 (B), and NABARD established on 12 July 1982 (A).",
      "mr": "RBI स्थापना १ एप्रिल १९३५ (ड), SBI राष्ट्रीयीकरण १ जुलै १९५५ (क), १४ बँकांचे राष्ट्रीयीकरण १९ जुलै १९६९ (ब) आणि नाबार्ड स्थापना १२ जुलै १९८२ (अ)."
    }
  },
  {
    "subject": "General Science",
    "subSubject": "Biology-Zoology",
    "topic": "Human Circulatory System & Blood",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "Biology Class Notes.pdf",
    "sourcePage": "Biology Notes Human Physiology",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Which blood vessel carries oxygenated blood from the lungs directly into the left atrium of the human heart?",
      "mr": "मानवी शरीरात फुफ्फुसांमधून ऑक्सिजनयुक्त शुद्ध रक्त थेट हृदयाच्या डाव्या अलिंदात कोणती रक्तवाहिनी आणते?"
    },
    "options": {
      "en": [
        "Pulmonary vein",
        "Pulmonary artery",
        "Superior vena cava",
        "Coronary sinus"
      ],
      "mr": [
        "फुफ्फुस शिरा",
        "फुफ्फुस रोहिणी",
        "ऊर्ध्व महाशिरा",
        "हृदय रोहिणी"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Pulmonary veins are the only veins carrying oxygenated blood (from lungs to left atrium), whereas pulmonary arteries carry deoxygenated blood from right ventricle to lungs.",
      "mr": "फुफ्फुस शिरा ही शुद्ध (ऑक्सिजनयुक्त) रक्त फुफ्फुसांतून हृदयाच्या डाव्या अलिंदात आणणारी अपवादात्मक शिरा आहे."
    }
  },
  {
    "subject": "General Science",
    "subSubject": "Biology-Botany",
    "topic": "Plant Vascular Tissues",
    "questionType": "multi_statement_ab",
    "difficultyBand": "easy",
    "sourceFile": "Biology Class Notes.pdf",
    "sourcePage": "Biology Notes Plant Morphology",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Consider the following statements about plant vascular tissues:\nA. Xylem transports water and dissolved minerals unidirectionally from roots to shoots.\nB. Phloem translocates prepared sugars bidirectionally from leaves to growing organs and storage tissues.\nWhich statement(s) is/are correct?",
      "mr": "वनस्पतींमधील संवहनी ऊतींबाबत खालील विधाने विचारात घ्या:\nअ. जलवाहिनी मुळांपासून पानांपर्यंत पाणी व खनिजे एकाच दिशेने वाहून नेते.\nब. रसवाहिनी अन्नपदार्थांचे वहन पानांपासून इतर भागांकडे द्विदिशात्मक पद्धतीने करते.\nवरीलपैकी कोणते विधान/विधाने बरोबर आहेत?"
    },
    "options": {
      "en": [
        "Only A",
        "Only B",
        "Both A and B",
        "Neither A nor B"
      ],
      "mr": [
        "फक्त अ",
        "फक्त ब",
        "अ आणि ब दोन्ही",
        "अ आणि ब दोन्हीही नाही"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "Both statements are accurate: Xylem exhibits unidirectional ascent of sap, while Phloem carries sucrose bidirectionally according to source-sink demand.",
      "mr": "दोन्ही विधाने बरोबर आहेत: जलवाहिनी पाणी वरच्या दिशेने (एकदिशात्मक) तर रसवाहिनी अन्न दोन्ही दिशांना वाहून नेते."
    }
  },
  {
    "subject": "General Science",
    "subSubject": "Physics",
    "topic": "Light, Lenses & Human Eye",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "photo_2026-10-02_19-09-55.jpg / 60+ Strategy.pdf",
    "sourcePage": "Handwritten Physics #Optics & Strategy p.27",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Which type of corrective lens is prescribed for Myopia (nearsightedness), where distant objects focus in front of the retina?",
      "mr": "निकटदृष्टिता या दृष्टीदोषावर, ज्यामध्ये दूरच्या वस्तूंची प्रतिमा दृष्टिपटलाच्या पुढे पडते, उपचारासाठी कोणते भिंग वापरतात?"
    },
    "options": {
      "en": [
        "Concave lens (diverging)",
        "Convex lens (converging)",
        "Cylindrical lens",
        "Bifocal plano lens"
      ],
      "mr": [
        "अंतर्वक्र भिंग (अपसारी)",
        "बहिर्वक्र भिंग (अभिसारी)",
        "दंडगोलाकार भिंग",
        "द्विनाभीय सपाट भिंग"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Myopia causes light rays from distant objects to converge before reaching the retina; a diverging (concave) lens shifts focus back onto the retina.",
      "mr": "निकटदृष्टिता दोषात प्रकाशकिरणे दृष्टिपटलाआधीच एकत्र येतात; ती दृष्टिपटलावर आणण्यासाठी अंतर्वक्र (अपसारी) भिंग वापरले जाते."
    }
  },
  {
    "subject": "General Science",
    "subSubject": "Chemistry",
    "topic": "Metals, Non-metals & Everyday Chemistry",
    "questionType": "match_the_pairs",
    "difficultyBand": "medium",
    "sourceFile": "photo_2026-10-02_19-09-55.jpg",
    "sourcePage": "Handwritten Science Chemistry",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Match the following Alloys with their primary constituent metals:\nA. Brass  B. Bronze  C. Solder  D. Stainless Steel\n1. Iron + Chromium + Nickel  2. Lead + Tin  3. Copper + Tin  4. Copper + Zinc",
      "mr": "खालील संमिश्रे आणि त्यांचे मुख्य घटक धातू यांच्या योग्य जोड्या लावा:\nअ. पितळ  ब. कांस्य  क. सोल्डर  ड. स्टेनलेस स्टील\n१. लोह + क्रोमियम + निकेल  २. शिसे + कथील  ३. तांबे + कथील  ४. तांबे + जस्त"
    },
    "options": {
      "en": [
        "A-4, B-3, C-2, D-1",
        "A-3, B-4, C-2, D-1",
        "A-4, B-2, C-3, D-1",
        "A-1, B-3, C-2, D-4"
      ],
      "mr": [
        "अ-४, ब-३, क-२, ड-१",
        "अ-३, ब-४, क-२, ड-१",
        "अ-४, ब-२, क-३, ड-१",
        "अ-१, ब-३, क-२, ड-४"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Brass = Cu + Zn; Bronze = Cu + Sn; Solder = Pb + Sn; Stainless Steel = Fe + Cr + Ni (+ minor C).",
      "mr": "पितळ = तांबे + जस्त; कांस्य = तांबे + कथील; सोल्डर = शिसे + कथील; स्टेनलेस स्टील = लोह + क्रोमियम + निकेल."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Arithmetic",
    "topic": "LCM & HCF Ratio Problems",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Maths Syllabus (#9 LCM-HCF)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "Two positive integers are in the ratio 3 : 4 and their Highest Common Factor (HCF) is 15. What is their Least Common Multiple (LCM)?",
      "mr": "दोन धन संख्यांचे गुणोत्तर ३ : ४ असून त्यांचा मसावि (HCF) १५ आहे, तर त्या संख्यांचा लसावि (LCM) किती?"
    },
    "options": {
      "en": [
        "180",
        "120",
        "240",
        "90"
      ],
      "mr": [
        "१८०",
        "१२०",
        "२४०",
        "९०"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Numbers are 3x15 = 45 and 4x15 = 60. Therefore LCM = 15 x 3 x 4 = 180.",
      "mr": "त्या संख्या अनुक्रमे ३ × १५ = ४५ व ४ × १५ = ६० आहेत. म्हणून लसावि = १५ × ३ × ४ = १८०."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Arithmetic",
    "topic": "Speed, Time, Distance & Trains",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Maths Syllabus (#14 Speed-Time)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "A train 180 metres long crosses a stationary telegraph pole in 9 seconds. What is the speed of the train in km/h?",
      "mr": "१८० मीटर लांबीची एक आगगाडी एका स्थिर खांबाला ९ सेकंदांत ओलांडते, तर त्या गाडीचा ताशी वेग (km/h) किती?"
    },
    "options": {
      "en": [
        "72 km/h",
        "64 km/h",
        "60 km/h",
        "80 km/h"
      ],
      "mr": [
        "७२ किमी/तास",
        "६४ किमी/तास",
        "६० किमी/तास",
        "८० किमी/तास"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Speed = 180 / 9 = 20 m/s. Converting to km/h: 20 x (18/5) = 72 km/h.",
      "mr": "वेग = १८० / ९ = २० मी/से. किमी/तास मध्ये रूपांतर: २० x (१८/५) = ७२ किमी/तास."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Arithmetic",
    "topic": "Percentage Expenditure Adjustment",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Maths Syllabus (#16 Percentage)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "If the price of edible oil rises by 25%, by what percentage must a household reduce its consumption so that total expenditure remains unchanged?",
      "mr": "खाद्यतेलाच्या किमतीत २५% वाढ झाल्यास, घरगुती खर्च पूर्वीइतकाच राहण्यासाठी तेलाचा वापर किती टक्क्यांनी कमी करावा लागेल?"
    },
    "options": {
      "en": [
        "20%",
        "25%",
        "16%",
        "18%"
      ],
      "mr": [
        "२०%",
        "२५%",
        "१६%",
        "१८%"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Required reduction % = [R / (100 + R)] x 100 = (25 / 125) x 100 = 20%.",
      "mr": "वापरातील घट % = [२५ / (१०० + २५)] x १०० = (२५ / १२५) x १०० = २०%."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Arithmetic",
    "topic": "Time and Work Joint Effort",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Maths Syllabus (#10 Time-Work)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "Person A alone finishes a task in 12 days and B alone finishes it in 18 days. Working together, in how many days will they complete the work?",
      "mr": "‘अ’ एक काम एकटा १२ दिवसांत आणि ‘ब’ तेच काम एकटा १८ दिवसांत पूर्ण करतो. दोघांनी मिळून ते काम केल्यास किती दिवसांत पूर्ण होईल?"
    },
    "options": {
      "en": [
        "7.2 days",
        "6.5 days",
        "7.5 days",
        "8.0 days"
      ],
      "mr": [
        "७.२ दिवस",
        "६.५ दिवस",
        "७.५ दिवस",
        "८.० दिवस"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Combined rate = 1/12 + 1/18 = 5/36 work per day -> Total time = 36/5 = 7.2 days.",
      "mr": "एकत्रित वेग = १/१२ + १/१८ = ५/३६ काम प्रतिदिन -> एकूण दिवस = ३६/५ = ७.२ दिवस."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Arithmetic",
    "topic": "Compound Interest vs Simple Interest Difference",
    "questionType": "direct_factual",
    "difficultyBand": "hard",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Maths Syllabus (#18 CI)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "What is the exact difference between Compound Interest and Simple Interest on Rs. 10,000 at 10% per annum for 2 years compounded annually?",
      "mr": "१०,००० रुपये मुदलावर द.सा.द.शे. १०% दराने २ वर्षांसाठी होणारे चक्रवाढ व्याज आणि सरळव्याज यांतील फरक किती रुपये असेल?"
    },
    "options": {
      "en": [
        "Rs. 100",
        "Rs. 120",
        "Rs. 200",
        "Rs. 150"
      ],
      "mr": [
        "१०० रुपये",
        "१२० रुपये",
        "२०० रुपये",
        "१५० रुपये"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "For 2 years, CI - SI = P x (R/100)^2 = 10000 x (10/100)^2 = 10000 x 0.01 = Rs. 100.",
      "mr": "२ वर्षांसाठी फरक = मुद्दल x (दर/१००)^२ = १०००० x (१/१००) = १०० रुपये."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Arithmetic",
    "topic": "Ratio Combining A:B and B:C",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Maths Syllabus (#12 Ratio)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "If A : B = 2 : 3 and B : C = 4 : 5, what is the combined ratio A : B : C?",
      "mr": "जर A : B = २ : ३ आणि B : C = ४ : ५ असेल, तर A : B : C हे संयुक्त गुणोत्तर किती?"
    },
    "options": {
      "en": [
        "8 : 12 : 15",
        "6 : 12 : 15",
        "8 : 9 : 15",
        "4 : 12 : 10"
      ],
      "mr": [
        "८ : १२ : १५",
        "६ : १२ : १५",
        "८ : ९ : १५",
        "४ : १२ : १०"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Equalize B to LCM(3,4) = 12: A:B = 8:12 and B:C = 12:15, so A:B:C = 8:12:15.",
      "mr": "दोन्हीमध्ये B समान (३ आणि ४ चा लसावि १२) केल्यास A:B = ८:१२ व B:C = १२:१५ म्हणून ८:१२:१५."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Arithmetic",
    "topic": "Profit and Loss Selling Price",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Maths Syllabus (#17 Profit-Loss)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "A trader purchases a calculator for Rs. 800 and sells it at a 15% profit. What is the selling price?",
      "mr": "एका व्यापाऱ्याने ८०० रुपयांना खरेदी केलेले गणकयंत्र १५% नफ्याने विकले, तर त्याची विक्री किंमत किती?"
    },
    "options": {
      "en": [
        "Rs. 920",
        "Rs. 915",
        "Rs. 940",
        "Rs. 900"
      ],
      "mr": [
        "९२० रुपये",
        "९१५ रुपये",
        "९४० रुपये",
        "९०० रुपये"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "SP = CP x 1.15 = 800 + (15% of 800) = 800 + 120 = Rs. 920.",
      "mr": "विक्री किंमत = ८०० + (८०० चे १५%) = ८०० + १२० = ९२० रुपये."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Arithmetic",
    "topic": "Average of Prime Numbers",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Maths Syllabus (#11 Average)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "What is the arithmetic average of the first five prime numbers?",
      "mr": "पहिल्या पाच मूळ संख्यांची सरासरी किती आहे?"
    },
    "options": {
      "en": [
        "5.6",
        "5.0",
        "5.4",
        "6.2"
      ],
      "mr": [
        "५.६",
        "५.०",
        "५.४",
        "६.२"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "First five prime numbers are 2, 3, 5, 7, 11. Their sum = 28. Average = 28 / 5 = 5.6.",
      "mr": "पहिल्या पाच मूळ संख्या २, ३, ५, ७, ११ आहेत. बेरीज = २८. सरासरी = २८ / ५ = ५.६."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Reasoning",
    "topic": "Quadratic Difference Number Series",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Reasoning Syllabus (#12 Number Series)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "Find the missing term in the series: 3, 8, 15, 24, 35, ?",
      "mr": "खालील संख्यामालिकेतील प्रश्नचिन्हाच्या जागी योग्य संख्या निवडा: 3, 8, 15, 24, 35, ?"
    },
    "options": {
      "en": [
        "48",
        "46",
        "50",
        "44"
      ],
      "mr": [
        "४८",
        "४६",
        "५०",
        "४४"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Consecutive differences are 5, 7, 9, 11 (+2 progression). Next difference is 13, so 35 + 13 = 48.",
      "mr": "लगतचे फरक अनुक्रमे ५, ७, ९, ११ आहेत. पुढील फरक १३ येईल म्हणून ३५ + १३ = ४८."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Reasoning",
    "topic": "Calendar Odd Days Logic",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Reasoning Syllabus (#11 Calendar)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "If 1 January 2025 falls on a Wednesday, what day of the week will 1 January 2026 be?",
      "mr": "जर १ जानेवारी २०२५ रोजी बुधवार असेल, तर १ जानेवारी २०२६ रोजी कोणता वार येईल?"
    },
    "options": {
      "en": [
        "Thursday",
        "Friday",
        "Wednesday",
        "Tuesday"
      ],
      "mr": [
        "गुरुवार",
        "शुक्रवार",
        "बुधवार",
        "मंगळवार"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "2025 is an ordinary (non-leap) year of 365 days = 52 weeks + 1 odd day. Thus Wednesday + 1 = Thursday.",
      "mr": "२०२५ हे सामान्य वर्ष (३६५ दिवस = ५२ आठवडे + १ अतिरिक्त दिवस) असल्याने १ जानेवारी २०२६ ला गुरुवार येईल."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Arithmetic",
    "topic": "Age Ratio Problem",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Maths Syllabus (#13 Age Problems)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "Present ages of A and B are in the ratio 4 : 5 and the sum of their present ages is 54 years. What will be the ratio of their ages after 6 years?",
      "mr": "अ आणि ब यांच्या आजच्या वयांचे गुणोत्तर ४ : ५ असून त्यांच्या आजच्या वयांची बेरीज ५४ वर्षे आहे, तर ६ वर्षांनंतर त्यांच्या वयांचे गुणोत्तर किती असेल?"
    },
    "options": {
      "en": [
        "5 : 6",
        "6 : 7",
        "7 : 8",
        "4 : 5"
      ],
      "mr": [
        "५ : ६",
        "६ : ७",
        "७ : ८",
        "४ : ५"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "9x = 54 => x = 6 -> A = 24, B = 30. After 6 years: 30 : 36 = 5 : 6.",
      "mr": "एकूण गुणोत्तर भाग = ४ + ५ = ९. म्हणजेच ९ भाग = ५४ वर्षे -> १ भाग = ६ वर्षे. म्हणून आजची वये: अ = २४, ब = ३० वर्षे. सहा वर्षांनंतर ३० : ३६ = ५ : ६."
    }
  },
  {
    "subject": "Current Affairs",
    "topic": "Space & Bilateral Satellite Missions",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "Day 01 - विस्तृत विश्लेषण (2).pdf / 60+ Strategy.pdf",
    "sourcePage": "Strategy p.28 & Day 01 Space Notes",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "NASA and ISRO jointly developed which dual-frequency synthetic aperture radar satellite designed to map Earth surface changes down to sub-centimetre precision?",
      "mr": "नासा आणि इस्रो यांनी संयुक्तपणे विकसित केलेला द्वि-वारंवारता सिंथेटिक ॲपर्चर रडार पृथ्वी निरीक्षण उपग्रह कोणता?"
    },
    "options": {
      "en": [
        "NISAR",
        "PROBA-3",
        "Aditya-L1",
        "EOS-08"
      ],
      "mr": [
        "निसार",
        "प्रोबा-३",
        "आदित्य-एल१",
        "ईओएस-०८"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "NISAR (NASA-ISRO Synthetic Aperture Radar) combines L-band (NASA) and S-band (ISRO) radars to monitor ecosystems, ice mass, and natural hazards.",
      "mr": "निसार हा L-बँड व S-बँड रडार असलेला संयुक्त पृथ्वी निरीक्षण उपग्रह आहे, जो परिसंस्था, बर्फाचा साठा आणि नैसर्गिक आपत्तींचे निरीक्षण करण्यासाठी वापरला जातो."
    }
  },
  {
    "subject": "Current Affairs",
    "topic": "Defence & Indigenous Naval Vessels",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "Day 01 - विस्तृत विश्लेषण (2).pdf",
    "sourcePage": "Day 01 Defence Notes",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Which indigenous Indian Coast Guard pollution control vessel designed to tackle marine oil spills was highlighted in recent coastal security developments?",
      "mr": "सागरी तेल गळती नियंत्रणासाठी भारतीय तटरक्षक दलाच्या ताफ्यात समाविष्ट करण्यात आलेले स्वदेशी प्रदूषण नियंत्रण जहाज कोणते?"
    },
    "options": {
      "en": [
        "ICGS Samudra Pratap",
        "INS Arighaat",
        "INS Surat",
        "ICGS Vijit"
      ],
      "mr": [
        "आयसीजीएस समुद्र प्रताप",
        "आयएनएस अरिघात",
        "आयएनएस सुरत",
        "आयसीजीएस विजित"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "ICGS Samudra Pratap (built by Goa Shipyard Ltd.) is India’s indigenously constructed Pollution Control Vessel for the Indian Coast Guard.",
      "mr": "गोवा शिपयार्डने बांधलेले ICGS समुद्र प्रताप हे भारतीय तटरक्षक दलाचे स्वदेशी सागरी प्रदूषण नियंत्रण जहाज आहे."
    }
  },
  {
    "subject": "Current Affairs",
    "topic": "Welfare, Technology & Governance in Maharashtra",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "Day 01 - विस्तृत विश्लेषण (2).pdf",
    "sourcePage": "Day 01 Maharashtra State Affairs",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Which district in Maharashtra launched the country’s first AI-assisted Anganwadi centre (Bala Snehi AI initiative) to monitor early childhood learning and nutrition?",
      "mr": "लहान मुलांच्या पूर्व-प्राथमिक शिक्षण आणि पोषण देखरेखीसाठी भारतातील पहिली कृत्रिम बुद्धिमत्ता (AI) आधारित अंगणवाडी महाराष्ट्रातील कोणत्या जिल्ह्यात सुरू करण्यात आली?"
    },
    "options": {
      "en": [
        "Nagpur",
        "Pune",
        "Nandurbar",
        "Kolhapur"
      ],
      "mr": [
        "नागपूर",
        "पुणे",
        "नंदुरबार",
        "कोल्हापूर"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Waddhamna in Nagpur district pioneered India’s first AI-assisted smart Anganwadi model integrating interactive digital learning tools.",
      "mr": "नागपूर जिल्ह्यातील वडधामना येथे देशातील पहिली एआय-सहाय्यित स्मार्ट अंगणवाडी सुरू करण्यात आली."
    }
  },
  {
    "subject": "Current Affairs",
    "topic": "MSME Reclassification & Economic Policy",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "Day 01 - विस्तृत विश्लेषण (2).pdf",
    "sourcePage": "Day 01 Economy Updates",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "In Union Budget 2025–26, India revised the MSME classification investment and turnover limits by multiplying the investment threshold by which factor?",
      "mr": "केंद्रीय अर्थसंकल्प २०२५–२६ मध्ये भारत सरकारने सूक्ष्म, लघु व मध्यम उद्योगांच्या (MSME) गुंतवणूक मर्यादा किती पटीने वाढवल्या?"
    },
    "options": {
      "en": [
        "2.5 times investment, 2 times turnover",
        "1.5 times investment, 1.5 times turnover",
        "3 times investment, 3 times turnover",
        "2 times investment only"
      ],
      "mr": [
        "गुंतवणूक मर्यादा २.५ पट व उलाढाल २ पट",
        "गुंतवणूक १.५ पट व उलाढाल १.५ पट",
        "गुंतवणूक ३ पट व उलाढाल ३ पट",
        "केवळ गुंतवणूक मर्यादा २ पट"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "To help MSMEs scale up, Union Budget 2025-26 raised investment limits 2.5x and turnover limits 2x (e.g., Micro up to Rs 2.5 Cr investment & Rs 10 Cr turnover).",
      "mr": "अर्थसंकल्प २०२५-२६ नुसार MSME साठी गुंतवणूक मर्यादा २.५ पटीने तर वार्षिक उलाढाल मर्यादा २ पटीने वाढवण्यात आली."
    }
  },
  {
    "subject": "History",
    "subSubject": "Maharashtra",
    "topic": "Education & Reform Institutions",
    "questionType": "multi_statement_ab",
    "difficultyBand": "easy",
    "sourceFile": "photo_2026-09-29_18-49-18.jpg",
    "sourcePage": "Handwritten History Note #1",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Consider the following statements regarding educational reforms in 20th-century Maharashtra:\nA. Rajarshi Shahu Maharaj introduced free and compulsory primary education in Kolhapur State in 1917.\nB. Maharshi D. K. Karve established India’s first Women’s University (now SNDT) in 1916.\nWhich statement(s) is/are correct?",
      "mr": "विसाव्या शतकातील महाराष्ट्रातील शैक्षणिक सुधारणांबाबत खालील विधाने विचारात घ्या:\nअ. राजर्षी शाहू महाराजांनी १९१७ मध्ये कोल्हापूर संस्थानात मोफत व सक्तीचे प्राथमिक शिक्षण सुरू केले.\nब. महर्षी धोंडो केशव कर्वे यांनी १९१६ मध्ये भारतातील पहिले महिला विद्यापीठ (सध्याचे एसएनडीटी) स्थापन केले.\nवरीलपैकी कोणते विधान/विधाने बरोबर आहेत?"
    },
    "options": {
      "en": [
        "Only A",
        "Only B",
        "Both A and B",
        "Neither A nor B"
      ],
      "mr": [
        "फक्त अ",
        "फक्त ब",
        "अ आणि ब दोन्ही",
        "अ आणि ब दोन्हीही नाही"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "Both statements are historical milestones: Shahu Maharaj made primary education free and compulsory in Karveer/Kolhapur state in 1917, and Karve founded the Women’s University in 1916.",
      "mr": "दोन्ही विधाने अचूक आहेत: १९१७ मध्ये शाहू महाराजांनी कोल्हापूर संस्थानात मोफत व सक्तीचे प्राथमिक शिक्षण लागू केले आणि १९१६ मध्ये कर्वे यांनी महिला विद्यापीठाची स्थापना केली."
    }
  },
  {
    "subject": "Geography",
    "subSubject": "Maharashtra",
    "topic": "Administrative Divisions & Districts",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "photo_2026-09-29_18-49-18.jpg / 60+ Strategy.pdf",
    "sourcePage": "Handwritten Geography #1 & Strategy p.21",
    "verificationStatus": "verified_syllabus",
    "question": {
      "en": "Which Administrative Division of Maharashtra covers the maximum number of districts (8 districts)?",
      "mr": "महाराष्ट्रातील कोणत्या प्रशासकीय विभागात सर्वाधिक (८) जिल्ह्यांचा समावेश होतो?"
    },
    "options": {
      "en": [
        "Chhatrapati Sambhajinagar (Marathwada)",
        "Amravati",
        "Nagpur",
        "Pune"
      ],
      "mr": [
        "छत्रपती संभाजीनगर (मराठवाडा)",
        "अमरावती",
        "नागपूर",
        "पुणे"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Chhatrapati Sambhajinagar division has 8 districts (Sambhajinagar, Jalna, Parbhani, Hingoli, Beed, Nanded, Dharashiv, Latur), compared to 7 in Konkan, 6 in Nagpur, and 5 each in Pune, Nashik, and Amravati.",
      "mr": "छत्रपती संभाजीनगर (मराठवाडा) प्रशासकीय विभागात सर्वाधिक ८ जिल्हे आहेत (कोकण ७, नागपूर ६, तर पुणे, नाशिक व अमरावती प्रत्येकी ५)."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Arithmetic",
    "topic": "Simple & Compound Interest",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Maths Syllabus (#15 Simple Interest)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "A sum of money at Simple Interest amounts to Rs. 9,200 in 3 years and Rs. 10,400 in 5 years. Find the original principal sum.",
      "mr": "एका मुद्दलाची सरळव्याजाने ३ वर्षांत रास ₹ ९,२०० होते आणि ५ वर्षांत रास ₹ १०,४०० होते, तर मूळ मुद्दल किती?"
    },
    "options": {
      "en": [
        "Rs. 7,400",
        "Rs. 7,200",
        "Rs. 7,600",
        "Rs. 8,000"
      ],
      "mr": [
        "₹ ७,४००",
        "₹ ७,२००",
        "₹ ७,६००",
        "₹ ८,०००"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "2 years Simple Interest = 10400 - 9200 = Rs. 1,200, so 1 year SI = Rs. 600. 3 years SI = 3 × 600 = Rs. 1,800. Principal = 9200 - 1800 = Rs. 7,400.",
      "mr": "२ वर्षांचे सरळव्याज = १०४०० - ९२०० = ₹ १,२००, म्हणून १ वर्षाचे व्याज = ₹ ६००. ३ वर्षांचे व्याज = ३ × ६०० = ₹ १,८००. मुद्दल = ९२०० - १८०० = ₹ ७,४००."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Arithmetic",
    "topic": "Simple & Compound Interest",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Maths Syllabus (#16 Compound Interest)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "What is the difference between Compound Interest (compounded annually) and Simple Interest on Rs. 10,000 for 2 years at 10% per annum?",
      "mr": "₹ १०,००० मुद्दलावर द.सा.द.शे. १०% दराने २ वर्षांसाठी येणारे चक्रवाढ व्याज आणि सरळव्याज यांतील फरक किती रुपये असेल?"
    },
    "options": {
      "en": [
        "Rs. 100",
        "Rs. 50",
        "Rs. 200",
        "Rs. 150"
      ],
      "mr": [
        "₹ १००",
        "₹ ५०",
        "₹ २००",
        "₹ १५०"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "For 2 years, CI - SI = P × (R / 100)^2 = 10000 × (10 / 100)^2 = 10000 × 0.01 = Rs. 100.",
      "mr": "२ वर्षांसाठी चक्रवाढ व सरळव्याजातील फरक = मुद्दल × (दर / १००)² = १०००० × (१० / १००)² = ₹ १००."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Arithmetic",
    "topic": "Time & Work",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Maths Syllabus (#12 Time & Work)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "Person A can complete a task in 12 days and Person B can complete the same task in 15 days. If both work together for 4 days, what fraction of the total work remains unfinished?",
      "mr": "अ हा एक काम १२ दिवसांत पूर्ण करतो आणि ब तेच काम १५ दिवसांत पूर्ण करतो. दोघांनी मिळून ४ दिवस एकत्र काम केल्यास किती भाग काम शिल्लक राहील?"
    },
    "options": {
      "en": [
        "2/5",
        "3/5",
        "1/3",
        "1/4"
      ],
      "mr": [
        "२/५ भाग",
        "३/५ भाग",
        "१/३ भाग",
        "१/४ भाग"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Total work = LCM(12, 15) = 60 units. Combined speed = 5 + 4 = 9 units/day. Work done in 4 days = 36 units. Remaining = (60 - 36)/60 = 24/60 = 2/5.",
      "mr": "एकूण काम = लसावि (१२, १५) = ६० एकके. दोघांची रोजची क्षमता = ५ + ४ = ९ एकके. ४ दिवसांत पूर्ण काम = ३६ एकके. शिल्लक भाग = २४ / ६० = २/५."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Reasoning",
    "topic": "Calendar",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Reasoning Syllabus (#4 Calendar)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "If 15 August 2024 fell on a Thursday, which day of the week will 15 August 2026 fall on?",
      "mr": "जर १५ ऑगस्ट २०२४ रोजी गुरुवार होता, तर १५ ऑगस्ट २०२६ रोजी कोणता वार असेल?"
    },
    "options": {
      "en": [
        "Saturday",
        "Friday",
        "Sunday",
        "Monday"
      ],
      "mr": [
        "शनिवार",
        "शुक्रवार",
        "रविवार",
        "सोमवार"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Both 2025 and 2026 are ordinary years (1 odd day each after Feb 2024). Adding 2 days to Thursday gives Saturday.",
      "mr": "२०२५ आणि २०२६ ही दोन्ही सामान्य वर्षे असल्याने प्रत्येकी १ अतिरिक्त दिवस मिळतो. गुरुवार + २ दिवस = शनिवार."
    }
  },
  {
    "subject": "Math & Reasoning",
    "subSubject": "Reasoning",
    "topic": "Direction Sense",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "sourceFile": "WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg",
    "sourcePage": "Handwritten Reasoning Syllabus (#3 Directions)",
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "question": {
      "en": "Rohan walks 8 km towards East, turns right and walks 6 km, then again turns right and walks 8 km. How far and in which direction is he from his starting point?",
      "mr": "रोहन पूर्वेकडे ८ किमी चालतो, नंतर उजवीकडे वळून ६ किमी चालतो, व पुन्हा उजवीकडे वळून ८ किमी चालतो. तो मूळ स्थानापासून किती अंतरावर आणि कोणत्या दिशेला आहे?"
    },
    "options": {
      "en": [
        "6 km South",
        "6 km North",
        "10 km South-East",
        "8 km West"
      ],
      "mr": [
        "६ किमी दक्षिण",
        "६ किमी उत्तर",
        "१० किमी आग्नेय",
        "८ किमी पश्चिम"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "The 8 km East displacement and the final 8 km West displacement cancel out completely, leaving him 6 km South of his starting point.",
      "mr": "पूर्वेकडील ८ किमी व पश्चिमेकडील ८ किमी अंतर परस्पर रद्द होते; म्हणून तो मूळ ठिकाणापासून ६ किमी दक्षिणेस आहे."
    }
  }
];
