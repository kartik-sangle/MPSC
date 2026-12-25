import type { QuestionArchetype } from '../types.js';

export interface ExtraSeedQuestion {
  subject: string;
  aliases?: string[];
  topic: string;
  questionType: QuestionArchetype;
  difficultyBand: 'easy' | 'medium' | 'hard';
  question: { en: string; mr: string };
  options: { en: [string, string, string, string]; mr: [string, string, string, string] };
  correctOptionIndex: 0 | 1 | 2 | 3;
  explanation: { en: string; mr: string };
}

export const EXTRA_SEED_BANK: ExtraSeedQuestion[] = [
  {
    "subject": "Marathi Grammar & Vocabulary",
    "aliases": [
      "Marathi",
      "Marathi & English"
    ],
    "topic": "प्रयोग (Prayog)",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "question": {
      "en": "Identify the Prayog in the Marathi sentence: \"रामाने रावणाला मारले.\"",
      "mr": "\"रामाने रावणाला मारले.\" या वाक्यातील प्रयोग ओळखा."
    },
    "options": {
      "en": [
        "कर्तरी प्रयोग",
        "कर्मणी प्रयोग",
        "सकर्मक भावे प्रयोग",
        "अकर्मक भावे प्रयोग"
      ],
      "mr": [
        "कर्तरी प्रयोग",
        "कर्मणी प्रयोग",
        "सकर्मक भावे प्रयोग",
        "अकर्मक भावे प्रयोग"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "In \"रामाने रावणाला मारले\", both the subject (रामाने) and object (रावणाला) carry case suffixes (प्रत्यय), and the verb stays in third-person singular neuter regardless of gender/number changes. Hence it is सकर्मक भावे प्रयोग.",
      "mr": "या वाक्यात कर्ता (रामाने) व कर्म (रावणाला) या दोघांनाही विभक्ती प्रत्यय आहेत आणि क्रियापद नेहमी तृतीय पुरुषी, एकवचनी, नपुंसकलिंगी राहते; म्हणून हा सकर्मक भावे प्रयोग आहे."
    }
  },
  {
    "subject": "Marathi Grammar & Vocabulary",
    "aliases": [
      "Marathi",
      "Marathi & English"
    ],
    "topic": "समास (Samas)",
    "questionType": "match_the_pairs",
    "difficultyBand": "medium",
    "question": {
      "en": "Match the Marathi compound words (समास) with their types:\n1. आजन्म — i. अव्ययीभाव समास\n2. पीतांबर — ii. बहुव्रीही समास\n3. भाजीपाला — iii. समाहार द्वंद्व\n4. त्रिभुवन — iv. द्विगू समास",
      "mr": "योग्य जोड्या जुळवा (समास):\n१. आजन्म — i. अव्ययीभाव समास\n२. पीतांबर — ii. बहुव्रीही समास\n३. भाजीपाला — iii. समाहार द्वंद्व समास\n४. त्रिभुवन — iv. द्विगू समास"
    },
    "options": {
      "en": [
        "1-i, 2-ii, 3-iii, 4-iv",
        "1-ii, 2-i, 3-iii, 4-iv",
        "1-i, 2-iii, 3-ii, 4-iv",
        "1-iv, 2-ii, 3-iii, 4-i"
      ],
      "mr": [
        "१-i, २-ii, ३-iii, ४-iv",
        "१-ii, २-i, ३-iii, ४-iv",
        "१-i, २-iii, ३-ii, ४-iv",
        "१-iv, २-ii, ३-iii, ४-i"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "आजन्म (आ + जन्म = अव्ययीभाव), पीतांबर (पिवळे आहे अंबर ज्याचे तो विष्णू = बहुव्रीही), भाजीपाला (समाहार द्वंद्व), त्रिभुवन (तीन भुवनांचा समूह = द्विगू).",
      "mr": "आजन्म - अव्ययीभाव, पीतांबर - बहुव्रीही (विष्णू या तिसऱ्या पदाचा बोध), भाजीपाला - समाहार द्वंद्व, त्रिभुवन - द्विगू समास."
    }
  },
  {
    "subject": "Marathi Grammar & Vocabulary",
    "aliases": [
      "Marathi"
    ],
    "topic": "मराठी साहित्य व लेखक",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "question": {
      "en": "Who authored the classic Marathi novel \"ययाति\" (Yayati), which won the Jnanpith Award in 1974?",
      "mr": "१९७४ चा ज्ञानपीठ पुरस्कार मिळालेली प्रसिद्ध मराठी कादंबरी \"ययाति\" कोणी लिहिली?"
    },
    "options": {
      "en": [
        "वि. वा. शिरवाडकर (कुसुमाग्रज)",
        "वि. स. खांडेकर",
        "भालचंद्र नेमाडे",
        "रणजित देसाई"
      ],
      "mr": [
        "वि. वा. शिरवाडकर (कुसुमाग्रज)",
        "वि. स. खांडेकर",
        "भालचंद्र नेमाडे",
        "रणजित देसाई"
      ]
    },
    "correctOptionIndex": 1,
    "explanation": {
      "en": "V. S. Khandekar (वि. स. खांडेकर) received the 1974 Jnanpith Award (first Marathi recipient) for his novel \"ययाति\". Kusumagraj won in 1987, Vinda Karandikar in 2003, and Bhalchandra Nemade in 2014.",
      "mr": "वि. स. खांडेकर यांना \"ययाति\" कादंबरीसाठी १९७४ मध्ये मराठीतील पहिला ज्ञानपीठ पुरस्कार मिळाला."
    }
  },
  {
    "subject": "Marathi Grammar & Vocabulary",
    "aliases": [
      "Marathi",
      "Marathi & English"
    ],
    "topic": "संधी (Sandhi)",
    "questionType": "incorrect_statement_or_pair",
    "difficultyBand": "hard",
    "question": {
      "en": "Identify the INCORRECT Marathi Sandhi pair below:",
      "mr": "खालीलपैकी अयोग्य संधी विग्रह जोडी ओळखा:"
    },
    "options": {
      "en": [
        "सत् + आचार = सदाचार",
        "जगत् + नाथ = जगन्नाथ",
        "दुः + जन = दुर्जन",
        "मनः + रथ = मनरथ"
      ],
      "mr": [
        "सत् + आचार = सदाचार",
        "जगत् + नाथ = जगन्नाथ",
        "दुः + जन = दुर्जन",
        "मनः + रथ = मनरथ"
      ]
    },
    "correctOptionIndex": 3,
    "explanation": {
      "en": "मनः + रथ becomes मनोरथ (Visarga Ukar Sandhi), not मनरथ. The other three are grammatically accurate.",
      "mr": "मनः + रथ = मनोरथ (विसर्ग उकार संधी) होते, मनरथ नाही. त्यामुळे पर्याय ४ अयोग्य आहे."
    }
  },
  {
    "subject": "English Grammar & Comprehension",
    "aliases": [
      "English",
      "Marathi & English"
    ],
    "topic": "Clauses & Sentence Synthesis",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "question": {
      "en": "Identify the type of underlined subordinate clause: \"I know the village WHERE SHIVAJI MAHARAJ WAS BORN.\"",
      "mr": "\"I know the village WHERE SHIVAJI MAHARAJ WAS BORN.\" या वाक्यातील अधोरेखित गौण वाक्याचा (Subordinate Clause) प्रकार ओळखा."
    },
    "options": {
      "en": [
        "Noun Clause",
        "Adjective Clause",
        "Adverb Clause of Place",
        "Coordinate Clause"
      ],
      "mr": [
        "Noun Clause (नाम वाक्य)",
        "Adjective Clause (विशेषण वाक्य)",
        "Adverb Clause of Place",
        "Coordinate Clause"
      ]
    },
    "correctOptionIndex": 1,
    "explanation": {
      "en": "The clause \"where Shivaji Maharaj was born\" qualifies the antecedent noun \"the village\". Hence it functions as an Adjective Clause (not an Adverb Clause of Place).",
      "mr": "\"where Shivaji Maharaj was born\" हे उपवाक्य \"the village\" या नामाबद्दल अधिक माहिती देते, म्हणून ते Adjective Clause आहे."
    }
  },
  {
    "subject": "English Grammar & Comprehension",
    "aliases": [
      "English"
    ],
    "topic": "Question Tags & Subject-Verb Agreement",
    "questionType": "incorrect_statement_or_pair",
    "difficultyBand": "hard",
    "question": {
      "en": "Which of the following sentences has an INCORRECT Question Tag?",
      "mr": "खालीलपैकी कोणत्या वाक्याचा Question Tag अयोग्य (चुकीचा) आहे?"
    },
    "options": {
      "en": [
        "I am right, aren't I?",
        "Let us go for a walk, shall we?",
        "Everyone has submitted the form, haven't they?",
        "Hardly anyone came to the meeting, didn't they?"
      ],
      "mr": [
        "I am right, aren't I?",
        "Let us go for a walk, shall we?",
        "Everyone has submitted the form, haven't they?",
        "Hardly anyone came to the meeting, didn't they?"
      ]
    },
    "correctOptionIndex": 3,
    "explanation": {
      "en": "\"Hardly\" is a negative adverb, so the sentence carries a negative sense and requires a positive question tag: \"did they?\", not \"didn't they?\".",
      "mr": "\"Hardly\" हा नकारार्थी शब्द असल्याने त्याचा Question Tag होकारार्थी (\"did they?\") असावा, \"didn't they?\" नाही."
    }
  },
  {
    "subject": "English Grammar & Comprehension",
    "aliases": [
      "English",
      "Marathi & English"
    ],
    "topic": "Active/Passive & Voice",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "question": {
      "en": "Choose the correct Passive Voice for: \"Who taught you Marathi grammar?\"",
      "mr": "\"Who taught you Marathi grammar?\" या वाक्याचा अचूक Passive Voice पर्याय निवडा."
    },
    "options": {
      "en": [
        "By whom were you taught Marathi grammar?",
        "By whom was you taught Marathi grammar?",
        "Who was taught Marathi grammar by you?",
        "By whom are you taught Marathi grammar?"
      ],
      "mr": [
        "By whom were you taught Marathi grammar?",
        "By whom was you taught Marathi grammar?",
        "Who was taught Marathi grammar by you?",
        "By whom are you taught Marathi grammar?"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "\"Who\" changes to \"By whom\" in simple past tense with plural/second-person \"you\" taking auxiliary \"were\": \"By whom were you taught Marathi grammar?\"",
      "mr": "Simple Past Tense मध्ये \"Who\" चे \"By whom\" होते आणि \"you\" सोबत \"were\" वापरतात."
    }
  },
  {
    "subject": "RTI 2005 & Maharashtra RTS Act 2015",
    "aliases": [
      "GK & RTI/Revenue",
      "Polity & Governance"
    ],
    "topic": "RTI Act 2005 Timelines & Penalties",
    "questionType": "multi_statement_ab",
    "difficultyBand": "medium",
    "question": {
      "en": "Consider the following statements regarding the Right to Information Act, 2005:\nA. Under Section 7(1), if the information sought concerns the life or liberty of a person, it must be provided within 48 hours.\nB. Under Section 20, the Information Commission can impose a penalty of Rs. 250 per day, up to a maximum of Rs. 25,000, on an erring PIO.\nWhich statement(s) is/are correct?",
      "mr": "माहितीचा अधिकार अधिनियम, २००५ बाबत खालील विधाने विचारात घ्या:\nअ. कलम ७(१) नुसार मागितलेली माहिती एखाद्या व्यक्तीच्या जीवित व स्वातंत्र्याशी संबंधित असल्यास ती ४८ तासांच्या आत देणे बंधनकारक आहे.\nब. कलम २० नुसार दोषी जनमाहिती अधिकाऱ्यास प्रतिदिन ₹ २५० ते कमाल ₹ २५,००० पर्यंत दंड आकारला जाऊ शकतो.\nकोणते विधान बरोबर आहे?"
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
        "एकही नाही"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "Both A and B are exact statutory provisions of the RTI Act, 2005 (Normal timeline: 30 days; Life/Liberty: 48 hours under Sec 7(1); Penalty: Rs 250/day capped at Rs 25,000 under Sec 20(1)).",
      "mr": "दोन्ही विधाने अचूक आहेत: कलम ७(१) नुसार जीवित व स्वातंत्र्यासाठी ४८ तास (सामान्यत: ३० दिवस) व कलम २०(१) नुसार कमाल ₹ २५,००० दंड."
    }
  },
  {
    "subject": "RTI 2005 & Maharashtra RTS Act 2015",
    "aliases": [
      "GK & RTI/Revenue"
    ],
    "topic": "Maharashtra RTS Act 2015",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "question": {
      "en": "Under the Maharashtra Right to Public Services Act, 2015, what is the maximum tenure of the State Chief Commissioner for Right to Service?",
      "mr": "महाराष्ट्र लोकसेवा हक्क अधिनियम, २०१५ नुसार राज्य मुख्य सेवा हक्क आयुक्तांचा कार्यकाळ कमाल किती असतो?"
    },
    "options": {
      "en": [
        "3 years or age 65, whichever is earlier",
        "5 years or age 65, whichever is earlier",
        "5 years or age 70, whichever is earlier",
        "6 years or age 65, whichever is earlier"
      ],
      "mr": [
        "३ वर्षे किंवा वयाची ६५ वर्षे, जे आधी घडेल ते",
        "५ वर्षे किंवा वयाची ६५ वर्षे, जे आधी घडेल ते",
        "५ वर्षे किंवा वयाची ७० वर्षे, जे आधी घडेल ते",
        "६ वर्षे किंवा वयाची ६५ वर्षे, जे आधी घडेल ते"
      ]
    },
    "correctOptionIndex": 1,
    "explanation": {
      "en": "Under Section 14 of the Maharashtra Right to Public Services Act, 2015, the State Chief Commissioner and Commissioners hold office for 5 years or until attaining 65 years of age, whichever is earlier.",
      "mr": "महाराष्ट्र लोकसेवा हक्क कायदा २०१५ च्या कलम १४ नुसार मुख्य आयुक्तांचा कार्यकाळ ५ वर्षे किंवा वयाची ६५ वर्षे (जे आधी घडेल) इतका असतो."
    }
  },
  {
    "subject": "ICT & Cyber Security",
    "aliases": [
      "Engineering & General Science Fundamentals"
    ],
    "topic": "IT Act 2000 & Cyber Security",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "question": {
      "en": "Which section of the Information Technology Act, 2000 prescribes punishment for Identity Theft (dishonestly using another person's electronic signature or password)?",
      "mr": "माहिती तंत्रज्ञान कायदा, २००० च्या कोणत्या कलमाखाली ओळख चोरीसाठी शिक्षेची तरतूद आहे?"
    },
    "options": {
      "en": [
        "Section 43",
        "Section 66C",
        "Section 66E",
        "Section 67A"
      ],
      "mr": [
        "कलम ४३",
        "कलम ६६क (66C)",
        "कलम ६६इ (66E)",
        "कलम ६७अ (67A)"
      ]
    },
    "correctOptionIndex": 1,
    "explanation": {
      "en": "Section 66C of the IT Act, 2000 (added via 2008 amendment) deals with Identity Theft (up to 3 years imprisonment + Rs 1 lakh fine). Section 66E covers violation of privacy.",
      "mr": "कलम ६६क (66C) ओळख चोरीशी संबंधित आहे, तर कलम ६६इ (66E) गोपनीयतेच्या उल्लंघनाशी संबंधित आहे."
    }
  },
  {
    "subject": "Current Affairs & Human Rights",
    "aliases": [
      "Polity & Governance",
      "General Studies & Current Affairs"
    ],
    "topic": "Protection of Human Rights Act (2019 Amendment)",
    "questionType": "incorrect_statement_or_pair",
    "difficultyBand": "hard",
    "question": {
      "en": "Which statement regarding the Protection of Human Rights (Amendment) Act, 2019 is INCORRECT?",
      "mr": "मानवी हक्क संरक्षण (दुरुस्ती) कायदा, २०१९ बाबत खालीलपैकी कोणते विधान अयोग्य आहे?"
    },
    "options": {
      "en": [
        "Term of NHRC & SHRC Chairperson/Members was reduced from 5 years to 3 years (or age 70)",
        "Members are eligible for re-appointment",
        "Former Supreme Court Judges can also be appointed as NHRC Chairperson",
        "State Human Rights Commission Chairperson can only be a former Chief Justice of India"
      ],
      "mr": [
        "NHRC व SHRC अध्यक्ष/सदस्यांचा कार्यकाळ ५ वर्षांवरून ३ वर्षे (किंवा वय ७०) करण्यात आला",
        "सदस्य पुनर्नियुक्तीस पात्र असतात",
        "सर्वोच्च न्यायालयाचे माजी न्यायाधीशही NHRC अध्यक्ष होऊ शकतात",
        "राज्य मानवी हक्क आयोगाचे अध्यक्ष फक्त भारताचे माजी सरन्यायाधीशच होऊ शकतात"
      ]
    },
    "correctOptionIndex": 3,
    "explanation": {
      "en": "Statement 4 is incorrect: SHRC Chairperson is a former Chief Justice OR Judge of a High Court (not CJI).",
      "mr": "पर्याय ४ अयोग्य आहे: राज्य मानवी हक्क आयोगाचे अध्यक्ष उच्च न्यायालयाचे माजी मुख्य न्यायाधीश किंवा माजी न्यायाधीश असतात."
    }
  },
  {
    "subject": "Geotechnical & Foundation Engineering",
    "aliases": [],
    "topic": "Phase Relationships",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "question": {
      "en": "If the void ratio (e) of a soil sample is 0.50, what is its porosity (n)?",
      "mr": "एका मातीच्या नमुन्याचे रिक्त गुणोत्तर (e) ०.५० असल्यास, तिची सच्छिद्रता (n) किती असेल?"
    },
    "options": {
      "en": [
        "0.25 (25%)",
        "0.333 (33.3%)",
        "0.50 (50%)",
        "0.667 (66.7%)"
      ],
      "mr": [
        "०.२५ (२५%)",
        "०.३३३ (३३.३%)",
        "०.५० (५०%)",
        "०.६६७ (६६.७%)"
      ]
    },
    "correctOptionIndex": 1,
    "explanation": {
      "en": "Porosity n = e / (1 + e) = 0.50 / (1 + 0.50) = 0.50 / 1.50 = 1/3 ≈ 0.333 (33.3%).",
      "mr": "सच्छिद्रता n = e / (1 + e) = 0.50 / 1.50 = ०.३३३ (३३.३%)."
    }
  },
  {
    "subject": "Surveying, Transportation & Environmental",
    "aliases": [],
    "topic": "Wastewater Engineering (BOD)",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "question": {
      "en": "Standard 5-day Biochemical Oxygen Demand (BOD5) is measured at what incubation temperature?",
      "mr": "प्रमाणित ५-दिवसीय जैवरासायनिक ऑक्सिजन मागणी (BOD5) कोणत्या तापमानावर मोजली जाते?"
    },
    "options": {
      "en": [
        "15°C",
        "20°C",
        "27°C",
        "37°C"
      ],
      "mr": [
        "१५°C",
        "२०°C",
        "२७°C",
        "३७°C"
      ]
    },
    "correctOptionIndex": 1,
    "explanation": {
      "en": "Standard BOD5 is determined after 5 days of incubation in the dark at 20°C.",
      "mr": "प्रमाणित BOD5 चाचणी २०°C तापमानावर ५ दिवस अंधारात उबवून केली जाते."
    }
  },
  {
    "subject": "Thermodynamics, IC Engines & Heat Transfer",
    "aliases": [
      "Engineering & General Science Fundamentals"
    ],
    "topic": "Thermodynamic Cycles",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "question": {
      "en": "For the same compression ratio and heat rejection, which air-standard cycle gives the highest thermal efficiency?",
      "mr": "समान संपीडन गुणोत्तर व समान उष्णता उत्सर्जनासाठी कोणत्या चक्राची औष्णिक कार्यक्षमता सर्वाधिक असते?"
    },
    "options": {
      "en": [
        "Diesel Cycle",
        "Dual Cycle",
        "Otto Cycle",
        "Brayton Cycle"
      ],
      "mr": [
        "डिझेल चक्र",
        "ड्युअल चक्र",
        "ऑटो चक्र",
        "ब्रेटन चक्र"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "For a fixed compression ratio, η_Otto > η_Dual > η_Diesel because heat is added at constant volume in the Otto cycle.",
      "mr": "समान संपीडन गुणोत्तरासाठी ऑटो चक्राची कार्यक्षमता ड्युअल व डिझेल चक्रापेक्षा जास्त असते कारण ऑटो चक्रात उष्णता स्थिर आकारमानावर दिली जाते."
    }
  },
  {
    "subject": "Theory of Machines, Design & Manufacturing",
    "aliases": [],
    "topic": "Failure Theories",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "question": {
      "en": "Which theory of failure is most accurate and widely preferred for ductile materials under static loading?",
      "mr": "तंतूक्षम पदार्थांच्या स्थिर भार डिझाइनसाठी कोणता विफलता सिद्धांत सर्वाधिक अचूक मानला जातो?"
    },
    "options": {
      "en": [
        "Maximum Principal Stress Theory (Rankine)",
        "Maximum Shear Stress Theory (Tresca)",
        "Distortion Energy Theory (Von Mises-Hencky)",
        "Maximum Principal Strain Theory (St. Venant)"
      ],
      "mr": [
        "कमाल मुख्य ताण सिद्धांत",
        "कमाल कर्तन ताण सिद्धांत",
        "विकृती ऊर्जा सिद्धांत",
        "कमाल विकृती सिद्धांत"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "Distortion Energy Theory (Von Mises) matches experimental yield data for ductile metals most accurately; Tresca is slightly more conservative.",
      "mr": "तंतूक्षम धातूंसाठी विकृती ऊर्जा सिद्धांत प्रयोगनिष्ठ परिणामांशी सर्वाधिक अचूक जुळतो."
    }
  },
  {
    "subject": "Electrical Circuits, Machines & Power Systems",
    "aliases": [],
    "topic": "Transformers",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "question": {
      "en": "A transformer attains maximum efficiency at the load where:",
      "mr": "ट्रान्सफॉर्मरची कार्यक्षमता कमाल कधी असते?"
    },
    "options": {
      "en": [
        "Copper loss equals twice the Core (Iron) loss",
        "Variable Copper loss equals constant Core (Iron) loss",
        "Core loss is zero",
        "Power factor is zero lagging"
      ],
      "mr": [
        "ताम्र हानी लोह हानीच्या दुप्पट असते तेव्हा",
        "बदलणारी ताम्र हानी ही स्थिर लोह हानीच्या समान असते तेव्हा",
        "लोह हानी शून्य असते तेव्हा",
        "पॉवर फॅक्टर शून्य असतो तेव्हा"
      ]
    },
    "correctOptionIndex": 1,
    "explanation": {
      "en": "Maximum transformer efficiency occurs when variable I²R copper losses equal constant core (hysteresis + eddy current) iron losses.",
      "mr": "जेव्हा बदलणारी ताम्र हानी ही स्थिर लोह हानीच्या बरोबरीची होते तेव्हा कमाल कार्यक्षमता मिळते."
    }
  },
  {
    "subject": "Agronomy & Crop Production",
    "aliases": [],
    "topic": "Maharashtra Agro-Climatic Zones",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "question": {
      "en": "Into how many official Agro-Climatic Zones is Maharashtra State divided?",
      "mr": "महाराष्ट्र राज्याचे अधिकृतपणे किती कृषी-हवामान विभागांमध्ये विभाजन केले आहे?"
    },
    "options": {
      "en": [
        "6 zones",
        "7 zones",
        "9 zones",
        "12 zones"
      ],
      "mr": [
        "६ विभाग",
        "७ विभाग",
        "९ विभाग",
        "१२ विभाग"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "Maharashtra is divided into 9 Agro-Climatic Zones based on rainfall, soil type, and topography (ranging from South Konkan Coastal to Eastern Vidarbha).",
      "mr": "पर्जन्यमान, मृदा आणि भूरचनेनुसार महाराष्ट्राचे ९ कृषी-हवामान विभाग करण्यात आले आहेत."
    }
  },
  {
    "subject": "Soil Science & Agricultural Chemistry",
    "aliases": [],
    "topic": "Plant Nutrient Deficiencies",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "question": {
      "en": "Deficiency of which immobile micronutrient causes \"Blossom End Rot\" in tomato and death of terminal buds?",
      "mr": "कोणत्या अचल अन्नद्रव्याच्या कमतरतेमुळे टोमॅटोमध्ये फळाच्या टोकाचा कुजवा रोग व शेंड्याची वाढ खुंटते?"
    },
    "options": {
      "en": [
        "Nitrogen",
        "Potassium",
        "Calcium",
        "Magnesium"
      ],
      "mr": [
        "नायट्रोजन",
        "पोटॅशियम",
        "कॅल्शियम",
        "मॅग्नेशियम"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "Calcium (Ca) is immobile in phloem; its deficiency appears first in young meristems/terminal buds and causes Blossom End Rot in tomato.",
      "mr": "कॅल्शियम वनस्पतींमध्ये अचल असल्याने त्याची कमतरता नवीन कोवळ्या शेंड्यांवर व फळांवर दिसते."
    }
  },
  {
    "subject": "Genetics, Plant Breeding & Biotechnology",
    "aliases": [],
    "topic": "Seed Certification Tag Colors",
    "questionType": "match_the_pairs",
    "difficultyBand": "medium",
    "question": {
      "en": "Match the Seed Classes with their standard Certification Tag Colors: 1. Breeder Seed — i. Golden Yellow 2. Foundation Seed — ii. White 3. Registered Seed — iii. Purple 4. Certified Seed — iv. Azure Blue",
      "mr": "बियाणे वर्ग व त्यांच्या प्रमाणन टॅगचे रंग जुळवा: १. पैदासकार बियाणे — i. सोनेरी पिवळा २. पायाभूत बियाणे — ii. पांढरा ३. नोंदणीकृत बियाणे — iii. जांभळा ४. प्रमाणित बियाणे — iv. आकाशी निळा"
    },
    "options": {
      "en": [
        "1-i, 2-ii, 3-iii, 4-iv",
        "1-ii, 2-i, 3-iii, 4-iv",
        "1-i, 2-iii, 3-ii, 4-iv",
        "1-iv, 2-ii, 3-iii, 4-i"
      ],
      "mr": [
        "१-i, २-ii, ३-iii, ४-iv",
        "१-ii, २-i, ३-iii, ४-iv",
        "१-i, २-iii, ३-ii, ४-iv",
        "१-iv, २-ii, ३-iii, ४-i"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Under Indian Seed Certification rules: Breeder = Golden Yellow, Foundation = White, Registered = Purple, Certified = Azure Blue.",
      "mr": "पैदासकार = सोनेरी पिवळा, पायाभूत = पांढरा, नोंदणीकृत = जांभळा, प्रमाणित = आकाशी निळा."
    }
  },
  {
    "subject": "Horticulture, Entomology, Pathology & Agri Extension",
    "aliases": [],
    "topic": "Horticulture in Maharashtra",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "question": {
      "en": "The National Research Centre for Pomegranate (NRCP) is located in which district of Maharashtra?",
      "mr": "राष्ट्रीय डाळिंब संशोधन केंद्र (NRCP) महाराष्ट्रातील कोणत्या जिल्ह्यात स्थित आहे?"
    },
    "options": {
      "en": [
        "Nashik",
        "Solapur",
        "Pune",
        "Jalgaon"
      ],
      "mr": [
        "नाशिक",
        "सोलापूर",
        "पुणे",
        "जळगाव"
      ]
    },
    "correctOptionIndex": 1,
    "explanation": {
      "en": "ICAR-National Research Centre on Pomegranate (NRCP) is located at Kegaon, Solapur; NRC Grapes is in Pune and NRC Citrus is in Nagpur.",
      "mr": "राष्ट्रीय डाळिंब संशोधन केंद्र केगाव (सोलापूर) येथे आहे; तर द्राक्ष संशोधन केंद्र पुणे व लिंबूवर्गीय फळे नागपूर येथे आहे."
    }
  },
  {
    "subject": "Silviculture & Forest Management",
    "aliases": [],
    "topic": "Champion & Seth Classification",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "question": {
      "en": "In Champion & Seth's revised classification of Indian forests, how many major forest type groups are recognized?",
      "mr": "चॅम्पियन आणि सेठ यांच्या भारतीय वन वर्गीकरणानुसार एकूण किती प्रमुख वन प्रकार गट मानले आहेत?"
    },
    "options": {
      "en": [
        "10 groups",
        "12 groups",
        "16 groups",
        "20 groups"
      ],
      "mr": [
        "१० गट",
        "१२ गट",
        "१६ गट",
        "२० गट"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "Champion & Seth (1968) classified Indian forests into 16 major forest type groups (further divided into 221 subtypes).",
      "mr": "चॅम्पियन व सेठ (१९६८) यांनी भारतीय वनांचे १६ प्रमुख गटांमध्ये वर्गीकरण केले आहे."
    }
  },
  {
    "subject": "Wildlife Biology & Conservation",
    "aliases": [],
    "topic": "Maharashtra Tiger Reserves",
    "questionType": "multi_statement_ab",
    "difficultyBand": "medium",
    "question": {
      "en": "Consider the following Tiger Reserves in Maharashtra:\nA. Tadoba-Andhari Tiger Reserve is located in Chandrapur district.\nB. Melghat Tiger Reserve is located in the Satpura ranges of Amravati district.\nWhich statement(s) is/are correct?",
      "mr": "महाराष्ट्रातील व्याघ्र प्रकल्पांबाबत विधाने विचारात घ्या:\nअ. ताडोबा-अंधारी व्याघ्र प्रकल्प चंद्रपूर जिल्ह्यात स्थित आहे.\nब. मेळघाट व्याघ्र प्रकल्प अमरावती जिल्ह्यातील सातपुडा पर्वतरांगेत आहे.\nकोणते विधान बरोबर आहे?"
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
        "एकही नाही"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "Both are true: Melghat (1973-74, one of India's first 9 Project Tiger reserves) is in Amravati, and Tadoba-Andhari is in Chandrapur.",
      "mr": "दोन्ही विधाने अचूक आहेत: मेळघाट (अमरावती) आणि ताडोबा-अंधारी (चंद्रपूर)."
    }
  },
  {
    "subject": "Forest Mensuration, Surveying & Utilization",
    "aliases": [],
    "topic": "Timber Measurement",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "question": {
      "en": "In Indian forestry practice, Diameter at Breast Height (DBH) is measured at what height above ground level?",
      "mr": "भारतीय वनमापन पद्धतीत वृक्षाचा व्यास (DBH) जमिनीपासून किती उंचीवर मोजला जातो?"
    },
    "options": {
      "en": [
        "1.00 meter",
        "1.37 meters (4 ft 6 in)",
        "1.80 meters",
        "2.00 meters"
      ],
      "mr": [
        "१.०० मीटर",
        "१.३७ मीटर (४ फूट ६ इंच)",
        "१.८० मीटर",
        "२.०० मीटर"
      ]
    },
    "correctOptionIndex": 1,
    "explanation": {
      "en": "In India (and Commonwealth forestry), standard DBH is measured at 1.37 meters (4 ft 6 inches) above ground level.",
      "mr": "भारतात वृक्षाचा मानक व्यास (DBH) जमिनीपासून १.३७ मीटर उंचीवर मोजला जातो."
    }
  },
  {
    "subject": "Forest Legislation, Policy & Soil/Watershed",
    "aliases": [],
    "topic": "Indian Forest Act 1927",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "question": {
      "en": "Under the Indian Forest Act, 1927, which chapter and sections govern the constitution of \"Reserved Forests\"?",
      "mr": "भारतीय वन अधिनियम, १९२७ मधील कोणत्या प्रकरण व कलमांन्वये \"राखीव वने\" घोषित केली जातात?"
    },
    "options": {
      "en": [
        "Chapter II (Sections 3 to 27)",
        "Chapter III (Section 28)",
        "Chapter IV (Sections 29 to 34)",
        "Chapter IX (Sections 52 to 69)"
      ],
      "mr": [
        "प्रकरण II (कलम ३ ते २७)",
        "प्रकरण III (कलम २८)",
        "प्रकरण IV (कलम २९ ते ३४)",
        "प्रकरण IX (कलम ५२ ते ६९)"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "In IFA 1927: Chapter II (Sec 3–27) = Reserved Forests; Chapter III (Sec 28) = Village Forests; Chapter IV (Sec 29–34) = Protected Forests.",
      "mr": "भारतीय वन कायदा १९२७: प्रकरण II (कलम ३-२७) राखीव वने, प्रकरण III (कलम २८) ग्राम वने, प्रकरण IV (कलम २९-३४) संरक्षित वने."
    }
  },
  {
    "subject": "Book-keeping & Accountancy",
    "aliases": [],
    "topic": "Golden Rules of Accounting",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "question": {
      "en": "In Double Entry Book-keeping, which accounting rule applies to a \"Nominal Account\" (such as Salary or Rent)?",
      "mr": "द्वि-नोंद पुस्तपालन पद्धतीत नाममात्र खात्याला कोणता नियम लागू होतो?"
    },
    "options": {
      "en": [
        "Debit the Receiver, Credit the Giver",
        "Debit what comes in, Credit what goes out",
        "Debit all expenses & losses, Credit all incomes & gains",
        "Debit assets, Credit liabilities only"
      ],
      "mr": [
        "घेणाऱ्याला नावे, देणाऱ्याला जमा",
        "जे येते ते नावे, जे जाते ते जमा",
        "सर्व खर्च व तोटे नावे, सर्व उत्पन्न व नफा जमा",
        "फक्त मालमत्ता नावे, देणी जमा"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "Personal Account: Debit the receiver, Credit the giver. Real Account: Debit what comes in, Credit what goes out. Nominal Account: Debit all expenses & losses, Credit all incomes & gains.",
      "mr": "वैयक्तिक खाते: घेणारा नावे, देणारा जमा; वास्तविक खाते: येणारे नावे, जाणारे जमा; नाममात्र खाते: खर्च व तोटे नावे, उत्पन्न व नफा जमा."
    }
  },
  {
    "subject": "Insurance Principles & IRDAI",
    "aliases": [],
    "topic": "Principles of Insurance",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "question": {
      "en": "Which principle of insurance allows an insurer, after paying a claim to the insured, to step into the shoes of the insured to recover damages from a responsible third party?",
      "mr": "विम्याच्या कोणत्या तत्त्वानुसार विमाधारकाला नुकसानभरपाई दिल्यानंतर विमा कंपनीला तिसऱ्या जबाबदार पक्षाकडून ती रक्कम वसूल करण्याचा हक्क प्राप्त होतो?"
    },
    "options": {
      "en": [
        "Principle of Utmost Good Faith",
        "Principle of Subrogation",
        "Principle of Causa Proxima",
        "Principle of Contribution"
      ],
      "mr": [
        "परम सद्भाव तत्त्व",
        "स्थानापन्नता तत्त्व",
        "निकटतम कारण तत्त्व",
        "अंशदान तत्त्व"
      ]
    },
    "correctOptionIndex": 1,
    "explanation": {
      "en": "Subrogation prevents the insured from making a profit by recovering twice (once from insurer and once from the negligent third party).",
      "mr": "स्थानापन्नता तत्त्वानुसार विमाधारकाला दुहेरी नफा मिळू नये म्हणून भरपाईनंतर तिसऱ्या पक्षाविरुद्धचे हक्क विमा कंपनीकडे जातात."
    }
  },
  {
    "subject": "Registration, Stamp Acts & Property Law Basics",
    "aliases": [],
    "topic": "Registration Act 1908",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "question": {
      "en": "Under Section 23 of the Registration Act, 1908, within how many months from the date of execution must a document (other than a Will) ordinarily be presented for registration?",
      "mr": "नोंदणी अधिनियम, १९०८ च्या कलम २३ नुसार (मृत्युपत्र वगळता) दस्तऐवज निष्पादित केल्याच्या तारखेपासून साधारणपणे किती महिन्यांत नोंदणीसाठी सादर करावा लागतो?"
    },
    "options": {
      "en": [
        "1 month",
        "3 months",
        "4 months",
        "6 months"
      ],
      "mr": [
        "१ महिना",
        "३ महिने",
        "४ महिने",
        "६ महिने"
      ]
    },
    "correctOptionIndex": 2,
    "explanation": {
      "en": "Under Section 23 of the Registration Act, 1908, a document other than a Will must be presented within 4 months from execution (extendable by up to 4 more months under Section 25 on fine).",
      "mr": "कलम २३ नुसार दस्तऐवज ४ महिन्यांच्या आत सादर करावा लागतो (कलम २५ अन्वये दंडासह आणखी ४ महिने मुदतवाढ मिळू शकते)."
    }
  },
  {
    "subject": "Indian Polity & Parliamentary Procedures",
    "aliases": [
      "Polity"
    ],
    "topic": "Parliamentary Cut Motions",
    "questionType": "match_the_pairs",
    "difficultyBand": "hard",
    "question": {
      "en": "Match the Parliamentary Cut Motions with their symbolic reductions:\n1. Policy Cut Motion — i. Amount reduced to Re. 1\n2. Economy Cut Motion — ii. Amount reduced by a specified sum\n3. Token Cut Motion — iii. Amount reduced by Rs. 100",
      "mr": "संसदीय कपात प्रस्तावांच्या योग्य जोड्या जुळवा:\n१. धोरण कपात — i. मागणीची रक्कम ₹ १ पर्यंत कमी करणे\n२. काटकसर कपात — ii. ठराविक रकमेने कपात सुचविणे\n३. लाक्षणिक कपात — iii. मागणीतून ₹ १०० कमी करणे"
    },
    "options": {
      "en": [
        "1-i, 2-ii, 3-iii",
        "1-ii, 2-i, 3-iii",
        "1-iii, 2-ii, 3-i",
        "1-i, 2-iii, 3-ii"
      ],
      "mr": [
        "१-i, २-ii, ३-iii",
        "१-ii, २-i, ३-iii",
        "१-iii, २-ii, ३-i",
        "१-i, २-iii, ३-ii"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Policy Cut reduces demand to Re. 1 (disapproval of policy); Economy Cut reduces by a specified amount; Token Cut reduces by Rs. 100 to ventilate a specific grievance.",
      "mr": "धोरण कपात म्हणजे मागणीची रक्कम ₹ १ पर्यंत घटवणे; काटकसर कपात म्हणजे ठराविक रकमेची कपात; लाक्षणिक कपात म्हणजे विशिष्ट तक्रार मांडण्यासाठी ₹ १०० ची घट करणे."
    }
  },
  {
    "subject": "Maharashtra Land Revenue, RTI 2005 & RTS 2015",
    "aliases": [
      "RTI 2005 & Maharashtra RTS Act 2015"
    ],
    "topic": "Maharashtra Land Revenue Code 1966 — Village Form VII/XII",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "question": {
      "en": "Under the Maharashtra Land Revenue Code, 1966, which village record form combines Village Form VII (Record of Rights) and Village Form XII (Register of Crops)?",
      "mr": "महाराष्ट्र जमीन महसूल संहिता, १९६६ अंतर्गत कोणते गाव नमुना पत्रक हे गाव नमुना ७ (अधिकार अभिलेख) आणि गाव नमुना १२ (पिकांची नोंदवही) यांचा एकत्रित अभिलेख असते?"
    },
    "options": {
      "en": [
        "7/12 Extract (Satbara Utara)",
        "Village Form 8-A",
        "Ferfar (Mutation) Register VI",
        "Nistar Patrak"
      ],
      "mr": [
        "७/१२ उतारा (सातबारा उतारा)",
        "गाव नमुना ८-अ",
        "फेरफार नोंदवही (नमुना ६)",
        "निस्तार पत्रक"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "The 7/12 Extract combines Village Form VII (ownership & occupancy rights) and Village Form XII (seasonal crop cultivation details) maintained by the Talathi.",
      "mr": "तलाठ्यामार्फत ठेवल्या जाणाऱ्या सातबारा उताऱ्यात गाव नमुना ७ (मालकी व वहिवाट हक्क) आणि गाव नमुना १२ (हंगामी पीक पाहणी) यांचा समावेश होतो."
    }
  },
  {
    "subject": "Maharashtra Land Revenue, RTI 2005 & RTS 2015",
    "aliases": [],
    "topic": "MLRC 1966 — Mutation Entries (Section 149-150)",
    "questionType": "multi_statement_ab",
    "difficultyBand": "medium",
    "question": {
      "en": "Consider the following statements regarding Mutation (Ferfar) under the Maharashtra Land Revenue Code, 1966:\nStatement A: Any person acquiring right in land by succession or registered deed must report it to the Talathi within 3 months.\nStatement B: Only the Sub-Divisional Officer (SDO), and never the Circle Officer, can certify an undisputed mutation entry.",
      "mr": "महाराष्ट्र जमीन महसूल संहिता, १९६६ मधील फेरफार नोंदींबाबत खालील विधानांचा विचार करा:\nविधान अ: वारसाहक्काने किंवा नोंदणीकृत दस्ताने जमिनीचा हक्क प्राप्त झाल्याची वर्दी ३ महिन्यांच्या आत तलाठ्याला देणे आवश्यक असते.\nविधान ब: बिनतक्रार फेरफार नोंद प्रमाणित करण्याचे अधिकार केवळ उपविभागीय अधिकाऱ्यांनाच असतात, मंडळ अधिकाऱ्यांना नसतात."
    },
    "options": {
      "en": [
        "Only Statement A is correct",
        "Only Statement B is correct",
        "Both A and B are correct",
        "Neither A nor B is correct"
      ],
      "mr": [
        "फक्त विधान अ बरोबर आहे",
        "फक्त विधान ब बरोबर आहे",
        "अ आणि ब दोन्ही बरोबर आहेत",
        "अ आणि ब दोन्ही चूक आहेत"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Under Section 149 of MLRC 1966, acquisition of rights must be reported within 3 months. Circle Officers/Tahsildars certify undisputed mutation entries after the 15-day notice period under Section 150.",
      "mr": "कलम १४९ नुसार हक्क प्राप्तीची वर्दी ३ महिन्यांत द्यावी लागते; कलम १५० अंतर्गत १५ दिवसांच्या नोटीस मुदतीनंतर मंडळ अधिकारी/तहसीलदार बिनतक्रार फेरफार प्रमाणित करतात."
    }
  },
  {
    "subject": "Motor Vehicles Act 1988 & CMVR 1989",
    "aliases": [],
    "topic": "Motor Vehicles Act 1988 & CMVR 1989",
    "questionType": "direct_factual",
    "difficultyBand": "easy",
    "question": {
      "en": "Which section inserted by the Motor Vehicles (Amendment) Act, 2019 grants legal protection from civil and criminal liability to a \"Good Samaritan\" who renders emergency medical or non-medical assistance to a road accident victim?",
      "mr": "मोटार वाहन (सुधारणा) अधिनियम, २०१९ द्वारे समाविष्ट केलेले कोणते कलम रस्ते अपघातातील जखमी व्यक्तीला तात्काळ मदत करणाऱ्या सुहृद व्यक्तीला दिवाणी व फौजदारी जबाबदारीपासून कायदेशीर संरक्षण देते?"
    },
    "options": {
      "en": [
        "Section 134A",
        "Section 185",
        "Section 112",
        "Section 166"
      ],
      "mr": [
        "कलम १३४-अ",
        "कलम १८५",
        "कलम ११२",
        "कलम १६६"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "Section 134A of the Motor Vehicles Act, 1988 (added in 2019) protects Good Samaritans from civil or criminal liability and harassment when assisting accident victims.",
      "mr": "मोटार वाहन अधिनियम, १९८८ चे कलम १३४-अ (२०१९ मध्ये जोडलेले) अपघातग्रस्तांना मदत करणाऱ्या सुहृद व्यक्तीस दिवाणी वा फौजदारी कारवाईपासून आणि छळापासून संरक्षण प्रदान करते."
    }
  },
  {
    "subject": "Manufacturing, Metallurgy & Engineering Metrology",
    "aliases": [
      "Manufacturing & Machine Design"
    ],
    "topic": "Iron-Carbon Equilibrium Diagram",
    "questionType": "direct_factual",
    "difficultyBand": "medium",
    "question": {
      "en": "In the Iron-Carbon equilibrium diagram, what microstructure is formed when Austenite containing 0.8% carbon decomposes at the eutectoid temperature of 727°C?",
      "mr": "लोह-कार्बन समतोल आकृतीमध्ये, ०.८% कार्बन असलेले ऑस्टेनाइट ७२७°C या युटेक्टॉइड तापमानाला विघटित होऊन कोणती सूक्ष्मरचना तयार होते?"
    },
    "options": {
      "en": [
        "Pearlite",
        "Ledeburite",
        "Martensite",
        "Spheroidite"
      ],
      "mr": [
        "पर्लाइट",
        "लेडेब्युराइट",
        "मार्टेन्साइट",
        "स्फेरॉइडाइट"
      ]
    },
    "correctOptionIndex": 0,
    "explanation": {
      "en": "The eutectoid reaction at 727°C and ~0.8% carbon transforms Austenite into Pearlite (alternating lamellae of Ferrite and Cementite). Martensite is formed by rapid quenching.",
      "mr": "७२७°C तापमानाला आणि ०.८% कार्बन असताना युटेक्टॉइड अभिक्रियेद्वारे ऑस्टेनाइटचे रूपांतर पर्लाइटमध्ये (फेराइट आणि सिमेंटाइटचे एकाआड एक थर) होते. मार्टेन्साइट हे जलद थंड करण्याच्या प्रक्रियेतून तयार होते."
    }
  }
];
