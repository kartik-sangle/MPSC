import type { QuestionArchetype } from '../../../server/src/types';

export interface LoksevaPaperQuestion {
  id: string;
  questionNumber: number;
  subject: string;
  topic: string;
  questionType: QuestionArchetype;
  question: { mr: string; en: string };
  options: { mr: [string, string, string, string]; en: [string, string, string, string] };
  correctOptionIndex: 0 | 1 | 2 | 3;
  printedKeyOptionNumber: number;
  blindSolve1: number | null;
  blindSolve2: number | null;
  explanation: { mr: string; en: string };
  verificationStatus: 'verified_syllabus' | 'needs_verification';
  mathVerifiedByCode?: boolean;
  ocrConfidence: 'high' | 'medium' | 'low';
  source: string;
  sourcePage: string;
  figureUrl?: string;
}

export interface LoksevaPaperMeta {
  paperId: string;
  titleEn: string;
  titleMr: string;
  subtitleEn: string;
  subtitleMr: string;
  sourceCredit: string;
  questionCount: number;
  maxMarks: number;
  durationMinutes: number;
  marksPerCorrect: number;
  negativeMarksPerIncorrect: number;
  defaultTrackId: 'group_c';
  questions: LoksevaPaperQuestion[];
}

export const LOKSEVA_PRACTICE_PAPERS: LoksevaPaperMeta[] = [
  {
    paperId: 'lokseva_comprehensive_test_1',
    titleEn: 'Comprehensive Test - 1 — General Ability Test (2026)',
    titleMr: 'Comprehensive Test - 1 - सामान्य क्षमता चाचणी',
    subtitleEn: 'Maharashtra Group-C Services Combined Preliminary Exam • Fixed Booklet Order',
    subtitleMr: 'महाराष्ट्र गट-क सेवा संयुक्त पूर्व परीक्षा, २०२६ • मूळ छापील क्रम',
    sourceCredit: 'Source: Lokseva Academy, Pune',
    questionCount: 100,
    maxMarks: 100,
    durationMinutes: 60,
    marksPerCorrect: 1.0,
    negativeMarksPerIncorrect: 0.25,
    defaultTrackId: 'group_c',
    questions: [
  {
    "id": "lokseva_ct1_q1",
    "questionNumber": 1,
    "subject": "History",
    "topic": "Prarthana Samaj & Social Reform Movements",
    "questionType": "direct_factual",
    "question": {
      "mr": "प्रार्थना समाजाबाबत पुढीलपैकी कोणती विधाने बरोबर आहेत ?\nअ. या समाजाने सामाजिक सुधारणांपेक्षा धार्मिक सुधारणांवर अधिक भर दिला होता.\nब. या समाजाचे घोषवाक्य 'Love of God in the Service of the Man' असे होते.\nक. 'सुबोध पत्रिका' हे या समाजाचे मुखपत्र होते.\nड. 'सर्व साक्षी जगत्पती । त्याला नकोच कोणाची मध्यस्थी ।।' हे या समाजाचे तत्व होते.",
      "en": "Which of the following statements regarding the Prarthana Samaj are correct?\na. This Samaj laid greater emphasis on religious reforms than social reforms.\nb. The motto of this Samaj was 'Love of God in the Service of the Man'.\nc. 'Subodh Patrika' was the mouthpiece of this Samaj.\nd. 'God is the witness to all; He requires no mediator' this was the principle of Samaj."
    },
    "options": {
      "mr": [
        "फक्त अ, ब आणि क",
        "फक्त अ आणि क",
        "फक्त ब आणि क",
        "वरीलपैकी सर्व"
      ],
      "en": [
        "a, b and c only",
        "a and c only",
        "b and c only",
        "All of the above"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "प्रार्थना समाजाने धार्मिक सुधारणांपेक्षा सामाजिक सुधारणांवर अधिक भर दिला होता, त्यामुळे विधान अ चुकीचे आहे. विधान ब, क आणि ड बरोबर आहेत. 'Love of God in the Service of the Man' हे घोषवाक्य, 'सुबोध पत्रिका' हे मुखपत्र आणि मध्यस्थीशिवाय भक्ती हे या समाजाचे तत्त्व होते.",
      "en": "Statement 'a' is incorrect because Prarthana Samaj placed greater emphasis on social reforms along with religious reforms. Statements b, c, and d are correct. 'Love of God in the Service of the Man' was the motto, 'Subodh Patrika' was the mouthpiece, and direct communion with God without mediators was its principle."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 2"
  },
  {
    "id": "lokseva_ct1_q2",
    "questionNumber": 2,
    "subject": "History",
    "topic": "1857 Revolt",
    "questionType": "direct_factual",
    "question": {
      "mr": "1857 च्या उठावातील ठिकाणे व इंग्रज अधिकाऱ्यांनी केलेला बिमोड यांच्या योग्य जोड्या जुळवा.\nठिकाण\nअ) पेठ (नाशिक)\nब) सोलापूर\nक) नरगुंद\nड) औरंगाबाद\nइंग्रज अधिकारी\n1) कॅ. अॅबॉट, स्पीड, गिल\n2) लेफ्टनंट ग्लासपुल\n3) कॅप्टन कॅम्पबेल\n4) जॉन मालकम, मॅनसन, फ्रॅक सुटर\nपर्यायी उत्तरे :\n   अ ब क ड\n(1) 1 2 3 4\n(2) 2 3 4 1\n(3) 2 4 3 1\n(4) 4 1 2 3",
      "en": "Match the correct pairs of places in the uprising of 1857 and their suppression by British officers.\nPlace\na) Peth (Nashik)\nb) Solapur\nc) Nargund\nd) Aurangabad\nBritish Officer\n1) Capt. Abbott, Speed, Gill\n2) Lieutenant Glasspoole\n3) Captain Campbell\n4) John Malcolm, Manson, Frank Souter\nAnswer Options :\n   a b c d\n(1) 1 2 3 4\n(2) 2 3 4 1\n(3) 2 4 3 1\n(4) 4 1 2 3"
    },
    "options": {
      "mr": [
        "(1) 1 2 3 4",
        "(2) 2 3 4 1",
        "(3) 2 4 3 1",
        "(4) 4 1 2 3"
      ],
      "en": [
        "(1) 1 2 3 4",
        "(2) 2 3 4 1",
        "(3) 2 4 3 1",
        "(4) 4 1 2 3"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "१८५७ च्या उठावातील पेठचा लढा ग्लासपुलने, सोलापूर कॅम्पबेलने, नरगुंद जॉन मालकमने व औरंगाबाद कॅप्टन अॅबॉटने मोडला.",
      "en": "The 1857 uprisings at Peth was suppressed by Glasspoole, Solapur by Campbell, Nargund by Malcolm, and Aurangabad by Abbott."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 2"
  },
  {
    "id": "lokseva_ct1_q3",
    "questionNumber": 3,
    "subject": "History",
    "topic": "Social Organizations",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालील वर्णन हे कोणत्या संघटनेशी संबंधित आहे.\nअ. कामगारांचे कल्याण साधणे हे या सभेचे मुख्य ध्येय होते.\nब. या सभेची स्थापना मुंबई येथे झाली होती.\nक. या सभेच्या उद्दिष्टांमध्ये कामगारांना शिक्षण देणे व कायदेविषयक सल्ला देणे यांचा समावेश होता.\nड. या संघटनेला सत्यशोधक समाजाकडून अर्थसहाय्य मिळत असे.",
      "en": "The following description is related to which organisation?\na. Promoting the welfare of workers was the main aim of this Sabha.\nb. This Sabha was established in Mumbai.\nc. The objectives of this Sabha included imparting education and providing legal advice to workers.\nd. This organisation used to receive financial assistance from the Satyashodhak Samaj."
    },
    "options": {
      "mr": [
        "सोशल सर्व्हिस लीग",
        "ऑल इंडिया ट्रेड युनियन काँग्रेस (आयटक)",
        "कामगार हितवर्धक सभा",
        "बॉम्बे मिल हँड असोसिएशन"
      ],
      "en": [
        "Social Service League",
        "All India Trade Union Congress (AITUC)",
        "Kamgar Hitwardhak Sabha",
        "Bombay Mill Hands Association"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "कामगार हितवर्धक सभेची स्थापना मुंबईत झाली, ती कामगारांच्या कल्याणासाठी झटत असे व तिला सत्यशोधक समाजाकडून मदत मिळे.",
      "en": "Kamgar Hitwardhak Sabha was established in Mumbai for labor welfare and received financial assistance from Satyashodhak Samaj."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 3"
  },
  {
    "id": "lokseva_ct1_q4",
    "questionNumber": 4,
    "subject": "History",
    "topic": "Modern Indian History",
    "questionType": "direct_factual",
    "question": {
      "mr": "'आपण भांडवलदार आणि उद्योजक बनले पाहिजे', 'व्यापाऱ्यांचे, यंत्र निर्मात्यांचे व दुकानदारांचे राष्ट्र बनले पाहिजे' असे विधान खालीलपैकी कोणी केले होते ?",
      "en": "Who among the following made the statement, 'We should become capitalists and entrepreneurs', 'We should become a nation of traders, machine manufacturers and shopkeepers'?"
    },
    "options": {
      "mr": [
        "दादाभाई नौरोजी",
        "न्या. म. गो. रानडे",
        "लोकमान्य टिळक",
        "गोपाळ कृष्ण गोखले"
      ],
      "en": [
        "Dadabhai Naoroji",
        "Justice M. G. Ranade",
        "Lokmanya Tilak",
        "Gopal Krishna Gokhale"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "हे प्रसिद्ध विधान न्यायमूर्ती म. गो. रानडे यांनी भारतातील औद्योगिक विकासाच्या संदर्भात केले होते.",
      "en": "This famous statement regarding industrial development in India was made by Justice M. G. Ranade."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 4"
  },
  {
    "id": "lokseva_ct1_q5",
    "questionNumber": 5,
    "subject": "History",
    "topic": "Freedom Struggle in Maharashtra",
    "questionType": "direct_factual",
    "question": {
      "mr": "क्रांतिकारकांच्या कार्यविषयी योग्य जोड्या लावा:\nकार्य:\nअ) बीडचा उठाव\nब) शिवाजी क्लब\nक) यवतमाळ गुप्त संघटना\nड) ठाणे असोसिएशन\nक्रांतिकारक:\n1) डॉ. सिद्धनाथ काणे\n2) सदाशिव निळकंठ जोशी\n3) गोविंद बाबाजी जोशी\n4) हनुमंत कुलकर्णी",
      "en": "Match the following pairs regarding the work of revolutionaries:\nWork:\na) Beed Uprising\nb) Shivaji Club\nc) Yavatmal Secret Organisation\nd) Thane Association\nRevolutionary:\n1) Dr. Siddhanath Kane\n2) Sadashiv Nilkanth Joshi\n3) Govind Babaji Joshi\n4) Hanumant Kulkarni\nAnswer Options:\na b c d\n(1) (1) (2) (3) (4)\n(2) (2) (4) (1) (3)\n(3) (3) (4) (1) (2)\n(4) (4) (3) (2) (1)"
    },
    "options": {
      "mr": [
        "अ-१, ब-२, क-३, ड-४",
        "अ-२, ब-४, क-१, ड-३",
        "अ-३, ब-४, क-१, ड-२",
        "अ-४, ब-३, क-२, ड-१"
      ],
      "en": [
        "a-1, b-2, c-3, d-4",
        "a-2, b-4, c-1, d-3",
        "a-3, b-4, c-1, d-2",
        "a-4, b-3, c-2, d-1"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 3,
    "blindSolve2": 2,
    "explanation": {
      "mr": "क्रांतिकारकांच्या कार्यांनुसार योग्य जोड्या जुळवल्यास पर्याय (3) बरोबर ठरतो.",
      "en": "Matching the revolutionary works and personalities correctly leads to option (3)."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 4, 5"
  },
  {
    "id": "lokseva_ct1_q6",
    "questionNumber": 6,
    "subject": "Polity",
    "topic": "Government of India Act 1935",
    "questionType": "direct_factual",
    "question": {
      "mr": "भारत सरकार कायदा, 1935 या बाबत अयोग्य विधान/ने निवडा:\nअ. केंद्रस्तरावर प्रथमच द्विगुही कायदेमंडळ स्थापन करण्यात आले.\nब. प्रांतिक स्तरावर द्विशासन व्यवस्थेऐवजी प्रांतिक स्वायत्तता लागू करण्यात आली.\nक. शेषाधिकार केंद्र सरकारकडे देण्यात आले.\nड. रिझर्व बँकेची स्थापना करण्यात आली.",
      "en": "Select the incorrect statements regarding the Government of India Act, 1935:\na. A bicameral legislature was established at the Central level for the first time.\nb. Provincial autonomy was introduced at the provincial level instead of the system of dyarchy.\nc. Residuary powers were given to the Central Government.\nd. The Reserve Bank was established."
    },
    "options": {
      "mr": [
        "फक्त अ, ब आणि क",
        "फक्त अ, क आणि ड",
        "फक्त अ आणि क",
        "फक्त अ आणि ब"
      ],
      "en": [
        "a, b and c only",
        "a, c and d only",
        "a and c only",
        "a and b only"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "भारत सरकार कायदा १९३५ नुसार केंद्रस्तरावर नव्हे तर प्रांतांमध्ये द्विगुही कायदेमंडळ प्रथमच आले आणि शेषाधिकार गव्हर्नर जनरलकडे होते.",
      "en": "Under the 1935 Act, bicameralism was introduced in provinces (not center) and residuary powers were vested in the Governor-General."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 5"
  },
  {
    "id": "lokseva_ct1_q7",
    "questionNumber": 7,
    "subject": "History",
    "topic": "Social Reformers",
    "questionType": "direct_factual",
    "question": {
      "mr": "राजर्षी छत्रपती शाहू महाराजांबाबत खालीलपैकी कोणती विधाने बरोबर आहेत? अ. त्यांनी अस्पृशांसाठी मिस क्लार्क या नावाने वस्तीगृह सुरू केले. ब. त्यांनी जबाबदारीच्या पदांवर अस्पृश्य समाजातील लोकांची नेमणूक केली. क. त्यांनी राजाराम कॉलेज मधील सर्व मुलींना मोफत शिक्षण केले. ड. त्यांनी प्राथमिक शिक्षण मोफत व सक्तीचे करणारा कायदा केला. पर्यायी उत्तरे :",
      "en": "Which of the following statements regarding Rajarshi Chhatrapati Shahu Maharaj are correct? a. He started a hostel named Miss Clarke for the untouchables. b. He appointed people from the untouchable community to positions of responsibility. c. He made education free for all girls in Rajaram College. d. He enacted a law making primary education free and compulsory. Answer Options :"
    },
    "options": {
      "mr": [
        "फक्त अ, ब आणि क",
        "फक्त ब, क आणि ड",
        "फक्त अ, क आणि ड",
        "वरीलपैकी सर्व"
      ],
      "en": [
        "a, b and c only",
        "b, c and d only",
        "a, c and d only",
        "All of the above"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "राजर्षी शाहू महाराजांनी मिस क्लार्क वस्तीगृह सुरू केले, मागासवर्गीयांना पदे दिली, मुलींचे शिक्षण मोफत केले व सक्तीच्या प्राथमिक शिक्षणाचा कायदा केला.",
      "en": "Rajarshi Shahu Maharaj initiated Miss Clarke hostel, appointed backward classes, made girls' education free, and enacted compulsory primary education."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 6"
  },
  {
    "id": "lokseva_ct1_q8",
    "questionNumber": 8,
    "subject": "History",
    "topic": "Indian National Congress",
    "questionType": "direct_factual",
    "question": {
      "mr": "राष्ट्रीय काँग्रेसच्या पहिल्या अधिवेशनास खालीलपैकी कोणते व्यक्ती उपस्थित नव्हते? अ. काशिनाथ त्रंबक तेलंग ब. आर. एम. सयानी क. गणेश वासुदेव जोशी ड. लोकमान्य टिळक इ. न्या. भांडारकर पर्यायी उत्तरे :",
      "en": "Which of the following persons were not present at the first session of the National Congress? a. Kashinath Trimbak Telang b. R. M. Sayani c. Ganesh Vasudev Joshi d. Lokmanya Tilak e. Justice Bhandarkar Answer Options :"
    },
    "options": {
      "mr": [
        "फक्त ब आणि क",
        "फक्त क आणि ड",
        "फक्त ब आणि ड",
        "फक्त ड"
      ],
      "en": [
        "b and c only",
        "c and d only",
        "b and d only",
        "d only"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "राष्ट्रीय काँग्रेसच्या पहिल्या अधिवेशनास लोकमान्य टिळक तब्येतीच्या कारणास्तव उपस्थित नव्हते, बाकी सर्वजण हजर होते.",
      "en": "Lokmanya Tilak was not present at the first session of the Indian National Congress due to illness, whereas others were present."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 6"
  },
  {
    "id": "lokseva_ct1_q9",
    "questionNumber": 9,
    "subject": "History",
    "topic": "Social Reformers",
    "questionType": "direct_factual",
    "question": {
      "mr": "'स्त्री धर्मनीती', 'नवा करार' आणि 'दि हाय कास्ट हिंदू वुमन' ही ग्रंथसंपदा खालीलपैकी कोणाची होती?",
      "en": "Who among the following authored the literary works 'Stri Dharma Niti', 'Nava Karar' and 'The High-Caste Hindu Woman'?"
    },
    "options": {
      "mr": [
        "रमाबाई राणडे",
        "डॉ. अॅनी बेझंट",
        "पंडिता रमाबाई",
        "रखमाबाई राऊत"
      ],
      "en": [
        "Ramabai Ranade",
        "Dr. Annie Besant",
        "Pandita Ramabai",
        "Rukhmabai Raut"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "'स्त्री धर्मनीती', 'नवा करार' आणि 'दि हाय कास्ट हिंदू वुमन' ही प्रसिद्ध पुस्तके पंडिता रमाबाई यांनी लिहिली आहेत.",
      "en": "'Stri Dharma Niti', 'Nava Karar', and 'The High-Caste Hindu Woman' were authored by Pandita Ramabai."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 7"
  },
  {
    "id": "lokseva_ct1_q10",
    "questionNumber": 10,
    "subject": "History",
    "topic": "Governor Generals",
    "questionType": "direct_factual",
    "question": {
      "mr": "दुष्काळ निवारणासाठी व उपाययोजना करण्यासाठी सर रिचर्ड स्ट्रॅची हा आयोग कोणत्या गव्हर्नर जनरलच्या काळामध्ये नेमला होता?",
      "en": "During the tenure of which Governor-General was the Sir Richard Strachey Commission appointed for famine relief and remedial measures?"
    },
    "options": {
      "mr": [
        "लॉर्ड लिटन",
        "लॉर्ड रिपन",
        "लॉर्ड एलगीन",
        "लॉर्ड कर्झन"
      ],
      "en": [
        "Lord Lytton",
        "Lord Ripon",
        "Lord Elgin",
        "Lord Curzon"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "दुष्काळ निवारणासाठी सर रिचर्ड स्ट्रॅची यांच्या अध्यक्षतेखाली पहिला दुष्काळ आयोग लॉर्ड लिटन यांच्या काळात नेमण्यात आला.",
      "en": "The first Famine Commission under Sir Richard Strachey was appointed during the tenure of Lord Lytton."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 7"
  },
  {
    "id": "lokseva_ct1_q11",
    "questionNumber": 11,
    "subject": "Geography",
    "topic": "Maharashtra Geography",
    "questionType": "direct_factual",
    "question": {
      "mr": "महाराष्ट्रातील किती जिल्ह्यांच्या सीमा मध्य प्रदेश राज्यास लागून आहेत?",
      "en": "How many districts in Maharashtra share their border with the state of Madhya Pradesh?"
    },
    "options": {
      "mr": [
        "5",
        "6",
        "7",
        "8"
      ],
      "en": [
        "5",
        "6",
        "7",
        "8"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "महाराष्ट्रातील एकूण ८ जिल्ह्यांच्या सीमा मध्य प्रदेश राज्याला लागून आहेत.",
      "en": "A total of 8 districts in Maharashtra share their borders with Madhya Pradesh."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 7"
  },
  {
    "id": "lokseva_ct1_q12",
    "questionNumber": 12,
    "subject": "Geography",
    "topic": "Indian Geography",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी अयोग्य नसलेले विधान/ने निवडा.\nअ. भारतात गुजरात, राजस्थान, मध्य प्रदेश, छत्तीसगड, झारखंड, पश्चिम बंगाल, त्रिपुरा आणि मणिपूर या आठ राज्यांमधून कर्कवृत्त जाते.\nब. भारत प्रमाणवेळ ही कर्कवृत्तावरून ठरवली जाते.",
      "en": "Select the statement(s) from the following which is/are not incorrect:\na. In India, the Tropic of Cancer passes through eight states: Gujarat, Rajasthan, Madhya Pradesh, Chhattisgarh, Jharkhand, West Bengal, Tripura and Manipur.\nb. In India, Standard Time is determined on the basis of the Tropic of Cancer."
    },
    "options": {
      "mr": [
        "फक्त अ",
        "फक्त ब",
        "वरीलपैकी दोन्ही",
        "वरीलपैकी एकही नाही"
      ],
      "en": [
        "a only",
        "b only",
        "Both of the above",
        "None of the above"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "कर्कवृत्त भारतात ८ राज्यातून जाते पण त्यात मणिपूर नसून मिझोरम आहे, आणि भारताची प्रमाणवेळ 82.5° पूर्व रेखावृत्तावरून ठरवली जाते.",
      "en": "Tropic of Cancer passes through 8 states but Mizoram replaces Manipur, and India's standard time is based on 82.5° E longitude."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 8"
  },
  {
    "id": "lokseva_ct1_q13",
    "questionNumber": 13,
    "subject": "Geography",
    "topic": "Geography of Maharashtra",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी योग्य नसलेले विधान/ने ओळखू.\nअ. तोरणमाळ हे थंड हवेचे ठिकाण अमरावती जिल्ह्यामध्ये आहे.\nब. अमरावती जिल्ह्याची सीमा ही मध्य प्रदेश राज्याशी संलग्न आहे.\nक. अस्तम्भा हे महाराष्ट्रातील सातपुडा पर्वत रांगेतील सर्वोच्च शिखर आहे.\nड. वैराट हे नंदुरबार जिल्ह्यातील सर्वात उंच शिखर आहे.",
      "en": "Identify the statement(s) from the following which is/are not correct:\na. Toranmal hill station is located in Amravati district.\nb. The boundary of Amravati district is contiguous with the state of Madhya Pradesh.\nc. Astambha is the highest peak in the Satpura mountain range in Maharashtra.\nd. Vairat is the highest peak in Nandurbar district."
    },
    "options": {
      "mr": [
        "फक्त अ आणि ड",
        "केवळ ड",
        "अ, क आणि ड",
        "केवळ अ"
      ],
      "en": [
        "only a and d",
        "only d",
        "only a, c and d",
        "only a"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 2,
    "blindSolve2": 1,
    "explanation": {
      "mr": "तोरणमाळ व अस्तम्भा नंदुरबारमध्ये तर वैराट अमरावतीत आहे, त्यामुळे फक्त 'ड' हे विधान अयोग्य (म्हणून योग्य नसलेले) आहे.",
      "en": "Toranmal and Astambha are in Nandurbar while Vairat is in Amravati, making only statement 'd' incorrect."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 8"
  },
  {
    "id": "lokseva_ct1_q14",
    "questionNumber": 14,
    "subject": "Geography",
    "topic": "Climate of Maharashtra",
    "questionType": "direct_factual",
    "question": {
      "mr": "डॉ. त्रिवार्था यांनी केलेल्या हवामान वर्गीकरण विभागामानुसार महाराष्ट्राच्या पूर्वकडे कोणत्या प्रकारचे हवामान आढळते?\n(1) Am (उष्णकटिबंधीय पर्जन्य वन हवामान)\n(2) Aw (उष्णकटिबंधीय सँव्हाना हवामान)\n(3) Bs (उष्णकटिबंधीय स्टेपी हवामान)\n(4) As (कोरड्या उन्हाळ्यासह मान्सून हवामान)",
      "en": "According to the climatic classification division made by Dr. Trewartha, which type of climate is found in the eastern part of Maharashtra?\n(1) Am (Tropical Rainforest (monsoon) Climate)\n(2) Aw (Tropical Savanna Climate)\n(3) Bs (Tropical Steppe Climate)\n(4) As (Monsoon Climate with Dry Summer)"
    },
    "options": {
      "mr": [
        "Am (उष्णकटिबंधीय पर्जन्य वन हवामान)",
        "Aw (उष्णकटिबंधीय सँव्हाना हवामान)",
        "Bs (उष्णकटिबंधीय स्टेपी हवामान)",
        "As (कोरड्या उन्हाळ्यासह मान्सून हवामान)"
      ],
      "en": [
        "Am (Tropical Rainforest (monsoon) Climate)",
        "Aw (Tropical Savanna Climate)",
        "Bs (Tropical Steppe Climate)",
        "As (Monsoon Climate with Dry Summer)"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "त्रिवार्था यांच्या हवामान वर्गीकरणानुसार महाराष्ट्राच्या बहुतांश पूर्व व मध्य भागात Aw (उष्णकटिबंधीय सँव्हाना) हवामान आढळते.",
      "en": "According to Trewartha's classification, Aw (Tropical Savanna climate) is found in the eastern and central parts of Maharashtra."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 9"
  },
  {
    "id": "lokseva_ct1_q15",
    "questionNumber": 15,
    "subject": "Geography",
    "topic": "National Parks and Wildlife Sanctuaries",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालील राष्ट्रीय उद्याने आणि त्यांच्याशी संबंधित जिल्ह्यांच्या जोड्या जुळवा:\n(राष्ट्रीय उद्याने) - (जिल्हे)\nअ. ताडोबा राष्ट्रीय उद्यान - 1. अमरावती\nब. गुगामल राष्ट्रीय उद्यान - 2. चंद्रपूर\nक. नवेगाव राष्ट्रीय उद्यान - 3. गोंदिया\nड. पेंच राष्ट्रीय उद्यान - 4. नागपूर",
      "en": "Match the following National Parks and their respective districts:\n(National Parks) - (Districts)\na. Tadoba National Park - 1. Amravati\nb. Gugamal National Park - 2. Chandrapur\nc. Navegaon National Park - 3. Gondia\nd. Pench National Park - 4. Nagpur"
    },
    "options": {
      "mr": [
        "अ-2, ब-1, क-3, ड-4",
        "अ-1, ब-2, क-4, ड-3",
        "अ-3, ब-4, क-1, ड-2",
        "अ-4, ब-3, क-2, ड-1"
      ],
      "en": [
        "a-2, b-1, c-3, d-4",
        "a-1, b-2, c-4, d-3",
        "a-3, b-4, c-1, d-2",
        "a-4, b-3, c-2, d-1"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "ताडोबा चंद्रपूर, गुगामल अमरावती, नवेगाव गोंदिया आणि पेंच नागपूर जिल्ह्यात स्थित आहे.",
      "en": "Tadoba is in Chandrapur, Gugamal in Amravati, Navegaon in Gondia, and Pench in Nagpur."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 9"
  },
  {
    "id": "lokseva_ct1_q16",
    "questionNumber": 16,
    "subject": "Geography",
    "topic": "Minerals",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालील विधाने विचारत घ्या. अ) सिंधुदुर्ग जिल्ह्यातील ज्ञानोली येथे क्रोमाइट खनिजाचे साठे आहेत. ब) सांगली जिल्ह्यातील शिराळा तालुक्यात बॉक्साइट सापडते. क) नागपूर व गोंदिया येथे मँगनीज खनिजाचे साठे आढळतात. ड) उमरेड दगडी कोळसा क्षेत्र वैनगंगा नदीच्या खोऱ्यात आहे. वरीलपैकी कोणती विधान/ने बरोबर आहे/त? (1) अ, ब आणि क (2) वरीलपैकी सर्व (3) ब, क आणि ड (4) अ आणि ड",
      "en": "Consider the following statements. a) There are deposits of chromite mineral at Janoli in Sindhudurg district. b) Bauxite is found in Shirala taluka of Sangli district. c) Deposits of manganese mineral are found in Nagpur and Gondia. d) Umred coal field is located in the Wainganga river basin. Which of the above statements is/are correct? (1) a, b and c (2) All of the above (3) b, c and d (4) a and d"
    },
    "options": {
      "mr": [
        "अ, ब आणि क",
        "वरीलपैकी सर्व",
        "ब, क आणि ड",
        "अ आणि ड"
      ],
      "en": [
        "a, b and c",
        "All of the above",
        "b, c and d",
        "a and d"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "दिलेली सर्व विधाने (अ, ब, क, ड) खनिजे आणि भौगोलिक स्थानांच्या बाबतीत अचूक आहेत.",
      "en": "All given statements (a, b, c, d) regarding minerals and their geographical locations are completely correct."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 10"
  },
  {
    "id": "lokseva_ct1_q17",
    "questionNumber": 17,
    "subject": "Geography",
    "topic": "Census",
    "questionType": "direct_factual",
    "question": {
      "mr": "2011 च्या जनगणनेनुसार खालीलपैकी कोणत्या जिल्ह्यामध्ये साक्षरतेचे प्रमाण सर्वाधिक आहे? (1) मुंबई शहर (2) नागपूर (3) अमरावती (4) मुंबई उपनगर",
      "en": "According to the 2011 Census, which of the following districts has the highest literacy rate? (1) Mumbai City (2) Nagpur (3) Amravati (4) Mumbai Suburban"
    },
    "options": {
      "mr": [
        "मुंबई शहर",
        "नागपूर",
        "अमरावती",
        "मुंबई उपनगर"
      ],
      "en": [
        "Mumbai City",
        "Nagpur",
        "Amravati",
        "Mumbai Suburban"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "2011 च्या जनगणनेनुसार मुंबई शहर जिल्ह्यात महाराष्ट्रात सर्वाधिक साक्षरता (सुमारे 89.2%) नोंदवली गेली.",
      "en": "According to the 2011 Census, Mumbai City district recorded the highest literacy rate in Maharashtra at around 89.2%."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 11"
  },
  {
    "id": "lokseva_ct1_q18",
    "questionNumber": 18,
    "subject": "Geography",
    "topic": "Rivers and Himalayas",
    "questionType": "direct_factual",
    "question": {
      "mr": "कोणत्या दोन नद्या दरम्यानच्या प्रदेशाला 'कुमाऊँ हिमालय' म्हणतात? (1) सिंधू - सतलज (2) काली - तिस्ता (3) सतलज - चिनाब (4) सतलज - काली",
      "en": "The region between which two rivers is known as the 'Kumaon Himalayas'? (1) Indus – Sutlej (2) Kali – Teesta (3) Sutlej – Chenab (4) Sutlej – Kali"
    },
    "options": {
      "mr": [
        "सिंधू - सतलज",
        "काली - तिस्ता",
        "सतलज - चिनाब",
        "सतलज - काली"
      ],
      "en": [
        "Indus – Sutlej",
        "Kali – Teesta",
        "Sutlej – Chenab",
        "Sutlej – Kali"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "सतलज आणि काली नद्यांच्या दरम्यानच्या हिमालयाच्या भागाला 'कुमाऊँ हिमालय' म्हणतात.",
      "en": "The section of the Himalayas lying between the Sutlej and Kali rivers is known as the Kumaon Himalayas."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 11"
  },
  {
    "id": "lokseva_ct1_q19",
    "questionNumber": 19,
    "subject": "Geography",
    "topic": "Irrigation Projects",
    "questionType": "direct_factual",
    "question": {
      "mr": "योग्य जोड्या लावा. (जलसिंचन प्रकल्प) (जिल्हा) अ) आंधळी 1) गडचिरोली ब) सावळी 2) रत्नागिरी क) नातुवाडी 3) हिंगोली ड) रेगडी 4) सातारा पर्यायी उत्तरे: अ ब क ड (1) 3 4 2 1 (2) 4 3 2 1 (3) 1 2 3 4 (4) 2 3 4 1",
      "en": "Match the following. (Irrigation Project) (District) a) Andhali 1) Gadchiroli b) Savali 2) Ratnagiri c) Natuwadi 3) Hingoli d) Regadi 4) Satara Answer Options: a b c d (1) 3 4 2 1 (2) 4 3 2 1 (3) 1 2 3 4 (4) 2 3 4 1"
    },
    "options": {
      "mr": [
        "3 4 2 1",
        "4 3 2 1",
        "1 2 3 4",
        "2 3 4 1"
      ],
      "en": [
        "3 4 2 1",
        "4 3 2 1",
        "1 2 3 4",
        "2 3 4 1"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "आंधळी सातारा, सावळी हिंगोली, नातुवाडी रत्नागिरी आणि रेगडी गडचिरोली जिल्ह्यात आहे (अ-4, ब-3, क-2, ड-1).",
      "en": "Andhali is in Satara, Savali in Hingoli, Natuwadi in Ratnagiri, and Regadi in Gadchiroli (a-4, b-3, c-2, d-1)."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 11"
  },
  {
    "id": "lokseva_ct1_q20",
    "questionNumber": 20,
    "subject": "Geography",
    "topic": "Mountain peaks",
    "questionType": "direct_factual",
    "question": {
      "mr": "पर्वत शिखरांचा उंचीनुसार चढता क्रम लावा.\nअ. कांचनगंगा (८५९८ मी)\nब. नंदादेवी (७८१६ मी)\nक. नंगा पर्वत (८१२६ मी)\nड. धवलगिरी (८१७२ मी)\nइ. अन्नपूर्णा (८०७८ मी)\nपर्यायी उत्तरे :",
      "en": "Arrange the mountain peaks in ascending order of their height:\na. Kanchenjunga\nb. Nanda Devi\nc. Nanga Parbat\nd. Dhavalgiri\ne. Annapurna\nAnswer Options :"
    },
    "options": {
      "mr": [
        "(1) इ, ड, क, ब, अ",
        "(2) क, ब, इ, ड, अ",
        "(3) ब, इ, क, ड, अ",
        "(4) क, इ, ब, ड, अ"
      ],
      "en": [
        "(1) e, d, c, b, a",
        "(2) c, b, e, d, a",
        "(3) b, e, c, d, a",
        "(4) c, e, b, d, a"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "नंदादेवी (७८१६ मी), अन्नपूर्णा (८०७८ मी), नंगा पर्वत (८१२६ मी), धवलगिरी (८१७२ मी), कांचनगंगा (८५९८ मी) असा उंचीनुसार चढता क्रम आहे.",
      "en": "The ascending order of heights is Nanda Devi (7816m), Annapurna (8078m), Nanga Parbat (8126m), Dhaulagiri (8172m), and Kanchenjunga (8598m)."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 12"
  },
  {
    "id": "lokseva_ct1_q21",
    "questionNumber": 21,
    "subject": "Economics",
    "topic": "Gross Domestic Product",
    "questionType": "direct_factual",
    "question": {
      "mr": "1950-51 ते 2013-14 या काळात एकूण स्थूल देशांतर्गत उत्पादनामध्ये सेवा क्षेत्राचा वाटा .... प्रवृत्ती दर्शवितो.",
      "en": "During the period from 1950-51 to 2013-14, the share of the services sector in total Gross Domestic Product shows a ____ trend."
    },
    "options": {
      "mr": [
        "(1) घटती",
        "(2) स्थिर",
        "(3) वाढती",
        "(4) तटस्थ"
      ],
      "en": [
        "(1) declining",
        "(2) constant",
        "(3) increasing",
        "(4) neutral"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "स्वातंत्र्यानंतरच्या काळात भारतीय अर्थव्यवस्थेत सेवा क्षेत्राचा वाटा सातत्याने वाढत गेलेला आहे.",
      "en": "The share of the services sector in the Indian economy has shown a continuous increasing trend since independence."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 13"
  },
  {
    "id": "lokseva_ct1_q22",
    "questionNumber": 22,
    "subject": "Economics",
    "topic": "Base Year",
    "questionType": "direct_factual",
    "question": {
      "mr": "आधारभूत वर्षाबाबत खालीलपैकी अयोग्य पर्याय निवडा.\nअ. 1948-49 हे पहिले आधारभूत वर्ष मानले जाते.\nब. अभिजीत सेन गुप्ता समितीच्या शिफारशीनुसार 2011-12 हे आधारभूत वर्ष स्वीकारण्यात आले.\nक. के. सुंदरम समितीच्या शिफारशीनुसार 2004-05 हे आधारभूत वर्ष स्वीकारण्यात आले.\nड. सध्या नवीन आधारभूत वर्ष 2022-23 हे विश्वनाथ गोल्डर समितीच्या शिफारशीनुसार स्वीकारण्यात आले.\nपर्यायी उत्तरे :",
      "en": "Select the incorrect option(s) from the following regarding the base year:\na. 1948-49 is considered the first base year.\nb. On the recommendation of the Abhijit Sen Gupta Committee, 2011-12 was adopted as the base year.\nc. On the recommendation of the K. Sundaram Committee, 2004-05 was adopted as the base year.\nd. Currently, the new base year 2022-23 has been adopted on the recommendation of the Bishwanath Goldar Committee.\nAnswer Options :"
    },
    "options": {
      "mr": [
        "(1) फक्त अ, ब आणि क",
        "(2) फक्त ब आणि क",
        "(3) फक्त अ, क आणि ड",
        "(4) फक्त अ आणि ब"
      ],
      "en": [
        "(1) a, b and c only",
        "(2) b and c only",
        "(3) a, c and d only",
        "(4) a and b only"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "पर्याय अ, क आणि ड मधील विधाने चुकीची आहेत कारण पहिले आधारभूत वर्ष 1948-49 नसून अन्य आहे आणि इतर समित्यांची नावे चुकीची दिली आहेत.",
      "en": "Statements a, c, and d are incorrect because 1948-49 is not the first base year and the committee names mentioned are factually wrong."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 13"
  },
  {
    "id": "lokseva_ct1_q23",
    "questionNumber": 23,
    "subject": "Economics",
    "topic": "Poverty",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी योग्य नसलेले विधान निवडा :\nअ. तेंडुलकर समितीनुसार Poverty Line Basket मध्ये अन्नघटकाबरोबरच शिक्षण आणि आरोग्याचा समावेश करण्यात आला.\nब. तेंडुलकर समितीनुसार 2011-12 मध्ये एकूण दारिद्र्याचे प्रमाण हे 21.9% होते.\nक. तेंडुलकर समितीच्या सूत्रप्रमाणे दारिद्र्यात मोठ्या प्रमाणात घट झाली याचे कारण म्हणजे उच्च विकास दर आणि मनरेगावरील वाढीव खर्च.\nड. तेंडुलकर समितीने कलरी निकषा वापर करून दारिद्र्याची गणना केली त्यात त्यांना छत्तीसगडमध्ये सर्वाधिक दारिद्र्याचे प्रमाण आढळле.",
      "en": "Select the statement(s) from the following which is/are not correct :\na. According to the Tendulkar Committee, education and health were also included along with food items in the Poverty Line Basket.\nb. According to the Tendulkar Committee, the total poverty ratio in 2011-12 was 21.9%.\nc. According to the Tendulkar Committee formula, the substantial decline in poverty was due to high growth rate and increased expenditure on MGNREGA.\nd. The Tendulkar Committee estimated poverty using the calorie norm, in which it found the highest poverty ratio in Chhattisgarh."
    },
    "options": {
      "mr": [
        "फक्त ब आणि क",
        "फक्त क आणि ड",
        "फक्त ड",
        "वरीलपैकी एकही नाही"
      ],
      "en": [
        "b and c only",
        "c and d only",
        "d only",
        "None of the above"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "तेंडुलकर समितीने कलरी निकषांचा वापर न करता उपभोग खर्चाच्या निकषांवर आधारित दारिद्र्य मोजले, त्यामुळे विधान 'ड' चुकीचे आहे.",
      "en": "Statement 'd' is incorrect because the Tendulkar Committee did not use calorie norms; rather, it estimated poverty based on consumption expenditure."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 14"
  },
  {
    "id": "lokseva_ct1_q24",
    "questionNumber": 24,
    "subject": "Economics",
    "topic": "Government Schemes",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी योग्य नसलेले पर्याय निवडा.\nअ. महात्मा गांधी रोजगार हमी योजना कायदा, 2005 ची जागा सध्या विकसित भारत ग्रामीण विकास व उपजीविका (ग्रामीण) कायदा, 2025 ने घेतलेली आहे.\nब. नवीन कायद्यानुसार अंगमेहनतीने काम करण्यास इच्छुक असलेल्या प्रौढ सदस्यांना प्रत्येक आर्थिक वर्षात प्रत्येक व्यक्ती मागे 125 दिवसांच्या वेतन रोजगारांची हमी प्रदान करतो, यापूर्वी 100 दिवसांची होती.\nक. या नवीन कायद्यानुसार राज्यांना पेरणी व कापणीच्या ऐन हंगामात एका आर्थिक वर्षात 90 दिवसांपर्यंत 'विकसित भारत जी राम जी' कार्यक्रम थांबवण्याचा अधिकार देतो. पूर्वी अशी तरतूद नव्हती.\nड. या कायद्यांतर्गत खर्चाचे वाटप केंद्र व राज्य 75 : 25 या प्रमाणात आहे.",
      "en": "Select the option(s) from the following which is/are not correct:\na. The Mahatma Gandhi Employment Guarantee Scheme Act, 2005 has currently been replaced by the Viksit Bharat Rural Development and Livelihood (Rural) Act, 2025.\nb. Under the new Act, a guarantee of 125 days of wage employment per person in each financial year is provided to adult members willing to do manual work. Earlier, it was 100 days.\nc. Under this new Act, states are empowered to pause the 'Viksit Bharat G RAM G' programme for up to 90 days in a financial year during the peak sowing and harvesting seasons. Earlier, there was no such provision.\nd. Under this Act, the expenditure is shared between the Centre and the States in the ratio of 75:25."
    },
    "options": {
      "mr": [
        "फक्त अ आणि क",
        "फक्त ब, क आणि ड",
        "फक्त ब आणि क",
        "फक्त क आणि ड"
      ],
      "en": [
        "a and c only",
        "b, c and d only",
        "b and c only",
        "c and d only"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 1,
    "explanation": {
      "mr": "मनरेगा कायदा बदलण्याबाबत आणि इतर अटींसंबंधीचे पर्याय ब, क आणि ड मधील दावे चुकीचे व काल्पनिक आहेत.",
      "en": "The claims made in options b, c, and d regarding the replacement of MGNREGA and related provisions are factually incorrect and fictitious."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 15"
  },
  {
    "id": "lokseva_ct1_q25",
    "questionNumber": 25,
    "subject": "Economics",
    "topic": "Five Year Plans",
    "questionType": "direct_factual",
    "question": {
      "mr": "दुसऱ्या पंचवार्षिक योजनेतील 'भिलाई लोह-पोलाद प्रकल्प' कोणत्या राज्यात उभारण्यात आला?\n(1) छत्तीसगड\n(2) ओडिशा\n(3) पश्चिम बंगाल\n(4) झारखंड",
      "en": "In which state was the 'Bhilai Iron and Steel Plant' set up during the Second Five-Year Plan?\n(1) Chhattisgarh\n(2) Odisha\n(3) West Bengal\n(4) Jharkhand"
    },
    "options": {
      "mr": [
        "छत्तीसगड",
        "ओडिशा",
        "पश्चिम बंगाल",
        "झारखंड"
      ],
      "en": [
        "Chhattisgarh",
        "Odisha",
        "West Bengal",
        "Jharkhand"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "दुसऱ्या पंचवार्षिक योजनेत सोव्हिएत युनियनच्या मदतीने उभारलेला भिलाई लोह-पोलाद प्रकल्प हा सध्याच्या छत्तीसगड राज्यात स्थित आहे.",
      "en": "The Bhilai Steel Plant, established during the Second Five-Year Plan with Soviet assistance, is located in the present-day state of Chhattisgarh."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 15"
  },
  {
    "id": "lokseva_ct1_q26",
    "questionNumber": 26,
    "subject": "Economics",
    "topic": "Poverty and Development Programmes",
    "questionType": "direct_factual",
    "question": {
      "mr": "एकात्मिक ग्रामीण विकास कार्यक्रम संपूर्ण भारतमध्ये कधी सुरू करण्यात आला?",
      "en": "When was the Integrated Rural Development Programme launched across the whole of India?"
    },
    "options": {
      "mr": [
        "2 ऑक्टोबर 1979",
        "2 ऑक्टोबर 1980",
        "2 ऑक्टोबर 1981",
        "2 ऑक्टोबर 1985"
      ],
      "en": [
        "2 October 1979",
        "2 October 1980",
        "2 October 1981",
        "2 October 1985"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "एकात्मिक ग्रामीण विकास कार्यक्रम (IRDP) संपूर्ण भारतात 2 ऑक्टोबर 1980 रोजी लागू करण्यात आला.",
      "en": "The Integrated Rural Development Programme (IRDP) was launched across the whole of India on 2 October 1980."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 16"
  },
  {
    "id": "lokseva_ct1_q27",
    "questionNumber": 27,
    "subject": "Economics",
    "topic": "Poverty Estimation",
    "questionType": "direct_factual",
    "question": {
      "mr": "सी. रंगराजन समितीनुसार 2011-12 मध्ये भारतात दारिद्र्यरेषेखालील लोकसंख्येचे शेकडा प्रमाण ... होते?",
      "en": "According to the C. Rangarajan Committee, what was the percentage of population below the poverty line in India in 2011-12?"
    },
    "options": {
      "mr": [
        "27.5%",
        "21.9%",
        "42.9%",
        "29.5%"
      ],
      "en": [
        "27.5%",
        "21.9%",
        "42.9%",
        "29.5%"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 1,
    "blindSolve2": 4,
    "explanation": {
      "mr": "सी. रंगराजन समितीनुसार 2011-12 मध्ये भारतातील दारिद्र्याचे प्रमाण २७.५% होते.",
      "en": "According to the C. Rangarajan Committee, the poverty ratio in India in 2011-12 was 27.5%."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 16"
  },
  {
    "id": "lokseva_ct1_q28",
    "questionNumber": 28,
    "subject": "Economics",
    "topic": "Demographic Transition Theory",
    "questionType": "direct_factual",
    "question": {
      "mr": "लोकसंख्या संक्रमण सिद्धांतातील दुसरा टप्पा कोणता?\nअ) जन्मदर जास्त आणि मृत्यूदर कमी\nब) जन्मदर आणि मृत्यूदर दोन्ही जास्त\nक) जन्मदर आणि मृत्यूदर दोन्ही कमी\nड) जन्मदर कमी आणि मृत्यूदर जास्त\nपर्यायी उत्तरे :",
      "en": "Which is the second stage in the Theory of Demographic Transition?\na) High birth rate and low death rate.\nb) Both birth rate and death rate high\nc) Both birth rate and death rate low\nd) Low birth rate and high death rate\nAnswer Options :"
    },
    "options": {
      "mr": [
        "फक्त ड",
        "फक्त ब",
        "फक्त अ",
        "फक्त क"
      ],
      "en": [
        "d only",
        "b only",
        "a only",
        "c only"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "लोकसंख्या संक्रमण सिद्धांताच्या दुसऱ्या टप्प्यात उच्च जन्मदर आणि घटणारा मृत्यूदर असतो, जो पर्याय 'अ' शी जुळतो.",
      "en": "The second stage of the demographic transition theory features a high birth rate and a falling death rate, which matches option 'a'."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 16"
  },
  {
    "id": "lokseva_ct1_q29",
    "questionNumber": 29,
    "subject": "Economics",
    "topic": "Banking",
    "questionType": "direct_factual",
    "question": {
      "mr": "15 एप्रिल, 1980 रोजी किती खाजगी व्यापारी बँकांचे राष्ट्रीयीकरण करण्यात आले?",
      "en": "How many private commercial banks were nationalised on 15 April, 1980?"
    },
    "options": {
      "mr": [
        "14",
        "8",
        "12",
        "6"
      ],
      "en": [
        "14",
        "8",
        "12",
        "6"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "15 एप्रिल 1980 रोजी दुसऱ्या टप्प्यात 6 व्यावसायिक बँकांचे राष्ट्रीयीकरण करण्यात आले.",
      "en": "On 15 April 1980, in the second wave, 6 commercial banks were nationalised."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 17"
  },
  {
    "id": "lokseva_ct1_q30",
    "questionNumber": 30,
    "subject": "Economics",
    "topic": "Capital Account Convertibility",
    "questionType": "direct_factual",
    "question": {
      "mr": "भांडवली खात्यावरील परिवर्तनीतेबाबत कोणाच्या अध्यक्षतेखाली समिती स्थापन करण्यात आली?",
      "en": "Under whose chairmanship was the committee on Capital Account Convertibility appointed?"
    },
    "options": {
      "mr": [
        "एस. एस. तारापोरे",
        "एन. के. सिंग",
        "एल. के. झा",
        "एम. नरसिंहम"
      ],
      "en": [
        "S. S. Tarapore",
        "N. K. Singh",
        "L. K. Jha",
        "M. Narasimham"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "भांडवली खात्यावरील परिवर्तनीतेबाबत एस. एस. तारापोरे यांच्या अध्यक्षतेखाली समिती नेमण्यात आली होती.",
      "en": "The committee on Capital Account Convertibility was appointed under the chairmanship of S. S. Tarapore."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 17"
  },
  {
    "id": "lokseva_ct1_q31",
    "questionNumber": 31,
    "subject": "Polity",
    "topic": "Finance Commission",
    "questionType": "direct_factual",
    "question": {
      "mr": "16 व्या वित्त आयोगाबाबत योग्य विधाने निवडा -\nअ. 16 व्या वित्त आयोगाचे अध्यक्ष अरविंद पनगरिया व सचिव ऋत्विक रंजन पांडे हे आहेत.\nब. या वित्त आयोगाच्या शिफारसी 2025-2030 पर्यंत आहेत.\nक. केंद्राच्या कर महसुलातील 16 व्या वित्त आयोगानुसार राज्यांचा वाटा 41% इतка आहे.\nड. 16 व्या वित्त आयोगानुसार केंद्राने वितरित केलेल्या करामध्ये महाराष्ट्राचा वाटा 6.44% इतका आहे.\nपर्यायी उत्तरे :",
      "en": "Select the correct statements regarding the 16th Finance Commission:\na. The Chairman of the 16th Finance Commission is Arvind Panagariya and the Secretary is Ritvik Ranjan Pandey.\nb. The recommendations of this Finance Commission are for the period 2025-2030.\nc. According to the 16th Finance Commission, share of the state in the Union tax revenue is 41%.\nd. According to the 16th Finance Commission, Maharashtra's share in the taxes distributed by the Centre is 6.44%.\nAnswer Options :"
    },
    "options": {
      "mr": [
        "फक्त अ, ब आणि ड",
        "फक्त अ, क आणि ड",
        "वरीलपैकी सर्व",
        "फक्त ब, क आणि ड"
      ],
      "en": [
        "a, b and d only",
        "a, c and d only",
        "All of the above",
        "b, c and d only"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "16 व्या वित्त आयोगाचे अध्यक्ष अरविंद पनगरिया व सचिव ऋत्विक रंजन पांडे आहेत, आणि सर्व विधाने योग्य आहेत.",
      "en": "The Chairman of the 16th Finance Commission is Arvind Panagariya and the Secretary is Ritvik Ranjan Pandey, and all statements are correct."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 17"
  },
  {
    "id": "lokseva_ct1_q32",
    "questionNumber": 32,
    "subject": "Economics",
    "topic": "Revolutions in Agriculture",
    "questionType": "direct_factual",
    "question": {
      "mr": "योग्य जोड्या लावा.\n(क्रांती) \t (उत्पादन)\na) निळी क्रांती \t 1) तेलबिया उत्पादन\nb) हरित क्रांती \t 2) फळांचे उत्पादन\nc) पिवळी क्रांती \t 3) अन्नधान्य उत्पादन\nd) सोनेरी क्रांती \t 4) मत्स्य उत्पादन\nपर्यायी उत्तरे :\n    a \t b \t c \t d\n(1) 1 \t 3 \t 4 \t 2\n(2) 4 \t 3 \t 1 \t 2\n(3) 2 \t 4 \t 1 \t 3\n(4) 2 \t 1 \t 3 \t 4",
      "en": "Match the following.\n(Revolution) \t (Production)\na) Blue Revolution \t 1) Oilseeds production\nb) Green Revolution \t 2) Fruit production\nc) Yellow Revolution \t 3) Foodgrains production\nd) Golden Revolution \t 4) Fish production\nAnswer Options :\n    a \t b \t c \t d\n(1) 1 \t 3 \t 4 \t 2\n(2) 4 \t 3 \t 1 \t 2\n(3) 2 \t 4 \t 1 \t 3\n(4) 2 \t 1 \t 3 \t 4"
    },
    "options": {
      "mr": [
        "(1) 1 3 4 2",
        "(2) 4 3 1 2",
        "(3) 2 4 1 3",
        "(4) 2 1 3 4"
      ],
      "en": [
        "(1) 1 3 4 2",
        "(2) 4 3 1 2",
        "(3) 2 4 1 3",
        "(4) 2 1 3 4"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "निळी क्रांती मत्स्य उत्पादन, हरित क्रांती अन्नधान्य, पिवळी क्रांती तेलबिया आणि सोनेरी क्रांती फळांच्या उत्पादनाशी संबंधित आहे.",
      "en": "Blue Revolution relates to fish, Green to foodgrains, Yellow to oilseeds, and Golden to fruit production."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 18"
  },
  {
    "id": "lokseva_ct1_q33",
    "questionNumber": 33,
    "subject": "Economics",
    "topic": "Human Development Index",
    "questionType": "direct_factual",
    "question": {
      "mr": "मानवी दारिद्र्य निर्देशांक (HPI) च्या जागी 2010 मध्ये कोणता नवीन निर्देशांक सुरू करण्यात आला ?",
      "en": "Which new index was introduced in 2010 in place of the Human Poverty Index (HPI)?"
    },
    "options": {
      "mr": [
        "(1) बहुआयामी दारिद्र्य निर्देशांक",
        "(2) लिंग असमानता निर्देशांक",
        "(3) असमानता-समायोजित मानव विकास निर्देशांक",
        "(4) ग्रहांचा दाब-समायोजित मानव विकास निर्देशांक"
      ],
      "en": [
        "(1) MPI (Multidimensional Poverty Index)",
        "(2) GII (Gender Inequality Index)",
        "(3) IHDI (Inequality-adjusted HDI)",
        "(4) PHDI (Planetary Pressures-Adjusted HDI)"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "2010 मध्ये मानवी दारिद्र्य निर्देशांकाच्या (HPI) जागी बहुआयामी दारिद्र्य निर्देशांक (MPI) सुरू करण्यात आला.",
      "en": "In 2010, the Multidimensional Poverty Index (MPI) was introduced to replace the Human Poverty Index (HPI)."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 19"
  },
  {
    "id": "lokseva_ct1_q34",
    "questionNumber": 34,
    "subject": "Economics",
    "topic": "Union Budget",
    "questionType": "direct_factual",
    "question": {
      "mr": "भारत सरकारच्या 2025-26 च्या केंद्रीय अर्थसंकल्पातील प्रमुख बाबीवरील खर्च उतरत्या क्रमाने लावा ?\nअ) शिक्षण \t ब) संरक्षण\nक) कृषी \t ड) आरोग्य",
      "en": "Arrange the expenditure on major items in the Union Budget 2025-26 of the Government of India in descending order :\na) Education \t b) Defence\nc) Agriculture \t d) Health"
    },
    "options": {
      "mr": [
        "(1) ब - क - अ - ड",
        "(2) ब - अ - क - ड",
        "(3) क - ब - अ - ड",
        "(4) अ - ब - क - ड"
      ],
      "en": [
        "(1) b - c - a - d",
        "(2) b - a - c - d",
        "(3) c - b - a - d",
        "(4) a - b - c - d"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "केंद्रीय अर्थसंकल्पात संरक्षणावर सर्वाधिक खर्च होतो, त्यानंतर शिक्षण, कृषी आणि आरोग्य असा उतरता क्रम आहे.",
      "en": "In the Union Budget, defence expenditure is the highest followed by education, agriculture, and health in descending order."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 19"
  },
  {
    "id": "lokseva_ct1_q35",
    "questionNumber": 35,
    "subject": "Economics",
    "topic": "International Organizations",
    "questionType": "direct_factual",
    "question": {
      "mr": "जागतिक व्यापार संघटनेचा मुख्य उद्देश खालीलपैकी कोणता आहे?",
      "en": "Which of the following is the main objective of the World Trade Organization?"
    },
    "options": {
      "mr": [
        "(1) गरीब देशांना विकासासाठी साहाय्य करणे.",
        "(2) सदस्य राष्ट्रांना कर्ज पुरवठा करणे.",
        "(3) आंतरराष्ट्रीय व्यापारावरील बंधने दूर करणे.",
        "(4) सदस्य राष्ट्रांमधील तंटे-वाद मिटवणे."
      ],
      "en": [
        "(1) To assist poor countries in their development.",
        "(2) To provide loans to member countries.",
        "(3) To remove restrictions on international trade.",
        "(4) To settle disputes among member countries."
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "जागतिक व्यापार संघटनेचा मुख्य उद्देश आंतरराष्ट्रीय व्यापारावरील बंधने दूर करणे आणि मुक्त व्यापार सुलभ करणे हा आहे.",
      "en": "The primary objective of the World Trade Organization is to remove restrictions on international trade and promote free trade."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 19"
  },
  {
    "id": "lokseva_ct1_q36",
    "questionNumber": 36,
    "subject": "Current Affairs",
    "topic": "Awards and Honors",
    "questionType": "direct_factual",
    "question": {
      "mr": "29 वी राष्ट्रीय ई-गव्हर्नन्स अवॉर्ड,2026 साठी महाराष्ट्रातील कडेपूर ग्रामपंचायतीला सुवर्ण पुरस्कार देण्यात आला. ती कोणत्या जिल्ह्यात आहे?",
      "en": "Kadepur Gram Panchayat in Maharashtra was conferred the Gold Award for the 29th National award for e-Governance 2026. In which district is it located?"
    },
    "options": {
      "mr": [
        "(1) सांगली",
        "(2) नंदुरबार",
        "(3) नागपूर",
        "(4) हिंगोली"
      ],
      "en": [
        "(1) Sangli",
        "(2) Nandurbar",
        "(3) Nagpur",
        "(4) Hingoli"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "महाराष्ट्रातील सांगली जिल्ह्यातील कडेपूर ग्रामपंचायतीला 29 व्या राष्ट्रीय ई-गव्हर्नन्स अवॉर्डसाठी सुवर्ण पुरस्कार मिळाला आहे.",
      "en": "Kadepur Gram Panchayat, located in the Sangli district of Maharashtra, received the Gold Award for the 29th National e-Governance Awards."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 20"
  },
  {
    "id": "lokseva_ct1_q37",
    "questionNumber": 37,
    "subject": "Current Affairs",
    "topic": "Awards and Honors",
    "questionType": "direct_factual",
    "question": {
      "mr": "योग्य जोड्या लावा (पद्मश्री पुरस्कार, 2026) 'A' (व्यक्ती) a) आर्मिडा फर्नांडिस b) रोहित शर्मा c) भिकल्या लाडक्या धिंडा d) श्रीरंग देवबा लाड 'B' (क्षेत्र) 1) कृषी 2) वैद्यक 3) क्रिकेट 4) कला पर्यायी उत्तरे:",
      "en": "Match the following pairs (Padma Shri Awards, 2026): 'A' (Person) a) Armida Fernandez b) Rohit Sharma c) Bhiklya Ladakya Dhinda d) Shrirang Devba Lad 'B' (Field) 1) Agriculture 2) Medicine 3) Cricket 4) Art Answer Options:"
    },
    "options": {
      "mr": [
        "(1) 1 2 3 4",
        "(2) 4 3 2 1",
        "(3) 2 3 4 1",
        "(4) 2 3 1 4"
      ],
      "en": [
        "(1) 1 2 3 4",
        "(2) 4 3 2 1",
        "(3) 2 3 4 1",
        "(4) 2 3 1 4"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "आर्मिडा फर्नांडिस (वैद्यक), रोहित शर्मा (क्रिकेट), भिकल्या लाडक्या धिंडा (कला) आणि श्रीरंग देवबा लाड (कृषी) योग्य जोड्या आहेत.",
      "en": "Armida Fernandez (Medicine), Rohit Sharma (Cricket), Bhiklya Ladakya Dhinda (Art), and Shrirang Devba Lad (Agriculture) are correctly matched."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 20"
  },
  {
    "id": "lokseva_ct1_q38",
    "questionNumber": 38,
    "subject": "Current Affairs",
    "topic": "Appointments",
    "questionType": "direct_factual",
    "question": {
      "mr": "संयुक्त राष्ट्रांच्या निःशस्त्रीकरण प्रकरणावरील सल्लागार मंडळाच्या अध्यक्षपदी कोणाची नियुक्ती करण्यात आली आहे?",
      "en": "Who has been appointed as the Chairperson of the United Nations Advisory Board on Disarmament Matters?"
    },
    "options": {
      "mr": [
        "(1) शोर्ड मारिन",
        "(2) डी. बी. व्यंकतेश वर्मा",
        "(3) सरिता याल्मो",
        "(4) राजकुमार गोयल"
      ],
      "en": [
        "(1) Shord Marin",
        "(2) D. B. Venkatesh Varma",
        "(3) Sarita Yalmo",
        "(4) Rajkumar Goyal"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "डी. बी. व्यंकतेश वर्मा यांची संयुक्त राष्ट्रांच्या निःशस्त्रीकरण प्रकरणावरील सल्लागार मंडळाच्या अध्यक्षपदी नियुक्ती झाली आहे.",
      "en": "D. B. Venkatesh Varma has been appointed as the Chairperson of the United Nations Advisory Board on Disarmament Matters."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 21"
  },
  {
    "id": "lokseva_ct1_q39",
    "questionNumber": 39,
    "subject": "Current Affairs",
    "topic": "Sports",
    "questionType": "direct_factual",
    "question": {
      "mr": "मनामा (बहरैन) येथे आयोजित 'एशियन युथ गेम्स, 2025' मध्ये भारताने किती सुवर्ण, रौप्य आणि कास्य पदके जिंकली?",
      "en": "How many gold, silver and bronze medals did India win at the 'Asian Youth Games, 2025' held in Manama (Bahrain)?"
    },
    "options": {
      "mr": [
        "(1) सुवर्ण - 19, रौप्य - 25, कास्य - 27",
        "(2) सुवर्ण - 21, रौप्य - 29, कास्य - 37",
        "(3) सुवर्ण - 13, रौप्य - 18, कास्य - 17",
        "(4) सुवर्ण - 5, रौप्य - 19, कास्य - 25"
      ],
      "en": [
        "(1) Gold - 19, Silver - 25, Bronze - 27",
        "(2) Gold - 21, Silver - 29, Bronze - 37",
        "(3) Gold - 13, Silver - 18, Bronze - 17",
        "(4) Gold - 5, Silver - 19, Bronze - 25"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 2,
    "blindSolve2": 1,
    "explanation": {
      "mr": "मनामा येथे झालेल्या एशियन युथ गेम्स 2025 मध्ये भारताने 21 सुवर्ण, 29 रौप्य आणि 37 कास्य पदके जिंकली.",
      "en": "India won 21 gold, 29 silver, and 37 bronze medals at the Asian Youth Games 2025 held in Manama."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 21"
  },
  {
    "id": "lokseva_ct1_q40",
    "questionNumber": 40,
    "subject": "Current Affairs",
    "topic": "National News",
    "questionType": "direct_factual",
    "question": {
      "mr": "'पूर्णपणे कागदविरहीत न्यायव्यवस्था' असणारे भारतातील पहिले राज्य कोणते ठरले?",
      "en": "Which state in India became the first to have a 'completely paperless judiciary'?"
    },
    "options": {
      "mr": [
        "महाराष्ट्र",
        "केरळ",
        "तामीळनाडू",
        "सिक्किम"
      ],
      "en": [
        "Maharashtra",
        "Kerala",
        "Tamil Nadu",
        "Sikkim"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "केरळ हे भारतात पूर्णपणे कागदविरहीत न्यायव्यवस्था (पेपरलेस ज्युडिशिअरी) स्थापन करणारे पहिले राज्य ठरले आहे.",
      "en": "Kerala became the first state in India to have a completely paperless judiciary system."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 22"
  },
  {
    "id": "lokseva_ct1_q41",
    "questionNumber": 41,
    "subject": "Current Affairs",
    "topic": "International Relations",
    "questionType": "direct_factual",
    "question": {
      "mr": "'मानस-महाभारत' अभ्यास केंद्र कोणत्या दोन देशांच्या संयुक्त पुढाकाराने सुरू करण्यात आले?",
      "en": "The 'Manas-Mahabharata' Study Centre was launched as a joint initiative of which two countries?"
    },
    "options": {
      "mr": [
        "भारत व किर्गिस्तान",
        "भारत व थायलंड",
        "भारत व सिंगापूर",
        "भारत व म्यानमार"
      ],
      "en": [
        "India and Kyrgyzstan",
        "India and Thailand",
        "India and Singapore",
        "India and Myanmar"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "मानस-महाभारत अभ्यास केंद्र भारत आणि किर्गिस्तान यांच्या संयुक्त पुढाकाराने सुरू करण्यात आले आहे.",
      "en": "The Manas-Mahabharata Study Centre was launched as a joint initiative between India and Kyrgyzstan."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 22"
  },
  {
    "id": "lokseva_ct1_q42",
    "questionNumber": 42,
    "subject": "Current Affairs",
    "topic": "Appointments",
    "questionType": "direct_factual",
    "question": {
      "mr": "भारताकडे पहिल्यांदाच 'फायनान्शियल ऑक्शन टास्क फोर्स' (FATF) चे उपाध्यक्षपद मिळाले, तर FATF च्या उपाध्यक्षपदी कोणाची नेमणूक करण्यात आली?",
      "en": "India assumed the Vice-Presidency of the 'Financial Action Task Force' (FATF) for the first time; who has been appointed as the Vice-President of FATF?"
    },
    "options": {
      "mr": [
        "डॉ. मणी कुमार छेत्री",
        "विवेक अग्रवाल",
        "किशोर सारडा",
        "सुब्रहमण्यम भारती"
      ],
      "en": [
        "Dr. Mani Kumar Chhetri",
        "Vivek Aggarwal",
        "Kishor Sarda",
        "Subrahmanyam Bharati"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "भारताला मिळालेल्या FATF च्या उपाध्यक्षपदासाठी विवेक अग्रवाल यांची नेमणूक करण्यात आली आहे.",
      "en": "Vivek Aggarwal has been appointed as the Vice-President of FATF for India's newly assumed tenure."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 22"
  },
  {
    "id": "lokseva_ct1_q43",
    "questionNumber": 43,
    "subject": "Current Affairs",
    "topic": "International Summits",
    "questionType": "direct_factual",
    "question": {
      "mr": "'ब्रिक्स' च्या 'अमली पदार्थ विरोधी संस्थेच्या प्रमुखांची बैठक' भारतातील कोणत्या शहरात भरवण्यात आली?",
      "en": "In which Indian city was the BRICS 'Meeting of the Heads of Anti-Drug Agencies' held?"
    },
    "options": {
      "mr": [
        "मुंबई",
        "हैद्राबाद",
        "चेन्नई",
        "गुवाहाटी"
      ],
      "en": [
        "Mumbai",
        "Hyderabad",
        "Chennai",
        "Guwahati"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 2,
    "explanation": {
      "mr": "ब्रिक्सच्या अमली पदार्थ विरोधी संस्था प्रमुखांची बैठक आसाममधील गुवाहाटी येथे भरवण्यात आली होती.",
      "en": "The BRICS meeting of the heads of anti-drug agencies was hosted in Guwahati, India."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 23"
  },
  {
    "id": "lokseva_ct1_q44",
    "questionNumber": 44,
    "subject": "Current Affairs",
    "topic": "Statements Based",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालील विधाने विचारत घ्या. अ) भारत व इटली यांनी 2027 हे वर्ष 'संस्कृती व पर्यटन वर्ष' म्हणून साजरे करण्याचा निर्णय घेतला आहे. ब) गुजरातमधील 'लोथल' येथील राष्ट्रीय सागरी वारसा संकुलाच्या विकासासाठी फ्रान्स तांत्रिक सहकार्य करणार आहे. वरीलपैकी कोणती विधाने बरोबर आहेत?",
      "en": "Consider the following statements: a) India and Italy have decided to celebrate the year 2027 as the 'Year of Culture and Tourism'. b) France will provide technical cooperation for the development of the National Maritime Heritage Complex at 'Lothal' in Gujarat. Which of the above statements are correct?"
    },
    "options": {
      "mr": [
        "फक्त अ",
        "फक्त ब",
        "अ आणि ब",
        "अ आणि ब दोन्ही नाही"
      ],
      "en": [
        "a only",
        "b only",
        "a and b",
        "Neither a nor b"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 4,
    "blindSolve2": 2,
    "explanation": {
      "mr": "दिलेली दोन्ही विधाने चुकीची आहेत कारण लोथल प्रकल्पासाठी पोर्तुगाल किंवा अन्य देश तांत्रिक सहकार्य करत असून वर्ष वेगळे आहे.",
      "en": "Both statements are incorrect based on the actual diplomatic agreements and maritime heritage projects."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 23"
  },
  {
    "id": "lokseva_ct1_q45",
    "questionNumber": 45,
    "subject": "Current Affairs",
    "topic": "International Personalities",
    "questionType": "direct_factual",
    "question": {
      "mr": "'साने ताकाची' यांची नुकतीच जपानच्या पहिल्या महिला पंतप्रधानपदी निवड झाली त्या कोणत्या पक्षाच्या सदस्य आहेत?",
      "en": "'Sanae Takaichi', who was recently elected as the first female Prime Minister of Japan, is a member of which political party?"
    },
    "options": {
      "mr": [
        "लिबरल डेमोक्रॅटिक पार्टी",
        "जपान डेमोक्रॅटिक पार्टी",
        "जपान लेबर पार्टी",
        "रिब्लीक पीपल्स पार्टी"
      ],
      "en": [
        "Liberal Democratic Party",
        "Japan Democratic Party",
        "Japan Labour Party",
        "Republic People's Party"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "जपानच्या पहिल्या महिला पंतप्रधान म्हणून निवड झालेल्या साने ताकाची या लिबरल डेमोक्रॅटिक पक्षाच्या सदस्य आहेत.",
      "en": "Sanae Takaichi, elected as Japan's first female Prime Minister, is a member of the Liberal Democratic Party."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 23"
  },
  {
    "id": "lokseva_ct1_q46",
    "questionNumber": 46,
    "subject": "Current Affairs",
    "topic": "World Happiness Report",
    "questionType": "direct_factual",
    "question": {
      "mr": "जागतिक आनंदी अहवाल-2026 नुसार भारत कितव्या क्रमांकावर आहे?",
      "en": "According to the 'World Happiness Report 2026', what is the rank of India?"
    },
    "options": {
      "mr": [
        "121",
        "131",
        "116",
        "120"
      ],
      "en": [
        "121",
        "131",
        "116",
        "120"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "जागतिक आनंदी अहवालानुसार भारताचा क्रमांक १२१ वा आहे.",
      "en": "According to the World Happiness Report, India's rank is 121st."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 24"
  },
  {
    "id": "lokseva_ct1_q47",
    "questionNumber": 47,
    "subject": "Current Affairs",
    "topic": "Defense and Museums",
    "questionType": "direct_factual",
    "question": {
      "mr": "कोणत्या सेवानिवृत्त युद्धनौकेत 'सिंधुदुर्ग' या ठिकाणी भारतातील पहिले पाण्याखालील संग्रहालय सुरू करण्यात आले?",
      "en": "On which decommissioned warship has India's first underwater museum been started at 'Sindhudurg'?"
    },
    "options": {
      "mr": [
        "INS विक्रम",
        "INS गुलदार",
        "INS त्रिवेणी",
        "INS कावेरी"
      ],
      "en": [
        "INS Vikram",
        "INS Guldar",
        "INS Triveni",
        "INS Kaveri"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "सेवानिवृत्त युद्धनौका 'INS गुलदार' मध्ये सिंधुदुर्ग येथे भारतातील पहिले पाण्याखालील संग्रहालय सुरू करण्यात आले आहे.",
      "en": "India's first underwater museum has been established at Sindhudurg using the decommissioned warship INS Guldar."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 24"
  },
  {
    "id": "lokseva_ct1_q48",
    "questionNumber": 48,
    "subject": "Polity",
    "topic": "State Legislature and Cabinet",
    "questionType": "direct_factual",
    "question": {
      "mr": "महाराष्ट्राच्या पहिल्या महिला उपमुख्यमंत्री म्हणून কোणाची निवड करण्यात आली?",
      "en": "Who was chosen as the first woman Deputy Chief Minister of Maharashtra?"
    },
    "options": {
      "mr": [
        "सुप्रिया सुळे",
        "पंकजा मुंडे",
        "प्रिया महाजन",
        "सुनेत्रा पवार"
      ],
      "en": [
        "Supriya Sule",
        "Pankaja Munde",
        "Priya Mahajan",
        "Sunetra Pawar"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "महाराष्ट्राच्या पहिल्या महिला उपमुख्यमंत्री म्हणून सुनेत्रा पवार यांची निवड करण्यात आली आहे.",
      "en": "Sunetra Pawar was chosen as the first woman Deputy Chief Minister of Maharashtra."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 24"
  },
  {
    "id": "lokseva_ct1_q49",
    "questionNumber": 49,
    "subject": "Current Affairs",
    "topic": "Sports",
    "questionType": "direct_factual",
    "question": {
      "mr": "2026 च्या इंडियन सुपर लिग फुटबॉल स्पर्धेत कोणता संघ उपविजेता ठरला?",
      "en": "Which team emerged as the runner-up in the 2026 Indian Super League football tournament?"
    },
    "options": {
      "mr": [
        "ईस्ट बंगाल क्लब",
        "मोहन बागान सुपर जायंट",
        "वेस्ट फुटबॉल क्लब",
        "केराला ब्लास्टर्स क्लब"
      ],
      "en": [
        "East Bengal Club",
        "Mohun Bagan Super Giant",
        "West Football Club",
        "Kerala Blasters Club"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "२०२६ च्या इंडियन सुपर लिग फुटबॉल स्पर्धेत मोहन बागान सुपर जायंट हा संघ उपविजेता ठरला होता.",
      "en": "Mohun Bagan Super Giant finished as the runner-up in the 2026 Indian Super League football tournament."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 24"
  },
  {
    "id": "lokseva_ct1_q50",
    "questionNumber": 50,
    "subject": "Current Affairs",
    "topic": "Obituaries",
    "questionType": "direct_factual",
    "question": {
      "mr": "नुकतेच डॉ. माधवराव गाडगीळ यांचे निधन झाले, ते कोणत्या क्षेत्राशी संबंधित होते?",
      "en": "Recently, Dr. Madhavrao Gadgil passed away. With which field was he associated with?"
    },
    "options": {
      "mr": [
        "कला क्षेत्र",
        "शिक्षण क्षेत्र",
        "पर्यावरण क्षेत्र",
        "आरोग्य क्षेत्र"
      ],
      "en": [
        "Field of Art",
        "Field of Education",
        "Field of Environment",
        "Field of Health"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "प्रसिद्ध पर्यावरण तज्ज्ञ डॉ. माधवराव गाडगीळ हे पर्यावरण क्षेत्राशी संबंधित होते.",
      "en": "Renowned ecologist Dr. Madhavrao Gadgil was associated with the field of environment."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 25"
  },
  {
    "id": "lokseva_ct1_q51",
    "questionNumber": 51,
    "subject": "Polity",
    "topic": "Constituent Assembly",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी कोणते विधान सत्य नाही?",
      "en": "Which of the following statements is not true?"
    },
    "options": {
      "mr": [
        "22 जानेवारी, 1947 रोजी संविधान सभेने 'उद्देश पत्रिकेचा' स्वीकार केला.",
        "1942 च्या सर स्टॅर्ड क्रिप्स यांच्या तरतुदीनुसार भारताची घटना ही 'पूर्णतः' भारतीयांनी तयार करावी हा तत्व मान्य केले.",
        "मे 1946 च्या 'कॅबिनेट मिशन प्लॅन' मध्ये संविधान सभेच्या निर्मितीची तरतूद करण्यात आली.",
        "1940 च्या माऊंट बॅटन यांच्या 'ऑगस्ट ऑफर' द्वारे भारताची घटना 'मुख्यतः' भारतीयांनी तयार करावी हा तत्व मान्य केले."
      ],
      "en": [
        "On 22 January, 1947, the Constituent Assembly adopted the 'Objectives Resolution'.",
        "According to the provisions of Sir Stafford Cripps of 1942, the principle that the Constitution of India should be framed 'wholly' by Indians was accepted.",
        "Provision for the constitution of a Constituent Assembly was made in the 'Cabinet Mission Plan' of May 1946.",
        "Through Mountbatten's 'August Offer' of 1940, the principle that the Constitution of India should be framed 'mainly' by Indians was accepted."
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "ऑगस्ट ऑफर 1940 ही लिनलिथगो यांनी जाहीर केली होती, माऊंटबॅटन यांनी नाही.",
      "en": "The August Offer of 1940 was announced by Linlithgow, not Mountbatten."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 25"
  },
  {
    "id": "lokseva_ct1_q52",
    "questionNumber": 52,
    "subject": "Polity",
    "topic": "Committees of Constituent Assembly",
    "questionType": "direct_factual",
    "question": {
      "mr": "भारतीय संविधान परिषदेच्या 'नागरिकत्वासंबंधी तदर्थ समितीचे' अध्यक्ष कोण?",
      "en": "Who was the Chairman of the 'Ad-hoc Committee on Citizenship' of the Constituent Assembly of India?"
    },
    "options": {
      "mr": [
        "एस. वरदचारी",
        "उषनाथ सेन",
        "ग. वा. मावळणकर",
        "घनश्याम सिंह गुप्ता"
      ],
      "en": [
        "S. Varadachari",
        "Ushanath Sen",
        "G. V. Mavalankar",
        "Ghanshyam Singh Gupta"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "एस. वरदचारी हे संविधान सभेच्या नागरिकत्वासंबंधी तदर्थ समितीचे अध्यक्ष होते.",
      "en": "S. Varadachari was the chairman of the Ad-hoc Committee on Citizenship of the Constituent Assembly."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 25"
  },
  {
    "id": "lokseva_ct1_q53",
    "questionNumber": 53,
    "subject": "Polity",
    "topic": "Preamble of the Constitution",
    "questionType": "direct_factual",
    "question": {
      "mr": "भारतीय राज्यघटनेच्या 'उद्देश पत्रिकेवर' कोणत्या देशाचा प्रभाव दिसून येतो.",
      "en": "The influence of which country is seen on the 'Preamble' of the Indian Constitution?"
    },
    "options": {
      "mr": [
        "(1) जपान",
        "(2) कॅनडा",
        "(3) इंग्लंड",
        "(4) अमेरीका"
      ],
      "en": [
        "(1) Japan",
        "(2) Canada",
        "(3) England",
        "(4) America"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "भारतीय राज्यघटनेच्या उद्देश पत्रिकेचा (सरनामा) मुख्य आराखडा आणि 'आम्ही भारताचे लोक' हा विचार अमेरिकेच्या संविधानावरून घेतला आहे.",
      "en": "The Preamble of the Indian Constitution and its opening words are heavily influenced by the American Constitution."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 26"
  },
  {
    "id": "lokseva_ct1_q54",
    "questionNumber": 54,
    "subject": "Polity",
    "topic": "Parliament & State Formation",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालील विधाने लक्षात घ्या.\nअ) कलम 2 नुसार, संसद कोणत्याही राज्यापासून एखादे राज्यक्षेत्र अलग करून नवीन राज्य निर्माण करू शकते.\nब) संसदेला संबंधित राज्याचे क्षेत्र घटवता येते.\nक) राज्य विधिमंडळाने व्यक्त केलेले विचार मत स्वीकारण्याचे बंधन संसदेवर नसते.\nड) राष्ट्रपतींच्या शिफारिशशिवाय नवीन राज्य निर्मितीचे विधेयक संसदेच्या कोणत्याही सभागृहात मांडले जाऊ शकते.\nवरीलपैकी कोणते विधान/विधाने बिनचूक आहे/आहेत?",
      "en": "Consider the following statements:\na) According to Article 2, Parliament may form a new State by separation of territory from any State.\nb) Parliament can diminish the area of the concerned State.\nc) Parliament is not bound to accept the views expressed by the State Legislature.\nd) A Bill for the formation of a new State can be introduced in either House of Parliament without the recommendation of the President.\nWhich of the above statement/statements is/are correct?"
    },
    "options": {
      "mr": [
        "(1) अ आणि ब",
        "(2) अ, ब आणि क",
        "(3) ब आणि क",
        "(4) वरील सर्व"
      ],
      "en": [
        "(1) a and b",
        "(2) a, b and c",
        "(3) b and c",
        "(4) All of the above"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "नवीन राज्यांची निर्मिती व क्षेत्र बदल कलमान्वये संसद करते (कलम 3), आणि राष्ट्रपतींच्या पूर्वशिफारशीशिवाय विधेयक मांडता येत नाही, तसेच राज्य विधिमंडळाचे विचार बंधनकारक नसतात.",
      "en": "Statement 'a' refers to Article 3 (not Article 2) and statement 'd' is incorrect because President's recommendation is required."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 26"
  },
  {
    "id": "lokseva_ct1_q55",
    "questionNumber": 55,
    "subject": "Polity",
    "topic": "Fundamental Rights / High Court",
    "questionType": "direct_factual",
    "question": {
      "mr": "मूलभूत अधिकारांच्या अंमलबजावणीसाठी उच्च न्यायालयांना कोणत्या कलमाद्वारे निर्देश जारी करण्याचा अधिकार आहे?",
      "en": "Under which Article are the High Courts empowered to issue directions for the enforcement of Fundamental Rights?"
    },
    "options": {
      "mr": [
        "(1) कलम 32",
        "(2) कलम 124",
        "(3) कलम 143",
        "(4) कलम 226"
      ],
      "en": [
        "(1) Article 32",
        "(2) Article 124",
        "(3) Article 143",
        "(4) Article 226"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "कलम 226 नुसार उच्च न्यायालये मूलभूत अधिकारांच्या अंमलबजावणीसाठी प्राधिलेख (रिट्स) जारी करू शकतात.",
      "en": "Under Article 226, High Courts are empowered to issue writs for the enforcement of Fundamental Rights."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 26"
  },
  {
    "id": "lokseva_ct1_q56",
    "questionNumber": 56,
    "subject": "Polity",
    "topic": "Directive Principles of State Policy",
    "questionType": "direct_factual",
    "question": {
      "mr": "भारतीय राज्यघटनेमध्ये समान नागरी कायद्याचा समावेश पुढीलपैकी कशात केला आहे?",
      "en": "In which of the following is the Uniform Civil Code included in the Constitution of India?"
    },
    "options": {
      "mr": [
        "(1) मूलभूत कर्तव्ये",
        "(2) मार्गदर्शक तत्त्वे",
        "(3) मूलभूत अधिकार",
        "(4) राज्यघटनेची उद्देशिका / प्रस्तावना"
      ],
      "en": [
        "(1) Fundamental Duties",
        "(2) Directive Principles",
        "(3) Fundamental Rights",
        "(4) Preamble of the Constitution."
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "समान नागरी कायदा (UCC) भारतीय राज्यघटनेच्या भाग IV मधील मार्गदर्शक तत्त्वांमध्ये (कलम 44) समाविष्ट आहे.",
      "en": "The Uniform Civil Code is included in the Directive Principles of State Policy under Article 44 of the Constitution."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 27"
  },
  {
    "id": "lokseva_ct1_q57",
    "questionNumber": 57,
    "subject": "Polity",
    "topic": "President of India",
    "questionType": "direct_factual",
    "question": {
      "mr": "भारतीय राष्ट्रपतींच्या संदर्भात खालीलपैकी कोणते विधान बरोबर आहे?\nअ) भारतीय राज्यघटनेच्या कलम 55 मध्ये राष्ट्रपतींच्या निवडणुकीच्या पद्धतीचे वर्णन केलेले आहे.\nब) राष्ट्रपतींना कलम 62 मध्ये दिलेल्या महाभियोग पद्धतीने पदावरून दूर केले जाते.",
      "en": "Which of the following statements is correct with reference to the President of India?\na) Article 55 of the Indian Constitution describes the manner of election of the President.\nb) The President is removed from office by the process of impeachment given in Article 62."
    },
    "options": {
      "mr": [
        "(1) फक्त अ",
        "(2) अ आणि ब दोन्ही",
        "(3) फक्त ब",
        "(4) अ आणि ब दोन्ही नाहीत."
      ],
      "en": [
        "(1) a only",
        "(2) Both a and b",
        "(3) b only",
        "(4) Neither a nor b."
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "कलम 55 राष्ट्रपतींच्या निवडणुकीच्या पद्धतीशी संबंधित आहे, परंतु महाभियोग कलम 61 नुसार चालवला जातो (कलम 62 नाही).",
      "en": "Article 55 describes the manner of election, but impeachment is governed by Article 61, not Article 62."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 27"
  },
  {
    "id": "lokseva_ct1_q58",
    "questionNumber": 58,
    "subject": "Polity",
    "topic": "Council of Ministers",
    "questionType": "direct_factual",
    "question": {
      "mr": "कोणत्या कलमानुसार राष्ट्रपतींना त्यांच्या कार्यात मदत करण्यासाठी पंतप्रधानांच्या नेतृत्वाखाली मंत्रिमंडळ असेल असे सूचित करते?",
      "en": "Which Article states that there shall be a Council of Ministers headed by the Prime Minister to aid the President in his functions?"
    },
    "options": {
      "mr": [
        "(1) कलम 75",
        "(2) कलम 76",
        "(3) कलम 74",
        "(4) कलम 77"
      ],
      "en": [
        "(1) Article 75",
        "(2) Article 76",
        "(3) Article 74",
        "(4) Article 77"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "कलम 74 नुसार राष्ट्रपतींना मदत व सल्ला देण्यासाठी पंतप्रधानांच्या नेतृत्वाखाली मंत्रिमंडळ असेल.",
      "en": "Article 74 states that there shall be a Council of Ministers with the Prime Minister at the head to aid and advise the President."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 27"
  },
  {
    "id": "lokseva_ct1_q59",
    "questionNumber": 59,
    "subject": "Polity",
    "topic": "State Legislature",
    "questionType": "direct_factual",
    "question": {
      "mr": "भारतीय संविधानाच्या कोणत्या कलमात राज्यामध्ये विधानपरिषद निर्माण करण्याची तरतुद आहे?\nWhich Article of the Indian Constitution provides for the creation of a Legislative Council in a State?",
      "en": "Which Article of the Indian Constitution provides for the creation of a Legislative Council in a State?"
    },
    "options": {
      "mr": [
        "कलम 169",
        "कलम 170",
        "कलम 171",
        "कलम 168"
      ],
      "en": [
        "Article 169",
        "Article 170",
        "Article 171",
        "Article 168"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "भारतीय संविधानाच्या कलम 169 मध्ये राज्यामध्ये विधानपरिषद निर्माण करण्याची किंवा नष्ट करण्याची तरतूद आहे.",
      "en": "Article 169 of the Indian Constitution provides for the creation or abolition of a Legislative Council in a State."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 28"
  },
  {
    "id": "lokseva_ct1_q60",
    "questionNumber": 60,
    "subject": "Polity",
    "topic": "Advocate General of State",
    "questionType": "direct_factual",
    "question": {
      "mr": "राज्याच्या 'महाधिवक्ता' संदर्भाी खालील विधाने विचारत घ्या.\nअ) भारतीय राज्यघटनेतील कलम 175 नुसार महाधिवक्ताची नेमणूक केली जाते.\nब) उच्च न्यायालयाचा न्यायाधीश म्हणून नियुक्त होण्यासाठी जी अर्हता आवश्यक असते ती अर्हता त्याच्या/तिच्या जवळ असणे आवश्यक आहे.\nक) त्याला/तिला राज्याच्या विधीमंडळाच्या कामकाजात भाग घेण्याचा व मत मांडण्याचा अधिकार आहे.\nड) तो/ती राज्यसनाचा 'सर्वोच्च कायदेविषयक सल्लागार' आहे.",
      "en": "Consider the following statements regarding the 'Advocate General' of a State:\na) The Advocate General is appointed under Article 175 of the Indian Constitution.\nb) He/She must possess the qualifications necessary to be appointed as a Judge of a High Court.\nc) He/She has the right to participate in the proceedings and speak in the state legislature.\nd) He/She is the 'highest legal advisor' of the State Government."
    },
    "options": {
      "mr": [
        "सर्व अचूक",
        "अ आणि ड अचूक",
        "ब, क आणि ड अचूक",
        "क आणि ड अचूक"
      ],
      "en": [
        "All are correct",
        "a and d are correct",
        "b, c and d are correct",
        "c and d are correct"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "महाधिवक्ताची नियुक्ती कलम 165 नुसार होते (कलम 175 नुसार नाही), त्यामुळे अ विधान चुकीचे आहे आणि ब, क, ड बरोबर आहेत.",
      "en": "The Advocate General is appointed under Article 165 (not 175), making statement 'a' incorrect and statements b, c, d correct."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 28"
  },
  {
    "id": "lokseva_ct1_q61",
    "questionNumber": 61,
    "subject": "Polity",
    "topic": "Local Government",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी कोणते कलम ग्रामसभेशी संबंधित आहे?\nWhich of the following Articles is related to the Gram Sabha?",
      "en": "Which of the following Articles is related to the Gram Sabha?"
    },
    "options": {
      "mr": [
        "कलम 243",
        "कलम 243 B",
        "कलम 243 C",
        "कलम 243 A"
      ],
      "en": [
        "Article 243",
        "Article 243 B",
        "Article 243 C",
        "Article 243 A"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "भारतीय संविधानाच्या कलम २४३-ए मध्ये ग्रामसभेची तरतूद करण्यात आली आहे.",
      "en": "Article 243A of the Indian Constitution provides for the Gram Sabha."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 29"
  },
  {
    "id": "lokseva_ct1_q62",
    "questionNumber": 62,
    "subject": "Polity",
    "topic": "Local Government",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी कोणते विधान बरोबर आहे?\nअ) ग्रामसेवक हा ग्रामपंचायतीचा सचिव असतो.\nब) घरपट्टी, पाणीपट्टी आणि यात्राकर ही ग्रामपंचायतीच्या उत्पन्नाची प्रमुख साधने आहेत.\nक) ग्रामसेवकाची नियुक्ती मुख्य कार्यकारी अधिकाऱ्यांकडून केली जाते.\nड) ग्रामपंचायतीची तपासणी करण्याचे अधिकार तहसीदारकडे असतात.\nपर्यायी उत्तरे :\n(1) वरीलपैकी सर्व\n(2) अ, ब आणि क\n(3) ब, क आणि ड\n(4) अ, ब आणि ड\nWhich of the following statements are correct ?\na) The Gram Sevak is the Secretary of the Gram Panchayat.\nb) House tax, water tax and pilgrimage tax are the main sources of income of the Gram Panchayat.\nc) The Gram Sevak is appointed by the Chief Executive Officer.\nd) The power to inspect the Gram Panchayat lies with the Tehsildar.",
      "en": "Which of the following statements are correct ?\na) The Gram Sevak is the Secretary of the Gram Panchayat.\nb) House tax, water tax and pilgrimage tax are the main sources of income of the Gram Panchayat.\nc) The Gram Sevak is appointed by the Chief Executive Officer.\nd) The power to inspect the Gram Panchayat lies with the Tehsildar."
    },
    "options": {
      "mr": [
        "वरीलपैकी सर्व",
        "अ, ब आणि क",
        "ब, क आणि ड",
        "अ, ब आणि ड"
      ],
      "en": [
        "All of the above",
        "a, b and c",
        "b, c and d",
        "a, b and d"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 1,
    "blindSolve2": 2,
    "explanation": {
      "mr": "ग्रामपंचायतीबाबत दिलेली सर्व विधाने (अ, ब, क आणि ड) योग्य आहेत.",
      "en": "All the given statements (a, b, c, and d) regarding the Gram Panchayat are correct."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 29"
  },
  {
    "id": "lokseva_ct1_q63",
    "questionNumber": 63,
    "subject": "Polity",
    "topic": "Constitutional Provisions",
    "questionType": "direct_factual",
    "question": {
      "mr": "दोन किंवा अधिक घटक राज्याच्या संमतीने त्या राज्यासाठी कायदा करण्याचा संसदेचा अधिकार व असा कायदा इतर घटक राज्याने स्वीकारणे अशी तरतूद राज्यघटनेच्या कुठल्या कलमामध्ये देण्यात आलेली आहे?",
      "en": "Under which Article of the Constitution is the provision made regarding the power of Parliament to legislate for two or more States by consent and adoption of such legislation by any other State?"
    },
    "options": {
      "mr": [
        "कलम 249",
        "कलम 250",
        "कलम 252",
        "कलम 352"
      ],
      "en": [
        "Article 249",
        "Article 250",
        "Article 252",
        "Article 352"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "दोन किंवा अधिक राज्यांच्या संमतीने कायदा करण्याचा संसदेचा अधिकार कलम २५२ मध्ये नमूद आहे.",
      "en": "Article 252 deals with the power of Parliament to legislate for two or more States by consent."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 30"
  },
  {
    "id": "lokseva_ct1_q64",
    "questionNumber": 64,
    "subject": "Polity",
    "topic": "Public Service Commissions",
    "questionType": "direct_factual",
    "question": {
      "mr": "भारतीय संविधानात खालीलपैकी कोणत्या अनुच्छेदानुसार लोकसेवा आयोगाची तरतूद केली आहे?",
      "en": "Provision for Public Service Commissions has been made in the Indian Constitution under which of the following Articles:"
    },
    "options": {
      "mr": [
        "अनुच्छेद 315",
        "अनुच्छेद 324",
        "अनुच्छेद 124",
        "अनुच्छेद 280"
      ],
      "en": [
        "Article 315",
        "Article 324",
        "Article 124",
        "Article 280"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "भारतीय संविधानातील अनुच्छेद ३१५ मध्ये लोकसेवा आयोगाची (संघ व राज्य) तरतूद केली आहे.",
      "en": "Article 315 of the Indian Constitution provides for the Public Service Commission."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 30"
  },
  {
    "id": "lokseva_ct1_q65",
    "questionNumber": 65,
    "subject": "Polity",
    "topic": "Election Commission",
    "questionType": "direct_factual",
    "question": {
      "mr": "निवडणूक आयोगातील केलेल्या तरतुदीबाबत योग्य विधाने निवडा.\nअ. निवडणूक आयोगामध्ये मुख्य निवडणूक आयुक्त व अन्य काही निवडणूक आयुक्त असतात, तसेच राष्ट्रपती वेळेवेळेळी गरजेनुसार त्यांची संख्या निश्चित करतात.\nब. मुख्य निवडणूक आयुक्त आणि अन्य काही निवडणूक आयुक्त यांची नियुक्ती राष्ट्रपती करतात.\nक. जेव्हा अन्य निवडणूक आयुक्तांची नियुक्ती केली जाते तेव्हा मुख्य निवडणूक आयुक्त हे निवडणूक आयोगाचे अध्यक्ष म्हणून जबाबदारी पार पाडतात.\nड. निवडणूक आयुक्ताला सहाय्य करण्यासाठी प्रादेशिक आयुक्तांची नेमणूक करताना राष्ट्रपतीला निवडणूक आयोगाशी सल्लामसलत करण्याची गरज नसते.\nपर्यायी उत्तरे :",
      "en": "Select the correct statements regarding the provisions made for the Election Commission:\na. The Election Commission consists of the Chief Election Commissioner and such number of other Election Commissioners, if any, as the President may from time to time fix.\nb. The appointment of the Chief Election Commissioner and other Election Commissioners is made by the President.\nc. When any other Election Commissioner is so appointed, the Chief Election Commissioner acts as the Chairman of the Election Commission.\nd. While appointing Regional Commissioners to assist the Election Commission, the President does not need to consult the Election Commission.\nAnswer Options:"
    },
    "options": {
      "mr": [
        "वरीलपैकी सर्व",
        "फक्त अ, ब आणि क",
        "फक्त अ, क आणि ड",
        "फक्त अ, ब आणि ड"
      ],
      "en": [
        "All of the above",
        "a, b and c only",
        "a, c and d only",
        "a, b and d only"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "विधान ड चुकीचे आहे कारण प्रादेशिक आयुक्तांच्या नियुक्तीपूर्वी राष्ट्रपतींना निवडणूक आयोगाचा सल्ला घेणे बंधनकारक असते.",
      "en": "Statement d is incorrect because the President must consult the Election Commission before appointing Regional Commissioners."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 30"
  },
  {
    "id": "lokseva_ct1_q66",
    "questionNumber": 66,
    "subject": "General Science",
    "topic": "Cell Biology",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी कोणते पेशीअंगक आदिकेंद्रकी व दृश्यकेंद्रकी दोन्ही प्रकारच्या पेशींमध्ये दिसते?",
      "en": "Which of the following cell organelles is found in both prokaryotic and eukaryotic cells?"
    },
    "options": {
      "mr": [
        "तंतुकणिका",
        "रायबोझोमْس",
        "हरितलवकें",
        "गोल्गी काय"
      ],
      "en": [
        "Mitochondria",
        "Ribosomes",
        "Chloroplasts",
        "Golgi apparatus"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "रायबोझोम हे एकमेव पेशीअंगक आदिकेंद्रकी व दृश्यकेंद्रकी दोन्ही प्रकारच्या पेशींमध्ये आढळते.",
      "en": "Ribosomes are the only cell organelles found in both prokaryotic and eukaryotic cells."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 31"
  },
  {
    "id": "lokseva_ct1_q67",
    "questionNumber": 67,
    "subject": "General Science",
    "topic": "History of Science",
    "questionType": "direct_factual",
    "question": {
      "mr": "योग्य जोड्या लावा:\nगट 'अ'\na) चरक\nb) सुश्रुत\nc) थिओफ्रॅस्टस\nगट 'ब'\ni. शल्यचिकित्सेचे जनक\nii. वनस्पतीशास्त्राचे जनक\niii. आयुर्वेदाचे जनक\nपर्यायी उत्तरे :",
      "en": "Match the following pairs correctly:\nGroup 'A'\na) Charaka\nb) Sushruta\nc) Theophrastus\nGroup 'B'\ni) Father of Surgery\nii) Father of Botany\niii) Father of Ayurveda\nAnswer Options:"
    },
    "options": {
      "mr": [
        "iii  i  ii",
        "i  iii  ii",
        "iii  ii  i",
        "ii  i  iii"
      ],
      "en": [
        "iii  i  ii",
        "i  iii  ii",
        "iii  ii  i",
        "ii  i  iii"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "चरक हे आयुर्वेदाचे जनक, सुश्रुत हे शल्यचिकित्सेचे जनक आणि थिओफ्रॅस्टस हे वनस्पतीशास्त्राचे जनक आहेत.",
      "en": "Charaka is the Father of Ayurveda, Sushruta is the Father of Surgery, and Theophrastus is the Father of Botany."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 31"
  },
  {
    "id": "lokseva_ct1_q68",
    "questionNumber": 68,
    "subject": "General Science",
    "topic": "Taxonomy and Biology Terminology",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी योग्य विधानांचा पर्याय ओळख:\nअ) 'टॅक्सोनॉमी' (Taxonomy) ही संज्ञा देण्याचे श्रेय ए. पी. डी. कॅन्डॉल यांच्याकडे जाते.\nब) 'जीवशास्त्र' (Biology) ही संज्ञा देण्याचे श्रेय अरिस्टोटल यांच्याकडे जाते.",
      "en": "Identify the correct statement(s) from the following:\na) The credit for coining the term 'Taxonomy' goes to A. P. de Candolle.\nb) The credit for coining the term 'Biology' goes to Aristotle."
    },
    "options": {
      "mr": [
        "फक्त विधान अ बरोबर",
        "फक्त विधान ब बरोबर",
        "दोन्ही विधाने बरोबर",
        "दोन्ही विधाने चूक"
      ],
      "en": [
        "Only statement a is correct",
        "Only statement b is correct",
        "Both statements are correct",
        "Both statements are incorrect"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "टॅक्सोनॉमी ही संज्ञा ए. पी. डी. कॅन्डॉल यांनी दिली, तर 'बायोलॉजी' ही संज्ञा लॅमार्क व ट्रेव्हिरानस यांनी दिली (अरिस्टोटल नव्हे).",
      "en": "The term 'Taxonomy' was coined by A. P. de Candolle, while 'Biology' was coined by Lamarck and Treviranus."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 32"
  },
  {
    "id": "lokseva_ct1_q69",
    "questionNumber": 69,
    "subject": "General Science",
    "topic": "Plant Kingdom / Thallophyta",
    "questionType": "direct_factual",
    "question": {
      "mr": "थॅलोफायटाचे (शैवाल) प्रकार व त्यामध्ये संग्रहित होणारा अन्नपदार्थ यांच्या योग्य जोड्या ओळखा:\n(1) क्लोरोफायसी - स्टार्च\n(2) फियोफायसी - मॅनिटॉल\n(3) रोडोफायसी - फ्लोरिडियन स्टार्च\n(4) वरील सर्व",
      "en": "Identify the correct pair(s) of types of Thallophyta (algae) and their stored food material:\n(1) Chlorophyceae - Starch\n(2) Phaeophyceae - Mannitol\n(3) Rhodophyceae - Floridean starch\n(4) All of the above"
    },
    "options": {
      "mr": [
        "(1) क्लोरोफायसी - स्टार्च",
        "(2) फियोफायसी - मॅनिटॉल",
        "(3) रोडोफायसी - फ्लोरिडियन स्टार्च",
        "(4) वरील सर्व"
      ],
      "en": [
        "Chlorophyceae - Starch",
        "Phaeophyceae - Mannitol",
        "Rhodophyceae - Floridean starch",
        "All of the above"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "थॅलोफायटाच्या सर्व वर्गांमधील (क्लोरोफायसी, फियोफायसी, रोडोफायसी) अन्नसंग्रहाच्या जोड्या योग्य आहेत.",
      "en": "All the pairs of stored food materials for various classes of Thallophyta are correct."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 32"
  },
  {
    "id": "lokseva_ct1_q70",
    "questionNumber": 70,
    "subject": "General Science",
    "topic": "Animal Kingdom / Excretory Organs",
    "questionType": "direct_factual",
    "question": {
      "mr": "योग्य जोड्या लावा (प्राणी संघ आणि त्यांचे उत्सर्जन अवयव):\nगट 'अ' (प्राणी संघ)\nअ) चपटे कृमी (Platyhelminthes)\nब) वलयी (Annelida)\nक) संधिपाद (Arthropoda)\nड) पृष्ठवंशीय (Vertebrates)\nगट 'ब' (उत्सर्जन अवयव)\ni) वृक्नक (Nephridia)\nii) माल्पिघियन नलिका (Malpighian tubules)\niii) ज्योतपेशी (Flame cells)\niv) वृक (Kidney)",
      "en": "Match the following pairs correctly (Animal Phylum and their Excretory Organs):\nGroup 'A' (Animal Phylum)\na) Platyhelminthes\nb) Annelida\nc) Arthropoda\nd) Vertebrates\nGroup 'B' (Excretory Organ)\ni) Nephridia\nii) Malpighian tubules\niii) Flame cells\niv) Kidney\nAnswer options:\na b c d\n(1) iii i ii iv\n(2) i iii ii iv\n(3) iii ii i iv\n(4) ii i iv iii"
    },
    "options": {
      "mr": [
        "iii i ii iv",
        "i iii ii iv",
        "iii ii i iv",
        "ii i iv iii"
      ],
      "en": [
        "iii i ii iv",
        "i iii ii iv",
        "iii ii i iv",
        "ii i iv iii"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "चपटे कृमी (ज्योतपेशी), वलयी (वृक्नक), संधिपाद (माल्पिथियन नलिका), आणि पृष्ठवंशीय (वृक) हे त्यांचे योग्य उत्सर्जन अवयव आहेत.",
      "en": "Platyhelminthes (Flame cells), Annelida (Nephridia), Arthropoda (Malpighian tubules), and Vertebrates (Kidney) are their correct excretory organs."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 33"
  },
  {
    "id": "lokseva_ct1_q71",
    "questionNumber": 71,
    "subject": "General Science",
    "topic": "Animal Classification",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी चुकीची जोडी ओळख:\n(1) सिल्वर फिश - संघीपाद संघ (Arthropoda)\n(2) स्टार फिश - कंटकचर्मी संघ (Echinodermata)\n(3) जेली फिश - निडारिया संघ (Cnidaria)\n(4) डॉग फिश - मृदुकाय संघ (Mollusca)",
      "en": "Identify the incorrect pair from the following:\n(1) Silverfish - Phylum Arthropoda\n(2) Starfish - Phylum Echinodermata\n(3) Jellyfish - Phylum Cnidaria\n(4) Dogfish - Phylum Mollusca"
    },
    "options": {
      "mr": [
        "(1) सिल्वर फिश - संघीपाद संघ (Arthropoda)",
        "(2) स्टार फिश - कंटकचर्मी संघ (Echinodermata)",
        "(3) जेली फिश - निडारिया संघ (Cnidaria)",
        "(4) डॉग फिश - मृदुकाय संघ (Mollusca)"
      ],
      "en": [
        "(1) Silverfish - Phylum Arthropoda",
        "(2) Starfish - Phylum Echinodermata",
        "(3) Jellyfish - Phylum Cnidaria",
        "(4) Dogfish - Phylum Mollusca"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "डॉग फिश (शार्क) हा मासा असून तो मृदुकाय संघात नसून 'चटणमत्स्य' किंवा मत्स्य वर्गात (Chordata) येतो.",
      "en": "Dogfish is a cartilaginous fish belonging to Phylum Chordata, not Mollusca, making option 4 the incorrect pair."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 34"
  },
  {
    "id": "lokseva_ct1_q72",
    "questionNumber": 72,
    "subject": "General Science",
    "topic": "Diseases",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी योग्य विधानांचा पर्याय ओळखा:\nअ) मलेरिया (हिवाताप) हा रोग 'प्लाज्मोडियम' या आदिजीवामुळे होतो आणि त्याचा प्रसार ॲनाफिलिस डासाच्या नेहमीमार्फत होतो.\nब) डेंग्यू हा रोग जिवाणूमुळे होतो आणि त्याचा प्रसार कुलेक्स डासाच्या नेहमीमार्फत होतो.",
      "en": "Identify the correct statement(s) from the following:\na) Malaria is caused by the protozoan 'Plasmodium' and is transmitted by the female Anopheles mosquito.\nb) Dengue is caused by bacteria and is transmitted by the female Culex mosquito."
    },
    "options": {
      "mr": [
        "(1) फक्त विधान अ बरोबर",
        "(2) फक्त विधान ब बरोबर",
        "(3) दोन्ही विधाने बरोबर",
        "(4) दोन्ही विधाने चूक"
      ],
      "en": [
        "(1) Only statement a is correct",
        "(2) Only statement b is correct",
        "(3) Both statements are correct",
        "(4) Both statements are incorrect"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "मलेरिया प्लाज्मोडियम आदिजीवामुळे आणि स्त्री ॲनाफिलिस डासामुळे होतो, तर डेंग्यू विषाणूमुळे व एडिस डासामुळे होतो.",
      "en": "Malaria is caused by a protozoan and spread by Anopheles mosquito (Statement a correct), whereas Dengue is viral, not bacterial (Statement b incorrect)."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 34"
  },
  {
    "id": "lokseva_ct1_q73",
    "questionNumber": 73,
    "subject": "General Science",
    "topic": "Vitamins",
    "questionType": "direct_factual",
    "question": {
      "mr": "योग्य जोड्या लावा (जीवनसत्त्वे आणि त्यांची रासायनिक नावे) :\nगट 'अ' (जीवनसत्त्व)\nअ) जीवनसत्त्व B1\nब) जीवनसत्त्व B2\nक) जीवनसत्त्व B3\nड) जीवनसत्त्व C\nगट 'ब' (रासायनिक नाव)\ni) रायबोफ्लेविन (Riboflavin)\nii) ॲस्कॉर्बिक आम्ल (Ascorbic acid)\niii) थायमिन (Thiamine)\niv) नियासिन (Niacin)",
      "en": "Match the following pairs correctly (Vitamins and their Chemical Names):\nGroup 'A' (Vitamin)\na) Vitamin B1\nb) Vitamin B2\nc) Vitamin B3\nd) Vitamin C\nGroup 'B' (Chemical Name)\ni) Riboflavin\nii) Ascorbic acid\niii) Thiamine\niv) Niacin"
    },
    "options": {
      "mr": [
        "1. अ - iii, ब - i, क - iv, ड - ii",
        "2. अ - i, ब - iii, क - iv, ड - ii",
        "3. अ - iii, ब - iv, क - i, ड - ii",
        "4. अ - ii, ब - i, क - iv, ड - iii"
      ],
      "en": [
        "1. a-iii, b-i, c-iv, d-ii",
        "2. a-i, b-iii, c-iv, d-ii",
        "3. a-iii, b-iv, c-i, d-ii",
        "4. a-ii, b-i, c-iv, d-iii"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "जीवनसत्त्व B1 चे नाव थायमिन, B2 चे रायबोफ्लेविन, B3 चे नियासिन आणि C चे ॲस्कॉर्बिक आम्ल आहे.",
      "en": "Vitamin B1 is Thiamine, B2 is Riboflavin, B3 is Niacin, and Vitamin C is Ascorbic acid, which matches option 1."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 34"
  },
  {
    "id": "lokseva_ct1_q74",
    "questionNumber": 74,
    "subject": "General Science",
    "topic": "Biology",
    "questionType": "direct_factual",
    "question": {
      "mr": "योग्य जोड्या लावा (हाडांचे सामान्य नाव आणि शास्त्रीय नाव):\nगट 'अ' (सामान्य नाव)\nअ) मांडीचे हाड\nब) गुडघ्याची वाटी\nक) जत्रूचे (गळ्याचे) हाड\nड) खांद्याचे हाड\nगट 'ब' (शास्त्रीय नाव)\ni) पटेला (Patella)\nii) स्कॅप्युला (Scapula)\niii) फिमर (Femur)\niv) क्लॅव्हिकल (Clavicle)",
      "en": "Match the following pairs correctly (Common Name and Scientific Name of Bones): Group 'A' (Common Name) a) Thigh bone b) Kneecap c) Collarbone d) Shoulder blade Group 'B' (Scientific Name) i) Patella ii) Scapula iii) Femur iv) Clavicle Answer options :"
    },
    "options": {
      "mr": [
        "1. a-iii, b-i, c-iv, d-ii",
        "2. a-i, b-iii, c-iv, d-ii",
        "3. a-iii, b-iv, c-i, d-ii",
        "4. a-ii, b-i, c-iv, d-iii"
      ],
      "en": [
        "1. a-iii, b-i, c-iv, d-ii",
        "2. a-i, b-iii, c-iv, d-ii",
        "3. a-iii, b-iv, c-i, d-ii",
        "4. a-ii, b-i, c-iv, d-iii"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "मांडीचे हाड फिमर, गुडघ्याची टोपी पटेला, कॉलरचे हाड क्लेव्हिकल आणि खांद्याचे हाड स्कॅपुला असते.",
      "en": "Thigh bone is Femur (iii), Kneecap is Patella (i), Collarbone is Clavicle (iv), and Shoulder blade is Scapula (ii)."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 35"
  },
  {
    "id": "lokseva_ct1_q75",
    "questionNumber": 75,
    "subject": "General Science",
    "topic": "Physics",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी योग्य विधानांचा पर्याय ओळखा: अ) 'प्रकाशवर्ष' (Light year) हे काळाचे (वेळेचे) एकक नसून ते खगोलिय अंतर मोजण्याचे एकक आहे. ब) 'पार्सेक' (Parsec) हे अंतर मोजण्याचे सर्वात मोठे खगोलीय एकक असून 1 पार्सेक म्हणजे सुमारे 3.26 प्रकाशवर्षे इतके असते. पर्यायी उत्तरे : (1) फक्त विधान अ बरोबर (2) फक्त विधान ब बरोबर (3) दोन्ही विधाने बरोबर (4) दोन्ही विधाने चूक",
      "en": "Identify the correct statement(s) from the following : a) 'Light year' is not a unit of time, but a unit used to measure astronomical distance. b) 'Parsec' is the largest astronomical unit of distance, and 1 parsec is approximately equal to 3.26 light years. Answer options : (1) Only statement a is correct (2) Only statement b is correct (3) Both statements are correct (4) Both statements are incorrect"
    },
    "options": {
      "mr": [
        "फक्त विधान अ बरोबर",
        "फक्त विधान ब बरोबर",
        "दोन्ही विधाने बरोबर",
        "दोन्ही विधाने चूक"
      ],
      "en": [
        "Only statement a is correct",
        "Only statement b is correct",
        "Both statements are correct",
        "Both statements are incorrect"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "प्रकाशवर्ष व पार्सेक ही दोन्ही अंतरे मोजण्याची खगोलीय एकके आहेत, त्यामुळे दोन्ही विधाने बरोबर आहेत.",
      "en": "Both light year and parsec are units of astronomical distance, making both statements correct."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 36"
  },
  {
    "id": "lokseva_ct1_q76",
    "questionNumber": 76,
    "subject": "General Science",
    "topic": "Physics",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी योग्य विधानांचा पर्याय ओळखा: अ) एकसमान वर्तुळाकार गतीमध्ये (Uniform circular motion) वस्तूची चाल स्थिर असते, परंतु दिशा सतत बदलत असल्यामुळे ती 'त्वरित गती' (Accelerated motion) असते. ब) जर एखाद्या गतिमान वस्तूचे सुरुवातीचे आणि अंतिम स्थान एकच असेल, तर तिचे एकूण कापलेले अंतर शून्य असते, परंतु विस्थापन शून्य नसते. पर्यायी उत्तरे : (1) फक्त विधान अ बरोबर (2) फक्त विधान ब बरोबर (3) दोन्ही विधाने बरोबर (4) दोन्ही विधाने चूक",
      "en": "Identify the correct statement(s) from the following: a) In uniform circular motion, the speed of an object remains constant, but since its direction changes continuously, it is an 'accelerated motion'. b) If the initial and final positions of a moving object are the same, its total distance traveled is zero, whereas its displacement is not zero. Answer options : (1) Only statement a is correct (2) Only statement b is correct (3) Both statements are correct (4) Both statements are incorrect"
    },
    "options": {
      "mr": [
        "फक्त विधान अ बरोबर",
        "फक्त विधान ब बरोबर",
        "दोन्ही विधाने बरोबर",
        "दोन्ही विधाने चूक"
      ],
      "en": [
        "Only statement a is correct",
        "Only statement b is correct",
        "Both statements are correct",
        "Both statements are incorrect"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 3,
    "blindSolve2": 1,
    "explanation": {
      "mr": "वर्तुळाकार गती ही त्वरित गती असते आणि विस्थापन शून्य असू शकते पण एकूण अंतर शून्य असत नाही.",
      "en": "Uniform circular motion is accelerated due to continuous direction change, and if initial and final positions are the same, displacement is zero but distance is not."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 37"
  },
  {
    "id": "lokseva_ct1_q77",
    "questionNumber": 77,
    "subject": "General Science",
    "topic": "Physics",
    "questionType": "direct_factual",
    "question": {
      "mr": "योग्य जोड्या लावा (दृष्टीदोष आणि त्यांच्या निवारणासाठी वापरली जाणारी भिंगे): गट 'अ' (दृष्टीदोष) अ. निकटदृष्टीता (Myopia) ब. दूरदृष्टीता (Hypermetropia) क. वृद्धदृष्टीता (Presbyopia) ड. दृष्टिवैषम्य (Astigmatism) गट 'ब' (निवारक भिंग) i) बहिर्वक्र भिंग (Convex lens) ii) दंडगोलाकार भिंग (Cylindrical lens) iii) अंतरवक्र भिंग (Concave lens) iv) द्विनाभीय भिंग (Bifocal lens) पर्यायी उत्तरे :",
      "en": "Match the following pairs correctly (Defects of Vision and their Corrective Lenses): Group 'A' (Defect of Vision) a) Myopia (Near/short-sightedness) b) Hypermetropia (Farsightedness) c) Presbyopia d) Astigmatism Group 'B' (Corrective Lens) i) Convex lens ii) Cylindrical lens iii) Concave lens iv) Bifocal lens Answer options :"
    },
    "options": {
      "mr": [
        "iii i iv ii",
        "i iii iv ii",
        "iii iv i ii",
        "ii i iv iii"
      ],
      "en": [
        "iii i iv ii",
        "i iii iv ii",
        "iii iv i ii",
        "ii i iv iii"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "निकटदृष्टीतेसाठी अंतरवक्र, दूरदृष्टीतेसाठी बहिर्वक्र, वृद्धदृष्टीतेसाठी द्विनाबीय आणि दृष्टिवैषम्यसाठी दंडागोलाकार भिंग वापरतात.",
      "en": "Myopia uses concave lens, hypermetropia uses convex lens, presbyopia uses bifocal lens, and astigmatism uses cylindrical lens."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 37"
  },
  {
    "id": "lokseva_ct1_q78",
    "questionNumber": 78,
    "subject": "General Science",
    "topic": "Radioactivity",
    "questionType": "direct_factual",
    "question": {
      "mr": "एका किरणोत्सारी मूलद्रव्याचा अर्धआयुष्य काळ (Half-life period) 10 दिवस आहे. जर सुरुवातीला त्या मूलद्रव्याचे 80 ग्रॅम वस्तुमान असेल, तर 30 दिवसांनंतर त्याचे किती वस्तुमान शिल्लक राहील?",
      "en": "The half-life period of a radioactive element is 10 days. If its initial mass is 80 grams, how much mass of the element will remain after 30 days?"
    },
    "options": {
      "mr": [
        "40 ग्रॅम",
        "20 ग्रॅम",
        "10 ग्रॅम",
        "30 ग्रॅम"
      ],
      "en": [
        "40 grams",
        "20 grams",
        "10 grams",
        "30 grams"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "३० दिवसांत ३ अर्धआयुष्यकाळ होतात, ज्यामुळे ८० ग्रॅमचे अर्ध्याचे निम्मे करत जाऊन १० ग्रॅम उरते.",
      "en": "After 3 half-life periods (30 days), 80g is successively halved to 40g, 20g, and finally 10 grams."
    },
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 38"
  },
  {
    "id": "lokseva_ct1_q79",
    "questionNumber": 79,
    "subject": "General Science",
    "topic": "Chemistry",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी चुकीची जोडी ओळखा (क्षार/संयुगे आणि त्यांची रासायनिक नावे व सूत्रे):\n(1) खाण्याचा सोडा (Baking soda) - सोडिअम बायकार्बोनेट (NaHCO3)\n(2) धुण्याचा सोडा (Washing soda) - सोडिअम कार्बोनेट (Na2CO3.10H2O)\n(3) विरंजक चूर्ण (Bleaching powder) - कॅल्शियम ऑक्झिक्लोराईड (CaOCl2)\n(4) प्लॅस्टर ऑफ पॅरिस (Plaster of Paris) - कॅल्शियम सल्फेट डायहायड्रेट (CaSO4.2H2O)",
      "en": "Identify the incorrect pair from the following (Salts/Compounds and their Chemical Names and Formulas):\n(1) Baking soda - Sodium bicarbonate (NaHCO3)\n(2) Washing soda - Sodium carbonate (Na2CO3.10H2O)\n(3) Bleaching powder - Calcium oxychloride (CaOCl2)\n(4) Plaster of Paris - Calcium sulphate dihydrate (CaSO4.2H2O)"
    },
    "options": {
      "mr": [
        "(1) खाण्याचा सोडा (Baking soda) - सोडिअम बायकार्बोनेट (NaHCO3)",
        "(2) धुण्याचा सोडा (Washing soda) - सोडिअम कार्बोनेट (Na2CO3.10H2O)",
        "(3) विरंजक चूर्ण (Bleaching powder) - कॅल्शियम ऑक्झिक्लोराईड (CaOCl2)",
        "(4) प्लॅस्टर ऑफ पॅरिस (Plaster of Paris) - कॅल्शियम सल्फेट डायहायड्रेट (CaSO4.2H2O)"
      ],
      "en": [
        "(1) Baking soda - Sodium bicarbonate (NaHCO3)",
        "(2) Washing soda - Sodium carbonate (Na2CO3.10H2O)",
        "(3) Bleaching powder - Calcium oxychloride (CaOCl2)",
        "(4) Plaster of Paris - Calcium sulphate dihydrate (CaSO4.2H2O)"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 4,
    "explanation": {
      "mr": "प्लॅस्टर ऑफ पॅरिस हे कॅल्शियम सल्फेट हेमीहायड्रेट (CaSO4.1/2 H2O) असते, डायहायड्रेट जिप्सम असते.",
      "en": "Plaster of Paris is calcium sulphate hemihydrate, whereas calcium sulphate dihydrate is gypsum, making option 4 incorrect."
    },
    "verificationStatus": "verified_syllabus",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 38"
  },
  {
    "id": "lokseva_ct1_q80",
    "questionNumber": 80,
    "subject": "General Science",
    "topic": "Medicines",
    "questionType": "direct_factual",
    "question": {
      "mr": "योग्य जोड्या लावा (औषधांचे प्रकार आणि त्यांची उदाहरणे):\nगट 'अ' (औषधाचा प्रकार)\nअ. वेदनाशामक (Analgesic)\nब. ज्वरनाशक (Antipyretic)\nक. प्रतिजैविक (Antibiotic)\nड. पूतिरोधक (Antiseptic)\nगट 'ब' (उदाहरण)\ni. पॅरासिटामॉल (Paracetamol)\nii. डिटॉल व टिंक्चर आयोडीन\niii. अ‍ॅस्पिरिन (Aspirin)\niv. पेनिसिलिन (Penicillin)",
      "en": "Match the following pairs correctly (Types of Medicines and their Examples):\nGroup 'A' (Type of Medicine)\na) Analgesic\nb) Antipyretic\nc) Antibiotic\nd) Antiseptic\nGroup 'B' (Example)\ni) Paracetamol\nii) Dettol and Tincture iodine\niii) Aspirin\niv) Penicillin"
    },
    "options": {
      "mr": [
        "a-iii, b-i, c-iv, d-ii",
        "a-i, b-iii, c-iv, d-ii",
        "a-iii, b-iv, c-i, d-ii",
        "a-ii, b-i, c-iv, d-iii"
      ],
      "en": [
        "a-iii, b-i, c-iv, d-ii",
        "a-i, b-iii, c-iv, d-ii",
        "a-iii, b-iv, c-i, d-ii",
        "a-ii, b-i, c-iv, d-iii"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "अ‍ॅस्पिरिन वेदनाशामक, पॅरासिटामॉल ज्वरनाशक, पेनिसिलिन प्रतिजैविक आणि डिटॉल पूतिरोधक आहे.",
      "en": "Aspirin is an analgesic, Paracetamol is an antipyretic, Penicillin is an antibiotic, and Dettol is an antiseptic."
    },
    "verificationStatus": "needs_verification",
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 39"
  },
  {
    "id": "lokseva_ct1_q81",
    "questionNumber": 81,
    "subject": "Math & Reasoning",
    "topic": "Number Series",
    "questionType": "direct_factual",
    "question": {
      "mr": "दिलेल्या मालिकेतील पुढील संख्या कोणती? 2, 5, 12, 29, 70, ?",
      "en": "What is the next number in the given series? 2, 5, 12, 29, 70, ?"
    },
    "options": {
      "mr": [
        "(1) 165",
        "(2) 169",
        "(3) 175",
        "(4) 181"
      ],
      "en": [
        "(1) 165",
        "(2) 169",
        "(3) 175",
        "(4) 181"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "दिलेल्या मालिकेत सूत्र x(2) + आदल्या संख्येचा नियम किंवा पुढील स्वरूप वापरले आहे जसे की (2×2)+1=5, (5×2)+2=12, (12×2)+5=29, (29×2)+12=70, (70×2)+29=169.",
      "en": "The series follows a pattern where each term is multiplied by 2 and added with the previous increments, resulting in (70 × 2) + 29 = 169."
    },
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 40"
  },
  {
    "id": "lokseva_ct1_q82",
    "questionNumber": 82,
    "subject": "Math & Reasoning",
    "topic": "Mathematical Operations",
    "questionType": "direct_factual",
    "question": {
      "mr": "जर x # y = x² - xy + y² असेल, तर (3 # 2) # (2 # 1) = ?",
      "en": "If x # y = x² - xy + y², then (3 # 2) # (2 # 1) = ?"
    },
    "options": {
      "mr": [
        "(1) 31",
        "(2) 37",
        "(3) 39",
        "(4) 43"
      ],
      "en": [
        "(1) 31",
        "(2) 37",
        "(3) 39",
        "(4) 43"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 1,
    "blindSolve2": 3,
    "explanation": {
      "mr": "दिलेल्या सूत्राचा वापर करून (3 # 2) = 3² - (3)(2) + 2² = 9 - 6 + 4 = 7 आणि (2 # 1) = 2² - (2)(1) + 1² = 4 - 2 + 1 = 3. नंतर (7 # 3) काढल्यास 7² - (7)(3) + 3² = 49 - 21 + 9 = 31.",
      "en": "Using the given formula, (3 # 2) = 7 and (2 # 1) = 3. Then, (7 # 3) = 49 - 21 + 9 = 31."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 40"
  },
  {
    "id": "lokseva_ct1_q83",
    "questionNumber": 83,
    "subject": "Math & Reasoning",
    "topic": "Missing Numbers",
    "questionType": "direct_factual",
    "question": {
      "mr": "रिकाम्या जागी कोणती संख्या येईल? (2, 3, 35) (3, 4, 91) (4, 5, ?)",
      "en": "Which number will come in the blank space? (2, 3, 35) (3, 4, 91) (4, 5, ?)"
    },
    "options": {
      "mr": [
        "(1) 169",
        "(2) 179",
        "(3) 189",
        "(4) 199"
      ],
      "en": [
        "(1) 169",
        "(2) 179",
        "(3) 189",
        "(4) 199"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "प्रत्येक समूहात पहिल्या दोन संख्यांच्या घनांची बेरीज तिसरी संख्या देते. उदा. 2³ + 3³ = 8 + 27 = 35, 3³ + 4³ = 27 + 64 = 91, म्हणून 4³ + 5³ = 64 + 125 = 179.",
      "en": "In each group, the sum of the cubes of the first two numbers equals the third number. Thus, 4³ + 5³ = 64 + 125 = 179."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 40"
  },
  {
    "id": "lokseva_ct1_q84",
    "questionNumber": 84,
    "subject": "Math & Reasoning",
    "topic": "Calendar",
    "questionType": "direct_factual",
    "question": {
      "mr": "एका महिन्यात नेमके तीन रविवार सम तारखांना येतात. तर त्या महिन्याच्या 20 तारखेला कोणता वार असेल?",
      "en": "In a certain month exactly three Sundays fall on even dates. What day of the week is the 20th of that month?"
    },
    "options": {
      "mr": [
        "(1) मंगळवार",
        "(2) बुधवार",
        "(3) गुरुवार",
        "(4) शुक्रवार"
      ],
      "en": [
        "(1) Tuesday",
        "(2) Wednesday",
        "(3) Thursday",
        "(4) Friday"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "एका महिन्यात तीन रविवार सम तारखांना (2, 16, 30 किंवा 4, 18 इत्यादी) येतात तेव्हा महिन्याची सुरुवात रविवारी होते आणि तो 30 किंवा 31 दिवसांचा असतो. यावरून 20 तारीख मंगळवार येते.",
      "en": "If exactly three Sundays fall on even dates, the month must start on a Sunday with 30 or 31 days. Counting forward, the 20th of that month is a Tuesday."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 41"
  },
  {
    "id": "lokseva_ct1_q85",
    "questionNumber": 85,
    "subject": "Math & Reasoning",
    "topic": "Digits and Numbers",
    "questionType": "direct_factual",
    "question": {
      "mr": "AB आणि BA या दोन अंकी संख्या आहेत. AB + BA = 121 आणि A - B = 3 असल्यास AB = ?",
      "en": "AB and BA are two-digit numbers. If AB + BA = 121 and A - B = 3, find AB."
    },
    "options": {
      "mr": [
        "(1) 85",
        "(2) 74",
        "(3) 63",
        "(4) 52"
      ],
      "en": [
        "(1) 85",
        "(2) 74",
        "(3) 63",
        "(4) 52"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "AB + BA = 11(A + B) = 121, म्हणून A + B = 11. सोबत A - B = 3 दिले आहे. दोन्ही सोडवून A = 7 आणि B = 4 मिळते, म्हणून संख्या 74 आहे.",
      "en": "AB + BA = 11(A + B) = 121 gives A + B = 11. Solving with A - B = 3 yields A = 7 and B = 4, so AB = 74."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 41"
  },
  {
    "id": "lokseva_ct1_q86",
    "questionNumber": 86,
    "subject": "Math & Reasoning",
    "topic": "Blood Relations",
    "questionType": "direct_factual",
    "question": {
      "mr": "P × Q म्हणजे P ही Q ची आई आहे; P - Q म्हणजे P ही Q ची बहीण आहे; P + Q म्हणजे P हे Q चे वडील आहेत; जर A × B - C + D असेल, तर A ही D ची कोण लागेल?",
      "en": "P × Q means P is the mother of Q; P - Q means P is the sister of Q; P + Q means P is the father of Q. If A × B - C + D, how is A related to D?"
    },
    "options": {
      "mr": [
        "(1) आईची आई",
        "(2) वडिलांची आई",
        "(3) आई",
        "(4) आत्या"
      ],
      "en": [
        "(1) Maternal grandmother",
        "(2) Paternal grandmother",
        "(3) Mother",
        "(4) Aunt"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "दिलेल्या नातेसंबंधानुसार A ही B ची आई आहे, B ही C ची बहीण आहे आणि C हे D चे वडील आहेत. याचा अर्थ B आणि C हे D चे काका/आत्या आणि आदरणीय वडील आहेत, आणि A ही त्यांची आई म्हणजेच D ची आईची आई (आजी) ठरते.",
      "en": "According to the relations, A is the mother of B, B is the sister of C, and C is the father of D. Therefore, A is the mother of D's father, making her D's maternal grandmother."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 41"
  },
  {
    "id": "lokseva_ct1_q87",
    "questionNumber": 87,
    "subject": "Math & Reasoning",
    "topic": "Percentage and Profit Loss",
    "questionType": "direct_factual",
    "question": {
      "mr": "एका वस्तूची खरेदी किंमत 800 व विक्री किंमत 920 आहे. नफा टक्केवारी किती?",
      "en": "The cost price of an article is 800 and its selling price is 920. What is the profit percent?"
    },
    "options": {
      "mr": [
        "(1) 13.5%",
        "(2) 15%",
        "(3) 18%",
        "(4) 12%"
      ],
      "en": [
        "(1) 13.5%",
        "(2) 15%",
        "(3) 18%",
        "(4) 12%"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "खरेदी किंमत 800 आणि विक्री किंमत 920 आहे, म्हणून नफा = 920 - 800 = 120. नफा टक्केवारी = (120 / 800) × 100 = 15%.",
      "en": "Profit = 920 - 800 = 120. Profit percentage = (120 / 800) × 100 = 15%."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 42"
  },
  {
    "id": "lokseva_ct1_q88",
    "questionNumber": 88,
    "subject": "Math & Reasoning",
    "topic": "Direction Sense Test",
    "questionType": "direct_factual",
    "question": {
      "mr": "सूर्योदयानंतर रोहित आणि समीर पाठीला पाठ लावून उभे आहेत. रोहितची सावली त्याच्या उजव्या बाजूला पडते. तर समीर कोणत्या दिशela तोंड करून उभा आहे?",
      "en": "Just after sunrise, Rohit and Sameer stand back to back. Rohit's shadow falls to his right. Towards which direction is Sameer facing?"
    },
    "options": {
      "mr": [
        "(1) उत्तर",
        "(2) दक्षिण",
        "(3) पूर्व",
        "(4) पश्चिम"
      ],
      "en": [
        "(1) North",
        "(2) South",
        "(3) East",
        "(4) West"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 1,
    "blindSolve2": 2,
    "explanation": {
      "mr": "सूर्योदयाच्या वेळी सावली पश्चिमेला पडते. रोहितची सावली त्याच्या उजव्या बाजूला पडत असल्याने, त्याचे तोंड दक्षिण दिशेला आहे. पाठीला पाठ लावून उभ्या असलेल्या समीरचे तोंड उत्तर दिशेला असेल.",
      "en": "At sunrise, shadows fall to the west. Since Rohit's shadow is to his right, he faces South, which means Sameer facing back-to-back is facing North."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 42"
  },
  {
    "id": "lokseva_ct1_q89",
    "questionNumber": 89,
    "subject": "Math & Reasoning",
    "topic": "Ranking and Sufficiency",
    "questionType": "direct_factual",
    "question": {
      "mr": "पुढे दिलेल्या प्रश्नाचे उत्तर काढण्यासाठी पुढीलपैकी पुरेसे असलेल्या योग्य विधानांचा पर्याय निवडा. प्रश्न : त्या रांगेत एकूण किती विद्यार्थी आहेत? विधान I : A डावीकडून 10 वा आहे. विधान II : B उजवीकडून 12 वा आहे आणि A व B यांच्यामध्ये 5 विद्यार्थी आहेत.",
      "en": "Select the Statements sufficient to answer the following question. How many students are there in a row? Statement I : A is 10ᵗʰ from the left. Statement II : B is 12ᵗʰ from the right and there are 5 students between A and B."
    },
    "options": {
      "mr": [
        "(1) फक्त विधान I पुरेसे",
        "(2) फक्त विधान II पुरेसे",
        "(3) दोन्ही विधाने मिळून पुरेसे",
        "(4) दोन्ही विधाने मिळूनही अपुरे"
      ],
      "en": [
        "(1) I alone is sufficient",
        "(2) II alone is sufficient",
        "(3) Both together are sufficient",
        "(4) Even both together are not sufficient"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 4,
    "blindSolve2": 3,
    "explanation": {
      "mr": "दिलेल्या दोन्ही विधानांमध्ये व्यक्तींचे अचूक स्थान एकमेकांशी जोडले गेले नसल्यामुळे (ओव्हरलॅप केस किंवा वेगळी केस असू शकते) एकूण विद्यार्थ्यांची संख्या निश्चित करता येत नाही.",
      "en": "Since the exact overlap or relative positions of A and B are ambiguous without knowing if their ranks cross, both statements together are insufficient to find the total number of students."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 42"
  },
  {
    "id": "lokseva_ct1_q90",
    "questionNumber": 90,
    "subject": "Math & Reasoning",
    "topic": "Number Series",
    "questionType": "direct_factual",
    "question": {
      "mr": "खालीलपैकी वेगळी संख्या कोणती? 217, 513, 730, 999",
      "en": "Which number is the odd one out? 217, 513, 730, 999"
    },
    "options": {
      "mr": [
        "(1) 217",
        "(2) 513",
        "(3) 730",
        "(4) 999"
      ],
      "en": [
        "(1) 217",
        "(2) 513",
        "(3) 730",
        "(4) 999"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 3,
    "blindSolve2": 4,
    "explanation": {
      "mr": "दिलेल्या संख्यांचे घन आणि एक यांची बेरीज तपासा: 6³+1=217, 8³+1=513, 10³-1 किंवा तत्सम, तर 730 हे 9³+1 (730) आहे पण इतर संख्या (n³ + 1) च्या स्वरूपात आहेत. अचूकपणे 730 हे 9³ + 1 आहे, पण 217 (6³+1), 513 (8³+1), 999 (10³-1) आहे. म्हणूनच 730 वेगळे आहे.",
      "en": "Looking at cubic patterns, 217 is 6³+1, 513 is 8³+1, and 999 is 10³-1. 730 is 9³+1 which breaks the alternating or consecutive sequence pattern, making it the odd one out."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 43"
  },
  {
    "id": "lokseva_ct1_q91",
    "questionNumber": 91,
    "subject": "Math & Reasoning",
    "topic": "Percentage",
    "questionType": "direct_factual",
    "question": {
      "mr": "जर साखरेची किंमत 25% ने वाढली. एका कुटुंबाला साखरेवरील खर्च फक्त 10% ने वाढवायचा आहे, तर त्यांना साखरेचा वापर किती टक्क्यांनी कमी करावा लागेल?",
      "en": "The price of sugar rises by 25%. A family wants its expenditure on sugar to rise by only 10%. By what percent should they reduce consumption?"
    },
    "options": {
      "mr": [
        "(1) 10%",
        "(2) 12%",
        "(3) 15%",
        "(4) 13.5%"
      ],
      "en": [
        "(1) 10%",
        "(2) 12%",
        "(3) 15%",
        "(4) 13.5%"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "खर्चातील वाढ ही किंमतीतील वाढ आणि वापराच्या बदलाच्या बेरजेवर अवलंबून असते. सूत्रानुसार, नवीन वापर = (1.10 / 1.25) = 0.88, म्हणजेच वापरात 12% घट करावी लागेल.",
      "en": "Expenditure equals price times consumption. By setting 1.25 * (1 - x) = 1.10, we find x = 0.12 or a 12% reduction."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 43"
  },
  {
    "id": "lokseva_ct1_q92",
    "questionNumber": 92,
    "subject": "Math & Reasoning",
    "topic": "Discount and Profit Loss",
    "questionType": "direct_factual",
    "question": {
      "mr": "एका दुकानदाराने वस्तूची छापील किंमत खरेदी किमतीपेक्षा 40% जास्त ठेवली व 10% आणि 5% अशा दोन क्रमिक सवलती दिल्या. त्याला किती टके नफा झाला?",
      "en": "A shopkeeper marks goods 40% above cost price and allows two successive discounts of 10% and 5%. What is his profit percent"
    },
    "options": {
      "mr": [
        "(1) 25%",
        "(2) 21.3%",
        "(3) 19.7%",
        "(4) 18.5%"
      ],
      "en": [
        "(1) 25%",
        "(2) 21.3%",
        "(3) 19.7%",
        "(4) 18.5%"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "खरेदी किंमत 100 मानल्यास, छापील किंमत 140 होते. दोन सवलती दिल्यानंतर विक्री किंमत 140 * 0.9 * 0.95 = 119.7 होते, म्हणजेच 19.7% नफा.",
      "en": "Let CP be 100, MP is 140. After successive discounts of 10% and 5%, SP is 140 * 0.9 * 0.95 = 119.7, giving a 19.7% profit."
    },
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 43"
  },
  {
    "id": "lokseva_ct1_q93",
    "questionNumber": 93,
    "subject": "Math & Reasoning",
    "topic": "Time and Work",
    "questionType": "direct_factual",
    "question": {
      "mr": "A आणि B एक काम 12 दिवसांत, B आणि C तेच काम 15 दिवसांत आणि C आणि A तेच काम 20 दिवसांत पूर्ण करतात. तर A एकटा ते काम किती दिवसांत पूर्ण करेल?",
      "en": "A and B can finish a work in 12 days, B and C in 15 days, and C and A in 20 days. In how many days can A alone finish that work?"
    },
    "options": {
      "mr": [
        "24 दिवस",
        "20 दिवस",
        "40 दिवस",
        "30 दिवस"
      ],
      "en": [
        "24 days",
        "20 days",
        "40 days",
        "30 days"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "A, B व C चे एका दिवसाचे काम एकत्र 1/10 आहे. त्यात वजा (B+C) चे काम केल्यास A चे एका दिवसाचे काम 1/40 येते, म्हणजेच A एकटा 40 दिवसांत पूर्ण करेल.",
      "en": "Combined 1-day work of A, B, and C is 1/10. Subtracting (B+C)'s 1-day work (1/15) gives A's 1-day work as 1/40, meaning A takes 40 days."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 44"
  },
  {
    "id": "lokseva_ct1_q94",
    "questionNumber": 94,
    "subject": "Math & Reasoning",
    "topic": "Time, Speed and Distance",
    "questionType": "direct_factual",
    "question": {
      "mr": "एक आगगाडी त्याच दिशेने 2 किमी/तास वेगाने चालणाऱ्या माणसाला 9 सेकंदांत आणि 4 किमी/तास वेगाने चालणाऱ्या दुसऱ्या माणसाला 10 सेकंदांत ओलांडते. तर आगगाडीची लांबी शोधा.",
      "en": "A train overtakes a man walking at 2 km/h in 9 seconds and another man walking at 4 km/h (in same direction) in 10 seconds. Find the length of the train."
    },
    "options": {
      "mr": [
        "45 मी.",
        "60 मी.",
        "50 मी.",
        "55 मी."
      ],
      "en": [
        "45 meter",
        "60 meter",
        "50 meter",
        "55 meter"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "आग्गोडीचा वेग काढण्यासाठी सापेक्ष गतीचा वापर करून समीकरण सोडवल्यास लांबी 50 मीटर येते.",
      "en": "Using relative speed concepts for both men, we equate the train's length to get 50 meters."
    },
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 44"
  },
  {
    "id": "lokseva_ct1_q95",
    "questionNumber": 95,
    "subject": "Math & Reasoning",
    "topic": "Mixture and Alligation",
    "questionType": "direct_factual",
    "question": {
      "mr": "दोन भांड्यात दूध व पाणी अनुक्रमे 3 : 2 व 7 : 3 या प्रमाणात आहे. 2 : 1 प्रमाणाचे मिश्रण मिळवण्यासाठी ती कोणत्या प्रमाणात मिसळावीत?",
      "en": "Two vessels contain milk and water in the ratios 3 : 2 and 7 : 3. In what ratio should they be mixed to get a mixture of milk and water as 2 : 1?"
    },
    "options": {
      "mr": [
        "2 : 1",
        "1 : 3",
        "3 : 2",
        "1 : 2"
      ],
      "en": [
        "2 : 1",
        "1 : 3",
        "3 : 2",
        "1 : 2"
      ]
    },
    "correctOptionIndex": 3,
    "printedKeyOptionNumber": 4,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "मिश्रणाच्या नियमानुसार (Alligation), दुधाच्या प्रमाणावरून भांड्यांचे गुणोत्तर 1:3 येते.",
      "en": "Applying the rule of alligation on the milk fractions gives the required ratio of 1:3."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 44"
  },
  {
    "id": "lokseva_ct1_q96",
    "questionNumber": 96,
    "subject": "Math & Reasoning",
    "topic": "Problems on Ages",
    "questionType": "direct_factual",
    "question": {
      "mr": "6 वर्षांपूर्वी A व B यांच्या वयांचे गुणोत्तर 3 : 4 होते. 6 वर्षानंतर ते 5 : 6 होईल. त्यांच्या सध्याच्या वयांची बेरीज किती?",
      "en": "Six years ago the ratio of the ages of A and B was 3 : 4. Six years hence it will be 5 : 6. What is the sum of their present ages?"
    },
    "options": {
      "mr": [
        "48 वर्षे",
        "54 वर्षे",
        "60 वर्षे",
        "42 वर्षे"
      ],
      "en": [
        "48 years",
        "54 years",
        "60 years",
        "42 years"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 1,
    "blindSolve2": 1,
    "explanation": {
      "mr": "6 वर्षांनंतर वये 5x व 6x मानून सोडवल्यास सध्याची वये 21 आणि 27 वर्षे येतात, ज्यांची बेरीज 48 वर्षे आहे.",
      "en": "Solving for ages using the given ratios yields present ages of 21 and 27 years, whose sum is 48 years."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 45"
  },
  {
    "id": "lokseva_ct1_q97",
    "questionNumber": 97,
    "subject": "Math & Reasoning",
    "topic": "Averages",
    "questionType": "direct_factual",
    "question": {
      "mr": "11 निकालांची सरासरी 50 आहे. पहिल्या 6 निकालांची सरासरी 49 व शेवटच्या 6 निकालांची सरासरी 52 आहे. सहावा निकाल किती?",
      "en": "The average of 11 results is 50. The average of the first 6 results is 49 and that of the last 6 is 52. What is the 6th result?"
    },
    "options": {
      "mr": [
        "52",
        "54",
        "56",
        "58"
      ],
      "en": [
        "52",
        "54",
        "56",
        "58"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "सहावा निकाल = (पहिल्या 6 ची बेरीज + शेवटच्या 6 ची बेरीज) - एकूण 11 ची बेरीज, म्हणजेच (6*49 + 6*52) - (11*50) = 56.",
      "en": "The 6th result is calculated as (Sum of first 6 + Sum of last 6) - Total sum = (294 + 312) - 550 = 56."
    },
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 45"
  },
  {
    "id": "lokseva_ct1_q98",
    "questionNumber": 98,
    "subject": "Math & Reasoning",
    "topic": "Algebra",
    "questionType": "direct_factual",
    "question": {
      "mr": "जर x + 1/x = 5, तर x² + 1/x² = ?",
      "en": "If x + 1/x = 5, then x² + 1/x² = ?"
    },
    "options": {
      "mr": [
        "21",
        "23",
        "25",
        "27"
      ],
      "en": [
        "21",
        "23",
        "25",
        "27"
      ]
    },
    "correctOptionIndex": 1,
    "printedKeyOptionNumber": 2,
    "blindSolve1": 2,
    "blindSolve2": 2,
    "explanation": {
      "mr": "x + 1/x = 5 दोन्ही बाजूंचा वर्ग केल्यास x² + 1/x² + 2 = 25 मिळते, ज्यामुळे उत्तर 23 येते.",
      "en": "Squaring both sides of x + 1/x = 5 gives x² + 1/x² + 2 = 25, so x² + 1/x² = 23."
    },
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 45"
  },
  {
    "id": "lokseva_ct1_q99",
    "questionNumber": 99,
    "subject": "Math & Reasoning",
    "topic": "LCM and HCF",
    "questionType": "direct_factual",
    "question": {
      "mr": "अशी लहानात लहान संख्या कोणti जिला 12, 15, 20 व 54 ने भागल्यास प्रत्येक वेळी 8 बाकी उरते?",
      "en": "What is the least number which, when divided by 12, 15, 20 and 54, leaves remainder 8 in each case?"
    },
    "options": {
      "mr": [
        "548",
        "540",
        "1088",
        "368"
      ],
      "en": [
        "548",
        "540",
        "1088",
        "368"
      ]
    },
    "correctOptionIndex": 0,
    "printedKeyOptionNumber": 1,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "12, 15, 20 व 54 यांचा लसावि (LCM) 540 आहे. प्रत्येक वेळी 8 बाकी उरण्यासाठी लसाविमध्ये 8 मिळवावे, ज्यामुळे उत्तर 1088 येते.",
      "en": "The LCM of 12, 15, 20, and 54 is 540. Adding the remainder 8 gives 540 * 2 + 8 = 1088."
    },
    "verificationStatus": "needs_verification",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 46"
  },
  {
    "id": "lokseva_ct1_q100",
    "questionNumber": 100,
    "subject": "Math & Reasoning",
    "topic": "Percentages",
    "questionType": "direct_factual",
    "question": {
      "mr": "एका संख्येचे 20% हे 120 आहेत, तर त्या संख्येचे 35% किती?",
      "en": "If 20% of a number is 120, what is 35% of that number?"
    },
    "options": {
      "mr": [
        "240",
        "200",
        "210",
        "220"
      ],
      "en": [
        "240",
        "200",
        "210",
        "220"
      ]
    },
    "correctOptionIndex": 2,
    "printedKeyOptionNumber": 3,
    "blindSolve1": 3,
    "blindSolve2": 3,
    "explanation": {
      "mr": "संख्येचे 20% = 120 असल्यास ती संख्या 600 होते. त्या संख्येचे 35% काढल्यास 600 * 0.35 = 210 येते.",
      "en": "If 20% of the number is 120, the number is 600. Then 35% of 600 is 210."
    },
    "verificationStatus": "verified_syllabus",
    "mathVerifiedByCode": true,
    "ocrConfidence": "high",
    "source": "Source: Lokseva Academy, Pune",
    "sourcePage": "Pages 46"
  }
],
  },
];
