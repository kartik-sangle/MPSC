import type { ExamTrackId, McqQuestion, QuestionArchetype } from '../types.js';
import { ORIGINAL_SYLLABUS_SEED_BANK } from './originalSyllabusSeedBank.js';
import { EXTRA_SEED_BANK } from './extraFallbackQuestions.js';
import {
  createSeededRng,
  randomizeQuestionsAndOptions,
  shuffleArrayWithRng,
} from '../services/questionRandomizer.js';

type SeedQuestion = Omit<McqQuestion, 'id' | 'questionNumber' | 'questionType'> & {
  questionType:
    | QuestionArchetype
    | 'direct'
    | 'conceptual'
    | 'multi_statement'
    | 'pair_matching';
  difficultyBand: 'easy' | 'medium' | 'hard';
  aliases?: string[];
};

const SEED_BANK: SeedQuestion[] = [
  // ================= HISTORY (10) =================
  {
    subject: 'History',
    topic: 'Social Reformers of Maharashtra',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'Who founded the "Satyashodhak Samaj" on 24 September 1873 in Pune?',
      mr: '२४ सप्टेंबर १८७३ रोजी पुण्यात "सत्यशोधक समाजाची" स्थापना कोणी केली?',
    },
    options: {
      en: ['Mahatma Jyotirao Phule', 'Gopal Ganesh Agarkar', 'Maharshi Vitthal Ramji Shinde', 'Rajarshi Shahu Maharaj'],
      mr: ['महात्मा ज्योतिराव फुले', 'गोपाळ गणेश आगरकर', 'महर्षी विठ्ठल रामजी शिंदे', 'राजर्षी शाहू महाराज'],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Mahatma Jyotirao Phule founded the Satyashodhak Samaj in Pune on 24 September 1873 to liberate marginalized castes from social inequality and priestly exploitation. Its mouthpiece was "Deenbandhu", edited by Krishnarao Bhalekar.',
      mr: 'महात्मा ज्योतिराव फुले यांनी २४ सप्टेंबर १८७३ रोजी पुण्यात सत्यशोधक समाजाची स्थापना केली. बहुजन समाजाला सामाजिक विषमता व पुरोहितशाहीच्या शोषणातून मुक्त करणे हा याचा मुख्य उद्देश होता. "दीनबंधू" हे या समाजाचे मुखपत्र होते.',
    },
  },
  {
    subject: 'History',
    topic: 'Newspapers & Periodicals',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'Which social reformer started the first Marathi newspaper "Darpan" in 1832?',
      mr: '१८३२ मध्ये "दर्पण" हे पहिले मराठी वृत्तपत्र कोणी सुरू केले?',
    },
    options: {
      en: ['Lokhitwadi Gopal Hari Deshmukh', 'Balshastri Jambhekar', 'Bhau Mahajan', 'Dadoba Pandurang Tarkhadkar'],
      mr: ['लोकहितवादी गोपाळ हरी देशमुख', 'बाळशास्त्री जांभेकर', 'भाऊ महाजन', 'दादोबा पांडुरंग तर्खडकर'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Acharya Balshastri Jambhekar launched "Darpan" on 6 January 1832 in Mumbai in both English and Marathi. Hence, 6 January is celebrated as "Patrakar Din" (Journalists Day) in Maharashtra.',
      mr: 'आचार्य बाळशास्त्री जांभेकर यांनी ६ जानेवारी १८३२ रोजी मुंबईतून "दर्पण" हे पहिले मराठी व इंग्रजी द्वैभाषिक वृत्तपत्र सुरू केले. त्यामुळे ६ जानेवारी हा दिवस महाराष्ट्रात "पत्रकार दिन" म्हणून साजरा केला जातो.',
    },
  },
  {
    subject: 'History',
    topic: 'Prarthana Samaj & Renaissance',
    questionType: 'conceptual',
    difficultyBand: 'medium',
    question: {
      en: 'Consider the following statements regarding Prarthana Samaj (1867):\nA. It was founded in Mumbai by Dr. Atmaram Pandurang.\nB. It advocated idol worship and strict caste hierarchy.\nWhich of the above statements is/are correct?',
      mr: 'प्रार्थना समाज (१८६७) बाबत खालील विधाने विचारात घ्या:\nअ. याची स्थापना मुंबईत डॉ. आत्माराम पांडुरंग यांनी केली.\nब. या समाजाने मूर्तिपूजा व कडक जातिव्यवस्थेचा पुरस्कार केला.\nवरीलपैकी कोणते विधान/विधाने बरोबर आहेत?',
    },
    options: {
      en: ['Only A', 'Only B', 'Both A and B', 'Neither A nor B'],
      mr: ['फक्त अ', 'फक्त ब', 'अ आणि ब दोन्ही', 'अ आणि ब दोन्हीही नाही'],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Statement A is correct: Prarthana Samaj was established in Mumbai on 31 March 1867 by Dr. Atmaram Pandurang (inspired by Keshab Chandra Sen). Statement B is incorrect because it opposed idol worship, caste distinctions, and child marriage.',
      mr: 'विधान अ बरोबर आहे: प्रार्थना समाजाची स्थापना ३१ मार्च १८६७ रोजी मुंबई येथे डॉ. आत्माराम पांडुरंग यांनी केली. विधान ब चूक आहे कारण प्रार्थना समाजाने मूर्तिपूजा, जातिभेद आणि बालविवाहाला विरोध केला.',
    },
  },
  {
    subject: 'History',
    topic: 'Samyukta Maharashtra Movement',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'Who was the President of the Samyukta Maharashtra Samiti formed in Pune in February 1956?',
      mr: 'फेब्रुवारी १९५६ मध्ये पुण्यात स्थापन झालेल्या संयुक्त महाराष्ट्र समितीचे अध्यक्ष कोण होते?',
    },
    options: {
      en: ['Shripad Amrit Dange', 'S. M. Joshi', 'Keshavrao Jedhe', 'Acharya Atre'],
      mr: ['श्रीपाद अमृत डांगे', 'एस. एम. जोशी', 'केशवराव जेधे', 'आचार्य अत्रे'],
    },
    correctOptionIndex: 2,
    explanation: {
      en: 'Keshavrao Jedhe was the President and S. M. Joshi was the General Secretary of the Samyukta Maharashtra Samiti founded on 6 February 1956 at Tilak Smarak Mandir, Pune.',
      mr: '६ फेब्रुवारी १९५६ रोजी पुणे येथील टिळक स्मारक मंदिरात स्थापन झालेल्या संयुक्त महाराष्ट्र समितीचे अध्यक्ष केशवराव जेधे तर सरचिटणीस एस. एम. जोशी होते.',
    },
  },
  {
    subject: 'History',
    topic: 'Revolutionary Movement',
    questionType: 'pair_matching',
    difficultyBand: 'medium',
    question: {
      en: 'Match the following organizations with their founders:\n1. Abhinav Bharat — i. V. D. Savarkar\n2. Depressed Classes Mission — ii. V. R. Shinde\n3. Bahishkrit Hitakarini Sabha — iii. Dr. B. R. Ambedkar\n4. Seva Sadan — iv. Ramabai Ranade',
      mr: 'खालील संस्था व त्यांचे संस्थापक यांच्या जोड्या जुळवा:\n१. अभिनव भारत — i. वि. दा. सावरकर\n२. डिप्रेस्ड क्लासेस मिशन — ii. वि. रा. शिंदे\n३. बहिष्कृत हितकारिणी सभा — iii. डॉ. बाबासाहेब आंबेडकर\n४. सेवा सदन — iv. रमाबाई रानडे',
    },
    options: {
      en: ['1-i, 2-ii, 3-iii, 4-iv', '1-ii, 2-i, 3-iii, 4-iv', '1-i, 2-iii, 3-ii, 4-iv', '1-iv, 2-ii, 3-iii, 4-i'],
      mr: ['१-i, २-ii, ३-iii, ४-iv', '१-ii, २-i, ३-iii, ४-iv', '१-i, २-iii, ३-ii, ४-iv', '१-iv, २-ii, ३-iii, ४-i'],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'All four pairs match directly: Abhinav Bharat (1904, V. D. Savarkar), Depressed Classes Mission (1906, Maharshi V. R. Shinde), Bahishkrit Hitakarini Sabha (1924, Dr. B. R. Ambedkar), and Seva Sadan (1908/1909, Ramabai Ranade & G. K. Devdhar).',
      mr: 'चारही जोड्या योग्य आहेत: अभिनव भारत (१९०४, सावरकर), डिप्रेस्ड क्लासेस मिशन (१९०६, महर्षी वि. रा. शिंदे), बहिष्कृत हितकारिणी सभा (१९२४, डॉ. आंबेडकर) आणि सेवा सदन (रमाबाई रानडे).',
    },
  },
  {
    subject: 'History',
    topic: '1857 Revolt & Peasant Uprisings',
    questionType: 'multi_statement',
    difficultyBand: 'hard',
    question: {
      en: 'Which of the following statements about the Deccan Riots (1875) is/are INCORRECT?\nA. The riots began in Supa village of Pune district.\nB. Peasants targeted Marwari and Gujarati moneylenders (Sahukars).\nC. The Deccan Agriculturists Relief Act was passed in 1879 following the riots.\nD. Vasudev Balwant Phadke led the Supa riot directly.',
      mr: '१८७५ च्या डेक्कन दंग्याबाबत (खतफोडीचे बंड) खालीलपैकी कोणते विधान चूक आहे?\nअ. दंग्याची सुरुवात पुणे जिल्ह्यातील सुपा गावातून झाली.\nब. शेतकऱ्यांनी मारवाडी व गुजराती सावकारांविरुद्ध उठाव केला.\nक. यानंतर १८७९ मध्ये डेक्कन ॲग्रिकल्चरिस्ट्स रिलीफ ॲक्ट संमत करण्यात आला.\nड. सुपा येथील दंग्याचे थेट नेतृत्व वासुदेव बळवंत फडके यांनी केले.',
    },
    options: {
      en: ['Only A and B', 'Only C', 'Only D', 'Both B and D'],
      mr: ['फक्त अ आणि ब', 'फक्त क', 'फक्त ड', 'ब आणि ड दोन्ही'],
    },
    correctOptionIndex: 2,
    explanation: {
      en: 'Statements A, B, and C are historically accurate. Statement D is incorrect: the 1875 Supa peasant uprising was spontaneous against moneylenders; Vasudev Balwant Phadke led an armed Ramoshi rebellion later in 1879.',
      mr: 'विधाने अ, ब आणि क बरोबर आहेत. विधान ड चूक आहे कारण १८७५ मधील सुपा येथील उठाव शेतकऱ्यांनी सावकारांविरुद्ध स्वयंस्फूर्तीने केला होता; वासुदेव बळवंत फडके यांनी १८७९ मध्ये रामोशी बांधवांना संघटित करून सशस्त्र उठाव केला.',
    },
  },
  {
    subject: 'History',
    topic: 'Constitutional Acts',
    questionType: 'assertion_reason',
    difficultyBand: 'hard',
    question: {
      en: 'Assertion (A): The Government of India Act, 1935 introduced Provincial Autonomy.\nReason (R): Dyarchy in the provinces was abolished and responsible governments were set up in provinces.',
      mr: 'विधान (A): १९३५ च्या भारत सरकार कायद्याने प्रांतीय स्वायत्तता सुरू केली.\nकारण (R): प्रांतांमधील द्विदल शासनपद्धती रद्द करून जबाबदार शासनपद्धती स्थापन करण्यात आली.',
    },
    options: {
      en: [
        'Both A and R are true, and R is the correct explanation of A',
        'Both A and R are true, but R is not the correct explanation of A',
        'A is true, but R is false',
        'A is false, but R is true',
      ],
      mr: [
        'A आणि R दोन्ही सत्य आहेत आणि R हे A चे योग्य स्पष्टीकरण आहे',
        'A आणि R दोन्ही सत्य आहेत, पण R हे A चे योग्य स्पष्टीकरण नाही',
        'A सत्य आहे, पण R असत्य आहे',
        'A असत्य आहे, पण R सत्य आहे',
      ],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'The GOI Act 1935 abolished provincial dyarchy (introduced by the 1919 Act) and replaced it with Provincial Autonomy, where governors acted with the advice of ministers responsible to provincial legislatures.',
      mr: '१९३५ च्या कायद्याने १९१९ च्या कायद्यातील प्रांतिक द्विदल राज्यपद्धती रद्द केली आणि प्रांतीय स्वायत्तता लागू केली, ज्यामुळे प्रांतांत जबाबदार मंत्रीमंडळे कार्यरत झाली.',
    },
  },
  {
    subject: 'History',
    topic: 'Rajarshi Shahu Maharaj',
    questionType: 'conceptual',
    difficultyBand: 'medium',
    question: {
      en: 'In which year did Rajarshi Shahu Maharaj issue the historic reservation order reserving 50% of state jobs in Kolhapur State for backward classes?',
      mr: 'राजर्षी शाहू महाराजांनी कोल्हापूर संस्थानातील मागासवर्गीयांसाठी ५०% नोकऱ्या राखीव ठेवण्याचा ऐतिहासिक आदेश कोणत्या वर्षी काढला?',
    },
    options: {
      en: ['1894', '1902', '1911', '1918'],
      mr: ['१८९४', '१९०२', '१९११', '१९१८'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'On 26 July 1902, Rajarshi Shahu Maharaj issued the landmark notification reserving 50% of posts in the Kolhapur State administration for backward classes — the first such affirmative action order in India.',
      mr: '२६ जुलै १९०२ रोजी राजर्षी शाहू महाराजांनी कोल्हापूर संस्थानात मागासवर्गीयांसाठी प्रशासकीय नोकऱ्यांमध्ये ५०% आरक्षणाचा ऐतिहासिक जाहीरनामा काढला.',
    },
  },

  // ================= GEOGRAPHY (10) =================
  {
    subject: 'Geography',
    topic: 'Rivers of Maharashtra',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'Which is the longest river flowing through Maharashtra (approx. 668 km within the state)?',
      mr: 'महाराष्ट्रातून वाहणारी सर्वात लांब नदी कोणती (राज्यातील लांबी सुमारे ६६८ किमी)?',
    },
    options: {
      en: ['Krishna', 'Tapi', 'Godavari', 'Bhima'],
      mr: ['कृष्णा', 'तापी', 'गोदावरी', 'भीमा'],
    },
    correctOptionIndex: 2,
    explanation: {
      en: 'The Godavari originates at Trimbakeshwar (Nashik) and flows ~668 km through Maharashtra before entering Telangana. Its total length is 1,465 km, and its basin covers nearly 49% of Maharashtra.',
      mr: 'गोदावरी नदीचा उगम नाशिक जिल्ह्यातील त्र्यंबकेश्वर येथे होतो. महाराष्ट्रातील तिची लांबी सुमारे ६६८ किमी असून ती राज्यातील सुमारे ४९% क्षेत्रफळ व्यापते.',
    },
  },
  {
    subject: 'Geography',
    topic: 'Mountain Passes (Ghats)',
    questionType: 'pair_matching',
    difficultyBand: 'medium',
    question: {
      en: 'Match the following Sahyadri passes (Ghats) with the routes they connect:\n1. Thal Ghat — i. Mumbai to Nashik\n2. Bhor Ghat — ii. Mumbai to Pune\n3. Kumbharli Ghat — iii. Chiplun to Karad\n4. Amboli Ghat — iv. Sawantwadi to Belagavi',
      mr: 'सह्याद्रीतील घाट व ते जोडणारे मार्ग यांच्या जोड्या जुळवा:\n१. थळ घाट — i. मुंबई ते नाशिक\n२. भोर घाट — ii. मुंबई ते पुणे\n३. कुंभार्ली घाट — iii. चिपळूण ते कराड\n४. आंबोली घाट — iv. सावंतवाडी ते बेळगाव',
    },
    options: {
      en: ['1-i, 2-ii, 3-iii, 4-iv', '1-ii, 2-i, 3-iii, 4-iv', '1-i, 2-iii, 3-ii, 4-iv', '1-iv, 2-ii, 3-i, 4-iii'],
      mr: ['१-i, २-ii, ३-iii, ४-iv', '१-ii, २-i, ३-iii, ४-iv', '१-i, २-iii, ३-ii, ४-iv', '१-iv, २-ii, ३-i, ४-iii'],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Thal (Kasara) Ghat connects Mumbai-Nashik; Bhor (Khandala) Ghat connects Mumbai-Pune; Kumbharli Ghat connects Chiplun-Karad; and Amboli Ghat connects Sawantwadi-Belagavi.',
      mr: 'थळ (कसारा) घाट मुंबई-नाशिक, भोर (खंडाळा) घाट मुंबई-पुणे, कुंभार्ली घाट चिपळूण-कराड तर आंबोली घाट सावंतवाडी-बेळगाव यांना जोडतो.',
    },
  },
  {
    subject: 'Geography',
    topic: 'Maharashtra Physiography',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'Which is the highest peak in Maharashtra, located on the Ahmednagar-Nashik border?',
      mr: 'अहमदनगर आणि नाशिक जिल्ह्यांच्या सीमेवर असलेले महाराष्ट्रातील सर्वोच्च शिखर कोणते?',
    },
    options: {
      en: ['Salher (1,567 m)', 'Kalsubai (1,646 m)', 'Mahabaleshwar (1,438 m)', 'Harishchandragad (1,424 m)'],
      mr: ['साल्हेर (१,५६७ मी)', 'कळसूबाई (१,६४६ मी)', 'महाबळेश्वर (१,४३८ मी)', 'हरिश्चंद्रगड (१,४२४ मी)'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Kalsubai (1,646 meters) in the Kalsubai-Harishchandragad Wildlife Sanctuary is the highest peak in Maharashtra. Salher (1,567 m) is the second highest.',
      mr: 'कळसूबाई (१,६४६ मीटर) हे महाराष्ट्रातील सर्वोच्च शिखर आहे. त्यानंतर साल्हेर (१,५६७ मी) हे दुसऱ्या क्रमांकाचे उंच शिखर आहे.',
    },
  },
  {
    subject: 'Geography',
    topic: 'River Order & Tributaries',
    questionType: 'conceptual',
    difficultyBand: 'hard',
    question: {
      en: 'Arrange the following Konkan rivers from North to South correctly:',
      mr: 'खालील कोकणातील नद्यांचा उत्तरेकडून दक्षिणेकडे योग्य क्रम लावा:',
    },
    options: {
      en: [
        'Vaitarna -> Ulhas -> Savitri -> Vashishthi -> Terehol',
        'Ulhas -> Vaitarna -> Vashishthi -> Savitri -> Terehol',
        'Vaitarna -> Savitri -> Ulhas -> Terehol -> Vashishthi',
        'Terehol -> Vashishthi -> Savitri -> Ulhas -> Vaitarna',
      ],
      mr: [
        'वैतरणा -> उल्हास -> सावित्री -> वशिष्ठी -> तेरेखोल',
        'उल्हास -> वैतरणा -> वशिष्ठी -> सावित्री -> तेरेखोल',
        'वैतरणा -> सावित्री -> उल्हास -> तेरेखोल -> वशिष्ठी',
        'तेरेखोल -> वशिष्ठी -> सावित्री -> उल्हास -> वैतरणा',
      ],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Moving North to South along the Konkan coast: Vaitarna (Palghar), Ulhas (Thane/Raigad), Savitri (Raigad/Ratnagiri border), Vashishthi (Ratnagiri), and Terehol (Sindhudurg southern boundary).',
      mr: 'उत्तरेकडून दक्षिणेकडे कोकणातील नद्यांचा क्रम: वैतरणा (पालघर), उल्हास (ठाणे/रायगड), सावित्री (रायगड/रत्नागिरी सीमा), वशिष्ठी (रत्नागिरी) आणि तेरेखोल (सिंधुदुर्ग दक्षिण सीमा).',
    },
  },
  {
    subject: 'Geography',
    topic: 'Soils & Agriculture',
    questionType: 'multi_statement',
    difficultyBand: 'medium',
    question: {
      en: 'Consider the following statements about Regur (Black Cotton) soil in Maharashtra:\nA. It is formed from weathering of Deccan Trap Basalt rock.\nB. It has high moisture retention capacity.\nC. It is rich in Nitrogen and Phosphorus.\nWhich statements are correct?',
      mr: 'महाराष्ट्रातील रेगूर (काळ्या) मृदेबाबत खालील विधाने विचारात घ्या:\nअ. ती डेक्कन ट्रॅप बेसॉल्ट खडकाच्या अपक्षयातून तयार झाली आहे.\nब. तिची ओलावा टिकवून ठेवण्याची क्षमता जास्त असते.\nक. तिच्यात नायट्रोजन आणि स्फुरदाचे प्रमाण मुबलक असते.\nवरीलपैकी कोणती विधाने बरोबर आहेत?',
    },
    options: {
      en: ['A and B only', 'B and C only', 'A and C only', 'All A, B and C'],
      mr: ['फक्त अ आणि ब', 'फक्त ब आणि क', 'फक्त अ आणि क', 'अ, ब आणि क सर्व'],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Regur soil is derived from Deccan Trap Basalt (A is correct) and swells when wet, retaining moisture well (B is correct). However, like most Indian soils, it is deficient in Nitrogen, Phosphorus, and humus (C is incorrect).',
      mr: 'रेगूर मृदा बेसॉल्ट खडकापासून बनली असून तिची जलधारण क्षमता जास्त असते (अ व ब बरोबर). परंतु तिच्यात नायट्रोजन, फॉस्फरस आणि सेंद्रिय पदार्थांची कमतरता असते (क चूक).',
    },
  },
  {
    subject: 'Geography',
    topic: 'Census 2011 & Minerals',
    questionType: 'direct',
    difficultyBand: 'medium',
    question: {
      en: 'According to Census 2011, which district in Maharashtra recorded the highest sex ratio?',
      mr: '२०११ च्या जनगणनेनुसार महाराष्ट्रातील कोणत्या जिल्ह्यात लिंगगुणोत्तर सर्वाधिक नोंदवले गेले?',
    },
    options: {
      en: ['Sindhudurg', 'Ratnagiri', 'Gondia', 'Satara'],
      mr: ['सिंधुदुर्ग', 'रत्नागिरी', 'गोंदिया', 'सातारा'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Ratnagiri recorded the highest sex ratio in Maharashtra at 1,122 females per 1,000 males in Census 2011, followed by Sindhudurg (1,036) and Gondia (999).',
      mr: '२०११ च्या जनगणनेनुसार रत्नागिरी जिल्ह्याचे लिंगगुणोत्तर सर्वाधिक (१,१२२) होते. त्यानंतर सिंधुदुर्ग (१,०३६) आणि गोंदिया (९९९) यांचा क्रमांक लागतो.',
    },
  },
  {
    subject: 'Geography',
    topic: 'Climatology & Environment',
    questionType: 'assertion_reason',
    difficultyBand: 'hard',
    question: {
      en: 'Assertion (A): The Eastern part of Western Ghats (Marathwada & Western Maharashtra rain-shadow) receives significantly lower rainfall than Konkan.\nReason (R): Moisture-laden South-West monsoon winds lose most moisture on the windward Sahyadri slope and descend adiabatically warming on the leeward side.',
      mr: 'विधान (A): पश्चिम घाटाच्या पूर्वेकडील भागाला (पर्जन्यछायेचा प्रदेश) कोकणापेक्षा खूपच कमी पाऊस पडतो.\nकारण (R): नैऋत्य मान्सून वारे सह्याद्रीच्या वाऱ्याकडील उतारावर भरपूर पाऊस पाडतात व वाऱ्याविरुद्ध बाजूला उतरताना कोरडे व उष्ण होतात.',
    },
    options: {
      en: [
        'Both A and R are true, and R is the correct explanation of A',
        'Both A and R are true, but R is not the correct explanation of A',
        'A is true, but R is false',
        'A is false, but R is true',
      ],
      mr: [
        'A आणि R दोन्ही सत्य आहेत आणि R हे A चे योग्य स्पष्टीकरण आहे',
        'A आणि R दोन्ही सत्य आहेत, पण R हे A चे योग्य स्पष्टीकरण नाही',
        'A सत्य आहे, पण R असत्य आहे',
        'A असत्य आहे, पण R सत्य आहे',
      ],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Orographic precipitation on the windward Sahyadri escarpment leaves the leeward rain-shadow zone (parts of Ahmednagar, Solapur, Pune East, Beed) dry as descending air warms adiabatically and reduces relative humidity.',
      mr: 'सह्याद्रीच्या पश्चिम उतारावर प्रतिरोध पर्जन्य पडल्यानंतर वारे पूर्व उतारावर उतरताना त्यातील बाष्प कमी होते व तापमान वाढते, त्यामुळे पर्जन्यछायेचा प्रदेश निर्माण होतो.',
    },
  },

  // ================= POLITY (10) =================
  {
    subject: 'Polity',
    topic: 'Panchayati Raj in Maharashtra',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'Which committee recommended the three-tier Panchayati Raj system specifically adopted in Maharashtra in 1962?',
      mr: 'महाराष्ट्रात १९६२ मध्ये लागू झालेल्या त्रिस्तरीय पंचायत राज व्यवस्थेची शिफारस कोणत्या समितीने केली होती?',
    },
    options: {
      en: ['Balwant Rai Mehta Committee', 'Vasantrao Naik Committee', 'L. M. Singhvi Committee', 'P. B. Patil Committee'],
      mr: ['बळवंतराय मेहता समिती', 'वसंतराव नाईक समिती', 'एल. एम. सिंघवी समिती', 'पी. बी. पाटील समिती'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'The Vasantrao Naik Committee (appointed by Maharashtra Govt in 1960, submitted report in 1961) recommended making the Zilla Parishad the strongest executive tier, leading to the Maharashtra Zilla Parishad & Panchayat Samitis Act, 1961 (effective 1 May 1962).',
      mr: '१९६० मध्ये नेमलेल्या वसंतराव नाईक समितीच्या शिफारशीवरून महाराष्ट्रात जिल्हा परिषद हा मुख्य घटक ठेवून १ मे १९६२ पासून त्रिस्तरीय पंचायत राज व्यवस्था सुरू झाली.',
    },
  },
  {
    subject: 'Polity',
    topic: 'Fundamental Rights',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'Which Article of the Indian Constitution was described by Dr. B. R. Ambedkar as the "Heart and Soul of the Constitution"?',
      mr: 'भारतीय राज्यघटनेतील कोणत्या कलमाचे वर्णन डॉ. बाबासाहेब आंबेडकर यांनी "घटनेचा आत्मा व हृदय" असे केले आहे?',
    },
    options: {
      en: ['Article 14', 'Article 19', 'Article 21', 'Article 32'],
      mr: ['कलम १४', 'कलम १९', 'कलम २१', 'कलम ३२'],
    },
    correctOptionIndex: 3,
    explanation: {
      en: 'Article 32 guarantees the Right to Constitutional Remedies, empowering citizens to directly move the Supreme Court via writs (Habeas Corpus, Mandamus, Prohibition, Certiorari, Quo Warranto) for enforcement of Fundamental Rights.',
      mr: 'कलम ३२ (घटनात्मक उपाययोजनांचा हक्क) अंतर्गत मूलभूत हक्कांच्या संरक्षणासाठी नागरिकांना थेट सर्वोच्च न्यायालयात दाद मागता येते. या कलमाला डॉ. आंबेडकरांनी घटनेचा आत्मा म्हटले आहे.',
    },
  },
  {
    subject: 'Polity',
    topic: 'Constitutional Amendments',
    questionType: 'conceptual',
    difficultyBand: 'medium',
    question: {
      en: 'Which Constitutional Amendment lowered the voting age from 21 years to 18 years for Lok Sabha and State Assembly elections?',
      mr: 'कोणत्या घटनादुरुस्तीद्वारे लोकसभा व विधानसभा निवडणुकांसाठी मतदानाचे वय २१ वर्षांवरून १८ वर्षे करण्यात आले?',
    },
    options: {
      en: ['42nd Amendment Act, 1976', '44th Amendment Act, 1978', '61st Amendment Act, 1988', '73rd Amendment Act, 1992'],
      mr: ['४२ वी घटनादुरुस्ती, १९७६', '४४ वी घटनादुरुस्ती, १९७८', '६१ वी घटनादुरुस्ती, १९८८', '७३ वी घटनादुरुस्ती, १९९२'],
    },
    correctOptionIndex: 2,
    explanation: {
      en: 'The 61st Constitutional Amendment Act, 1988 (effective 28 March 1989) amended Article 326 to lower the voting age from 21 to 18 years.',
      mr: '६१ व्या घटनादुरुस्ती कायद्याद्वारे (१९८८, लागू १९८९) कलम ३२६ मध्ये सुधारणा करून मतदानाची वयोमर्यादा २१ वरून १८ वर्षे करण्यात आली.',
    },
  },
  {
    subject: 'Polity',
    topic: 'State Legislature & Governor',
    questionType: 'multi_statement',
    difficultyBand: 'hard',
    question: {
      en: 'Consider the following statements regarding the Maharashtra State Legislature:\nA. Maharashtra has a bicameral legislature consisting of Vidhan Sabha and Vidhan Parishad.\nB. The maximum strength of the Vidhan Parishad cannot exceed one-third of the total strength of the Vidhan Sabha.\nC. A Money Bill can be introduced in either House of the State Legislature.\nWhich of the above statements are correct?',
      mr: 'महाराष्ट्र राज्य विधिमंडळाबाबत खालील विधाने विचारात घ्या:\nअ. महाराष्ट्रात विधानसभा व विधानपरिषद असे द्विगृही विधिमंडळ आहे.\nब. विधानपरिषदेची सदस्यसंख्या विधानसभेच्या एकूण सदस्यसंख्येच्या एक-तृतीयांशपेक्षा जास्त असू शकत नाही.\nक. धनविधेयक राज्य विधिमंडळाच्या कोणत्याही सभागृहात मांडता येते.\nवरीलपैकी कोणती विधाने बरोबर आहेत?',
    },
    options: {
      en: ['Only A and B', 'Only B and C', 'Only A and C', 'All A, B and C'],
      mr: ['फक्त अ आणि ब', 'फक्त ब आणि क', 'फक्त अ आणि क', 'अ, ब आणि क सर्व'],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'A and B are correct (Article 168 & Article 171: Vidhan Parishad max strength is 1/3rd of Assembly, min 40). Statement C is incorrect: under Article 198, a Money Bill can ONLY be introduced in the Legislative Assembly (Vidhan Sabha), not in the Council.',
      mr: 'अ व ब बरोबर आहेत (कलम १७१ नुसार विधानपरिषदेची कमाल सदस्यसंख्या विधानसभेच्या १/३ असते). विधान क चूक आहे कारण कलम १९८ नुसार धनविधेयक फक्त विधानसभेतच मांडता येते.',
    },
  },
  {
    subject: 'Polity',
    topic: 'Parliament & Anti-Defection',
    questionType: 'multi_statement',
    difficultyBand: 'hard',
    question: {
      en: 'With reference to the Tenth Schedule (Anti-Defection Law) of the Constitution, consider:\nA. It was inserted by the 52nd Constitutional Amendment Act, 1985.\nB. The Presiding Officer of the House decides disqualification questions, and their decision is immune from Judicial Review.\nWhich statement(s) is/are correct?',
      mr: 'राज्यघटनेच्या १० व्या परिशिष्टाबाबत (पक्षांतर बंदी कायदा) खालील विधाने विचारात घ्या:\nअ. हे परिशिष्ट ५२ व्या घटनादुरुस्ती कायद्याने (१९८५) समाविष्ट केले गेले.\nब. सभागृहाचे पीठासीन अधिकारी अपात्रतेचा निर्णय घेतात व त्यांचा निर्णय न्यायालयीन पुनर्विलोकनाच्या (Judicial Review) कक्षेबाहेर आहे.\nकोणते विधान बरोबर आहे?',
    },
    options: {
      en: ['Only A', 'Only B', 'Both A and B', 'Neither A nor B'],
      mr: ['फक्त अ', 'फक्त ब', 'अ आणि ब दोन्ही', 'एकही नाही'],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Statement A is correct (52nd Amendment, 1985). Statement B is incorrect: in Kihoto Hollohan vs. Zachillhu (1992), the Supreme Court ruled that the Speaker/Chairman acts as a tribunal and their decision IS subject to Judicial Review.',
      mr: 'विधान अ बरोबर आहे. विधान ब चूक आहे कारण किहोतो होलोहन खटल्यात (१९९२) सर्वोच्च न्यायालयाने स्पष्ट केले की अध्यक्षांचा निर्णय न्यायालयीन पुनर्विलोकनास पात्र आहे.',
    },
  },
  {
    subject: 'Polity',
    topic: 'Constitutional Bodies',
    questionType: 'pair_matching',
    difficultyBand: 'medium',
    question: {
      en: 'Match the Constitutional Bodies with their Articles:\n1. Election Commission of India — i. Article 324\n2. Comptroller and Auditor General — ii. Article 148\n3. Finance Commission — iii. Article 280\n4. State Public Service Commission (MPSC) — iv. Article 315',
      mr: 'घटनात्मक संस्था व त्यांची कलमे यांच्या जोड्या जुळवा:\n१. भारतीय निवडणूक आयोग — i. कलम ३२४\n२. नियंत्रक व महालेखापरीक्षक (CAG) — ii. कलम १४८\n३. वित्त आयोग — iii. कलम २८०\n४. राज्य लोकसेवा आयोग (MPSC) — iv. कलम ३१५',
    },
    options: {
      en: ['1-i, 2-ii, 3-iii, 4-iv', '1-ii, 2-i, 3-iii, 4-iv', '1-i, 2-iii, 3-ii, 4-iv', '1-iv, 2-ii, 3-i, 4-iii'],
      mr: ['१-i, २-ii, ३-iii, ४-iv', '१-ii, २-i, ३-iii, ४-iv', '१-i, २-iii, ३-ii, ४-iv', '१-iv, २-ii, ३-i, ४-iii'],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Article 324 provides for ECI, Article 148 for CAG, Article 280 for the Finance Commission, and Article 315 for Union & State Public Service Commissions (UPSC/MPSC).',
      mr: 'कलम ३२४ - निवडणूक आयोग, कलम १४८ - कॅग (CAG), कलम २८० - वित्त आयोग आणि कलम ३१५ - केंद्रीय व राज्य लोकसेवा आयोग (UPSC/MPSC).',
    },
  },
  {
    subject: 'Polity',
    topic: 'Directive Principles (DPSP)',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'Which Article under the Directive Principles of State Policy directs the State to organize Village Panchayats?',
      mr: 'राज्य धोरणाच्या मार्गदर्शक तत्त्वांमधील कोणते कलम राज्याला ग्रामपंचायती स्थापन करण्याचा निर्देश देते?',
    },
    options: {
      en: ['Article 39A', 'Article 40', 'Article 44', 'Article 48'],
      mr: ['कलम ३९अ', 'कलम ४०', 'कलम ४४', 'कलम ४८'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Article 40 (Gandhian principle) directs the State to take steps to organize village panchayats and endow them with powers and authority necessary to function as units of self-government.',
      mr: 'कलम ४० (गांधीवादी तत्त्व) नुसार राज्याने ग्रामपंचायतींचे संघटन करावे व त्यांना स्वराज्य संस्था म्हणून कार्य करण्याचे अधिकार द्यावेत असा निर्देश आहे.',
    },
  },

  // ================= ECONOMICS (10) =================
  {
    subject: 'Economics',
    topic: 'Poverty Estimation Committees',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'Which expert group shifted India\'s official poverty line from calorie-based consumption to a broader Tendulkar Methodology basket including health and education?',
      mr: 'कोणत्या तज्ज्ञ गटाने भारतातील दारिद्र्यरेषेची गणना कॅलरी-आधारित निकषांऐवजी आरोग्य व शिक्षण खर्चाचा समावेश असलेल्या तेंडुलकर पद्धतीकडे वळवली?',
    },
    options: {
      en: ['Lakdawala Committee', 'Suresh Tendulkar Committee', 'C. Rangarajan Committee', 'Y. K. Alagh Committee'],
      mr: ['लकडावाला समिती', 'सुरेश तेंडुलकर समिती', 'सी. रंगराजन समिती', 'वाय. के. अलघ समिती'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'The Suresh Tendulkar Committee (2009) moved away from pure calorie norms, adopted Mixed Recall Period (MRP), and included private expenditure on health and education in the poverty line basket.',
      mr: 'सुरेश तेंडुलकर समितीने (२००९) केवळ कॅलरी निकष सोडून मिक्स रिकॉल पिरियड (MRP) वापरला आणि आरोग्य व शिक्षणावरील खर्चाचा दारिद्र्यरेषेत समावेश केला.',
    },
  },
  {
    subject: 'Economics',
    topic: 'Monetary Policy & RBI',
    questionType: 'conceptual',
    difficultyBand: 'medium',
    question: {
      en: 'When the Reserve Bank of India increases the Repo Rate to control inflation, what is its immediate expected effect on the economy?',
      mr: 'महागाई नियंत्रित करण्यासाठी भारतीय रिझर्व्ह बँकेने (RBI) रेपो दर (Repo Rate) वाढवल्यास अर्थव्यवस्थेवर त्याचा तत्काळ अपेक्षित परिणाम काय होतो?',
    },
    options: {
      en: [
        'Commercial bank borrowing from RBI becomes costlier, tightening money supply',
        'Money supply expands rapidly in the market',
        'Commercial banks reduce lending interest rates for borrowers',
        'Statutory Liquidity Ratio (SLR) automatically drops to zero',
      ],
      mr: [
        'बँकांसाठी RBI कडून कर्ज घेणे महाग होते आणि पैशाचा पुरवठा कमी होतो',
        'बाजारात पैशाचा पुरवठा झपाट्याने वाढतो',
        'व्यापारी बँका कर्जाचे व्याजदर कमी करतात',
        'वैधानिक तरलता प्रमाण (SLR) आपोआप शून्य होते',
      ],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Repo rate is the rate at which RBI lends short-term funds to commercial banks. Raising it increases banks\' cost of funds, prompting higher lending rates and reducing excess liquidity/inflation (Dear Money Policy).',
      mr: 'रेपो दर म्हणजे ज्या दराने RBI व्यापारी बँकांना अल्पकालीन कर्ज देते. तो वाढवल्यास बँकांचे कर्ज महाग होते, बाजारातील तरलता कमी होते व महागाईवर नियंत्रण येते.',
    },
  },
  {
    subject: 'Economics',
    topic: 'Public Finance & GST',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'Goods and Services Tax (GST) in India was implemented from 1 July 2017 via which Constitutional Amendment Act?',
      mr: 'भारतात १ जुलै २०१७ पासून वस्तू व सेवा कर (GST) कोणत्या घटनादुरुस्ती कायद्यान्वये लागू करण्यात आला?',
    },
    options: {
      en: ['99th Constitutional Amendment', '100th Constitutional Amendment', '101st Constitutional Amendment', '102nd Constitutional Amendment'],
      mr: ['९९ वी घटनादुरुस्ती', '१०० वी घटनादुरुस्ती', '१०१ वी घटनादुरुस्ती', '१०२ वी घटनादुरुस्ती'],
    },
    correctOptionIndex: 2,
    explanation: {
      en: 'The 101st Constitutional Amendment Act, 2016 introduced GST and established the GST Council under Article 279A.',
      mr: '१०१ व्या घटनादुरुस्ती कायद्याद्वारे (२०१६) भारतात GST लागू झाला आणि कलम २७९अ अंतर्गत GST परिषदेची स्थापना झाली.',
    },
  },
  {
    subject: 'Economics',
    topic: 'Planning & Five Year Plans',
    questionType: 'multi_statement',
    difficultyBand: 'hard',
    question: {
      en: 'Consider the following statements about India\'s Five Year Plans:\nA. The First Five Year Plan (1951–56) was based on the Harrod-Domar model.\nB. The Second Five Year Plan (1956–61) prioritized heavy industry based on the P. C. Mahalanobis model.\nC. The Rolling Plan was introduced during 1978–80.\nWhich statements are correct?',
      mr: 'भारताच्या पंचवार्षिक योजनांबाबत खालील विधाने विचारात घ्या:\nअ. पहिली पंचवार्षिक योजना (१९५१–५६) हॅरोड-डोमर प्रतिमानावर आधारित होती.\nब. दुसऱ्या पंचवार्षिक योजनेत (१९५६–६१) पी. सी. महालनोबिस प्रतिमानानुसार अवजड उद्योगांना प्राधान्य दिले गेले.\nक. १९७८–८० दरम्यान सरकती योजना (Rolling Plan) राबविण्यात आली.\nकोणती विधाने बरोबर आहेत?',
    },
    options: {
      en: ['A and B only', 'B and C only', 'A and C only', 'All A, B and C'],
      mr: ['फक्त अ आणि ब', 'फक्त ब आणि क', 'फक्त अ आणि क', 'अ, ब आणि क सर्व'],
    },
    correctOptionIndex: 3,
    explanation: {
      en: 'All three statements are core MPSC Economy syllabus facts: 1st FYP used Harrod-Domar (agriculture focus), 2nd FYP used Mahalanobis (rapid industrialization), and the Janata Govt introduced the Rolling Plan (1978–80, Gunnar Myrdal concept).',
      mr: 'तिन्ही विधाने बरोबर आहेत: पहिली योजना हॅरोड-डोमर (कृषी), दुसरी महालनोबिस (अवजड उद्योग) आणि १९७८–८० दरम्यान सरकती योजना (गुन्नार मिर्डाल संकल्पना) लागू करण्यात आली.',
    },
  },
  {
    subject: 'Economics',
    topic: 'Fiscal Policy & Deficits',
    questionType: 'conceptual',
    difficultyBand: 'hard',
    question: {
      en: 'What does "Primary Deficit" equal in Indian Union Budget terminology?',
      mr: 'भारतीय केंद्रीय अर्थसंकल्पीय परिभाषेत "प्राथमिक तूट" (Primary Deficit) म्हणजे काय?',
    },
    options: {
      en: [
        'Fiscal Deficit minus Interest Payments',
        'Revenue Deficit minus Capital Expenditure',
        'Total Expenditure minus Total Receipts',
        'Fiscal Deficit plus Grants for Creation of Capital Assets',
      ],
      mr: [
        'राजकोषीय तूट वजा व्याज देणी (Fiscal Deficit - Interest Payments)',
        'महसुली तूट वजा भांडवली खर्च',
        'एकूण खर्च वजा एकूण प्राप्ती',
        'राजकोषीय तूट अधिक भांडवली अनुदान',
      ],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Primary Deficit = Fiscal Deficit - Interest Payments. It indicates how much of the government\'s borrowing goes toward meeting current expenses other than paying interest on past debt.',
      mr: 'प्राथमिक तूट = राजकोषीय तूट - व्याज देणी. मागील कर्जावरील व्याज वगळता सरकारच्या चालू खर्चासाठी किती नवीन कर्ज घ्यावे लागत आहे हे यातून समजते.',
    },
  },
  {
    subject: 'Economics',
    topic: 'Agriculture & Banking',
    questionType: 'direct',
    difficultyBand: 'medium',
    question: {
      en: 'NABARD (National Bank for Agriculture and Rural Development) was established on 12 July 1982 on the recommendation of which committee?',
      mr: 'नाबार्ड (NABARD) ची स्थापना १२ जुलै १९८२ रोजी कोणत्या समितीच्या शिफारशीवरून झाली?',
    },
    options: {
      en: ['Narasimham Committee', 'B. Sivaraman Committee (CRAFICARD)', 'Gadgil Committee', 'Kelkar Committee'],
      mr: ['नरसिंहम समिती', 'बी. शिवरामन समिती (CRAFICARD)', 'गाडगीळ समिती', 'केळकर समिती'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'NABARD was set up on 12 July 1982 (HQ: Mumbai) based on the recommendations of the B. Sivaraman Committee (CRAFICARD) via the NABARD Act, 1981.',
      mr: 'बी. शिवरामन समितीच्या (CRAFICARD) शिफारशीवरून १२ जुलै १९८२ रोजी नाबार्डची (मुख्यालय: मुंबई) स्थापना झाली.',
    },
  },

  // ================= GENERAL SCIENCE (10) =================
  {
    subject: 'General Science',
    topic: 'Human Physiology & Vitamins',
    questionType: 'pair_matching',
    difficultyBand: 'easy',
    question: {
      en: 'Match the following Vitamins with their deficiency diseases:\n1. Vitamin A — i. Night Blindness (Nyctalopia)\n2. Vitamin B1 — ii. Beriberi\n3. Vitamin C — iii. Scurvy\n4. Vitamin D — iv. Rickets',
      mr: 'जीवनसत्त्वे व त्यांच्या कमतरतेमुळे होणारे रोग यांच्या जोड्या जुळवा:\n१. जीवनसत्त्व अ (A) — i. रातआंधळेपणा\n२. जीवनसत्त्व ब१ (B1) — ii. बेरीबेरी\n३. जीवनसत्त्व क (C) — iii. स्कर्वी\n४. जीवनसत्त्व ड (D) — iv. मुडदूस (Rickets)',
    },
    options: {
      en: ['1-i, 2-ii, 3-iii, 4-iv', '1-ii, 2-i, 3-iii, 4-iv', '1-i, 2-iii, 3-ii, 4-iv', '1-iv, 2-ii, 3-iii, 4-i'],
      mr: ['१-i, २-ii, ३-iii, ४-iv', '१-ii, २-i, ३-iii, ४-iv', '१-i, २-iii, ३-ii, ४-iv', '१-iv, २-ii, ३-iii, ४-i'],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Vitamin A (Retinol) -> Night blindness; Vitamin B1 (Thiamine) -> Beriberi; Vitamin C (Ascorbic acid) -> Scurvy; Vitamin D (Calciferol) -> Rickets in children / Osteomalacia in adults.',
      mr: 'जीवनसत्त्व अ (रेटिनॉल) -> रातआंधळेपणा, ब१ (थायमिन) -> बेरीबेरी, क (ॲस्कॉर्बिक आम्ल) -> स्कर्वी, आणि ड (कॅल्सिफेरॉल) -> मुडदूस.',
    },
  },
  {
    subject: 'General Science',
    topic: 'Physics - Optics & Units',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'What is the SI unit of Power of a Lens?',
      mr: 'भिंगाच्या शक्तीचे (Power of Lens) SI एकक कोणते आहे?',
    },
    options: {
      en: ['Candela', 'Dioptre', 'Lux', 'Decibel'],
      mr: ['कॅन्डेला', 'डायऑप्टर', 'लक्स', 'डेसिबल'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Power of a lens P = 1 / f (where focal length f is in meters). Its SI unit is Dioptre (D). Convex lenses have positive power and concave lenses have negative power.',
      mr: 'भिंगाची शक्ती P = 1 / f (मीटरमध्ये नाभीय अंतर) असून तिचे SI एकक डायऑप्टर (Dioptre) आहे. बहिर्वक्र भिंगाची शक्ती धन (+) तर अंतर्वक्र भिंगाची ऋण (-) असते.',
    },
  },
  {
    subject: 'General Science',
    topic: 'Biology - Cell & Genetics',
    questionType: 'conceptual',
    difficultyBand: 'medium',
    question: {
      en: 'Which cell organelles contain their own circular DNA and ribosomes, enabling semi-autonomous replication in eukaryotic cells?',
      mr: 'दृश्यकेंद्रकी पेशींमधील कोणत्या अंगकांकडे स्वतःचा डीएनए (DNA) व रायबोसोम्स असतात?',
    },
    options: {
      en: [
        'Golgi apparatus and Lysosomes',
        'Mitochondria and Chloroplasts',
        'Endoplasmic Reticulum and Vacuoles',
        'Centrosome and Peroxisomes',
      ],
      mr: [
        'गॉल्गी काय आणि लयकारिका',
        'तंतुकणिका (Mitochondria) आणि हरितलवक (Chloroplasts)',
        'आंतरद्रव्यजालिका आणि रिक्तिका',
        'ताराकेंद्र आणि पेरॉक्सिसोम',
      ],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Both Mitochondria and Chloroplasts (plastids) possess their own circular DNA and 70S ribosomes (endosymbiotic origin), allowing them to synthesize some of their own proteins.',
      mr: 'तंतुकणिका (Mitochondria) आणि हरितलवक (Chloroplasts) या दोन्ही अंगकांकडे स्वतःचा वर्तुळाकार DNA आणि 70S रायबोसोम्स असतात, म्हणून त्यांना अर्ध-स्वायत्त अंगके म्हणतात.',
    },
  },
  {
    subject: 'General Science',
    topic: 'Chemistry - Acids & Salts',
    questionType: 'direct',
    difficultyBand: 'medium',
    question: {
      en: 'What is the chemical name and formula of Baking Soda?',
      mr: 'खाण्याचा सोडा (Baking Soda) याचे रासायनिक नाव आणि सूत्र काय आहे?',
    },
    options: {
      en: [
        'Sodium Carbonate (Na2CO3)',
        'Sodium Bicarbonate / Hydrogen Carbonate (NaHCO3)',
        'Calcium Oxychloride (CaOCl2)',
        'Sodium Hydroxide (NaOH)',
      ],
      mr: [
        'सोडियम कार्बोनेट (Na2CO3)',
        'सोडियम बायकार्बोनेट / हायड्रोजन कार्बोनेट (NaHCO3)',
        'कॅल्शियम ऑक्सिक्लोराईड (CaOCl2)',
        'सोडियम हायड्रॉक्साईड (NaOH)',
      ],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Baking soda is Sodium Hydrogen Carbonate (NaHCO3). Washing soda is Na2CO3.10H2O, and bleaching powder is CaOCl2.',
      mr: 'खाण्याचा सोडा म्हणजे सोडियम बायकार्बोनेट (NaHCO3). धुण्याचा सोडा Na2CO3.10H2O असून विरंजक चूर्ण CaOCl2 आहे.',
    },
  },
  {
    subject: 'General Science',
    topic: 'Physics - Electricity & Magnetism',
    questionType: 'multi_statement',
    difficultyBand: 'hard',
    question: {
      en: 'Consider the following statements about an electric fuse wire:\nA. A fuse wire must have high resistance and low melting point.\nB. It is always connected in parallel with the live appliance circuit.\nWhich statement(s) is/are correct?',
      mr: 'विद्युत वितळतारेबाबत (Fuse wire) खालील विधाने विचारात घ्या:\nअ. वितळतारेचा रोध जास्त आणि द्रवणांक (Melting point) कमी असावा.\nब. ती नेहमी विद्युत उपकरणांशी समांतर जोडणीत (Parallel) जोडली जाते.\nकोणते विधान बरोबर आहे?',
    },
    options: {
      en: ['Only A', 'Only B', 'Both A and B', 'Neither A nor B'],
      mr: ['फक्त अ', 'फक्त ब', 'अ आणि ब दोन्ही', 'एकही नाही'],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Statement A is correct (typically tin-lead alloy with high resistance and low melting point so it melts under overload). Statement B is incorrect: a fuse is ALWAYS connected in SERIES on the live wire.',
      mr: 'विधान अ बरोबर आहे (वितळतार उच्च रोध व कमी द्रवणांकाची असते). विधान ब चूक आहे कारण फ्यूज नेहमी जिवंत तारेला एकसर जोडणीत (Series) जोडला जातो.',
    },
  },
  {
    subject: 'General Science',
    topic: 'Biology - Diseases & Pathogens',
    questionType: 'conceptual',
    difficultyBand: 'medium',
    question: {
      en: 'Which of the following diseases is caused by a Protozoan parasite rather than a Virus or Bacterium?',
      mr: 'खालीलपैकी कोणता आजार विषाणू किंवा जिवाणूऐवजी आदिजीवामुळे (Protozoa) होतो?',
    },
    options: {
      en: ['Typhoid', 'Malaria', 'Tuberculosis', 'Dengue'],
      mr: ['टायफॉइड (विषमज्वर)', 'हिवताप (Malaria)', 'क्षयरोग (TB)', 'डेंग्यू'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Malaria is caused by Plasmodium species (a protozoan) transmitted by female Anopheles mosquitoes. Typhoid & TB are bacterial, while Dengue is viral.',
      mr: 'हिवताप (मलेरिया) हा प्लाझमोडियम या आदिजीवामुळे (Protozoa) होतो व मादी ॲनोफिलीस डासामार्फत पसरतो. टायफॉइड व क्षयरोग जिवाणूजन्य तर डेंग्यू विषाणूजन्य आहे.',
    },
  },

  // ================= CURRENT AFFAIRS (8) =================
  {
    subject: 'Current Affairs',
    topic: 'Maharashtra Governance & Awards',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'Which prestigious civilian honor is the highest award conferred by the Government of Maharashtra?',
      mr: 'महाराष्ट्र शासनामार्फत दिला जाणारा सर्वोच्च नागरी पुरस्कार कोणता आहे?',
    },
    options: {
      en: ['Sahitya Akademi Award', 'Maharashtra Bhushan Puraskar', 'Shiv Chhatrapati Award', 'Punyatma Award'],
      mr: ['साहित्य अकादमी पुरस्कार', 'महाराष्ट्र भूषण पुरस्कार', 'शिवछत्रपती पुरस्कार', 'पुण्यश्लोक पुरस्कार'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'The Maharashtra Bhushan Award (instituted in 1996) is the highest civilian honor presented by the Government of Maharashtra for excellence in literature, art, science, social work, and public life.',
      mr: 'महाराष्ट्र भूषण पुरस्कार (स्थापना १९९६) हा महाराष्ट्र शासनाचा सर्वोच्च नागरी सन्मान असून विविध क्षेत्रांतील उल्लेखनीय कार्यासाठी दिला जातो.',
    },
  },
  {
    subject: 'Current Affairs',
    topic: 'Constitutional & Legal Milestones',
    questionType: 'conceptual',
    difficultyBand: 'medium',
    question: {
      en: 'The 106th Constitutional Amendment Act (Nari Shakti Vandan Adhiniyam) provides 33% reservation for women in:',
      mr: '१०६ वा घटनादुरुस्ती कायदा (नारी शक्ती वंदन अधिनियम) महिलांसाठी ३३% आरक्षण कोठे प्रदान करतो?',
    },
    options: {
      en: [
        'Rajya Sabha and State Legislative Councils',
        'Lok Sabha, State Legislative Assemblies, and Delhi Assembly',
        'Union Cabinet and State Cabinets',
        'Supreme Court and High Court benches',
      ],
      mr: [
        'राज्यसभा आणि राज्य विधानपरिषद',
        'लोकसभा, राज्य विधानसभा आणि दिल्ली विधानसभा',
        'केंद्रीय व राज्य मंत्रिमंडळ',
        'सर्वोच्च व उच्च न्यायालय',
      ],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'The 106th Amendment Act (2023) reserves one-third of seats for women in the Lok Sabha, State Legislative Assemblies, and the Legislative Assembly of NCT of Delhi for 15 years (effective after delimitation following Census).',
      mr: '१०६ व्या घटनादुरुस्ती कायद्यानुसार (२०२३) लोकसभा, सर्व राज्यांच्या विधानसभा व दिल्ली विधानसभेत महिलांसाठी ३३% जागा राखीव ठेवण्यात आल्या आहेत.',
    },
  },
  {
    subject: 'Current Affairs',
    topic: 'Space & Science Milestones',
    questionType: 'multi_statement',
    difficultyBand: 'medium',
    question: {
      en: 'Consider the following statements regarding ISRO\'s Chandrayaan-3 mission:\nA. India became the first country to soft-land near the lunar South Pole.\nB. The lander was named "Vikram" and the rover was named "Pragyan".\nC. 23 August was declared as National Space Day in India.\nWhich statements are correct?',
      mr: 'इस्रोच्या चांद्रयान-३ मोहिमेबाबत खालील विधाने विचारात घ्या:\nअ. चंद्राच्या दक्षिण ध्रुवाजवळ यशस्वी सॉफ्ट लँडिंग करणारा भारत पहिला देश ठरला.\nब. लँडरचे नाव "विक्रम" आणि रोव्हरचे नाव "प्रज्ञान" होते.\nक. भारतात २३ ऑगस्ट हा "राष्ट्रीय अंतराळ दिन" म्हणून घोषित करण्यात आला.\nवरीलपैकी कोणती विधाने बरोबर आहेत?',
    },
    options: {
      en: ['A and B only', 'B and C only', 'A and C only', 'All A, B and C'],
      mr: ['फक्त अ आणि ब', 'फक्त ब आणि क', 'फक्त अ आणि क', 'अ, ब आणि क सर्व'],
    },
    correctOptionIndex: 3,
    explanation: {
      en: 'All three statements are accurate. On 23 August 2023, Chandrayaan-3\'s Vikram lander touched down at Shiv Shakti Point near the lunar south pole, making India the 4th country to soft-land on the Moon and 1st near the south pole.',
      mr: 'तिन्ही विधाने अचूक आहेत. २३ ऑगस्ट २०२३ रोजी विक्रम लँडरने चंद्राच्या दक्षिण ध्रुवाजवळ शिवशक्ती पॉईंटवर यशस्वी लँडिंग केले.',
    },
  },
  {
    subject: 'Current Affairs',
    topic: 'Maharashtra Infrastructure',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'The Hindu Hrudaysamrat Balasaheb Thackeray Maharashtra Samruddhi Mahamarg directly connects which two cities?',
      mr: 'हिंदुहृदयसम्राट बाळासाहेब ठाकरे महाराष्ट्र समृद्धी महामार्ग कोणत्या दोन प्रमुख शहरांना जोडतो?',
    },
    options: {
      en: ['Pune and Solapur', 'Mumbai and Nagpur', 'Nashik and Kolhapur', 'Thane and Ratnagiri'],
      mr: ['पुणे आणि सोलापूर', 'मुंबई आणि नागपूर', 'नाशिक आणि कोल्हापूर', 'ठाणे आणि रत्नागिरी'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'The 701-km Samruddhi Mahamarg is a 6-lane access-controlled expressway connecting Nagpur and Mumbai (Bhiwandi/Thane), passing through 10 districts directly.',
      mr: '७०१ किमी लांबीचा समृद्धी महामार्ग नागपूर आणि मुंबई यांना जोडतो व महाराष्ट्रातील १० जिल्ह्यांतून थेट जातो.',
    },
  },
  {
    subject: 'Current Affairs',
    topic: 'Environment & Ramsar Wetlands',
    questionType: 'conceptual',
    difficultyBand: 'hard',
    question: {
      en: 'Which of the following wetlands from Maharashtra are designated as Ramsar Sites of International Importance?',
      mr: 'महाराष्ट्रातील खालीलपैकी कोणती पाणथळ स्थळे (Wetlands) आंतरराष्ट्रीय महत्त्वाची "रामसर स्थळे" म्हणून घोषित आहेत?',
    },
    options: {
      en: [
        'Nandur Madhmeshwar, Lonar Lake, and Thane Creek Flamingo Sanctuary',
        'Ujani Reservoir, Koyna Dam, and Jayakwadi only',
        'Powai Lake and Rankala Lake only',
        'Only Lonar Lake',
      ],
      mr: [
        'नांदूर मधमेश्वर, लोणार सरोवर आणि ठाणे खाडी फ्लेमिंगो अभयारण्य',
        'फक्त उजनी, कोयना व जायकवाडी धरण',
        'फक्त पवई तलाव व रंकाळा तलाव',
        'फक्त लोणार सरोवर',
      ],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Maharashtra has three Ramsar Sites: Nandur Madhmeshwar Bird Sanctuary (Nashik - first in state), Lonar Crater Lake (Buldhana), and Thane Creek Flamingo Sanctuary (Mumbai/Thane).',
      mr: 'महाराष्ट्रात तीन रामसर स्थळे आहेत: नांदूर मधमेश्वर (नाशिक - पहिले), लोणार सरोवर (बुलढाणा) आणि ठाणे खाडी फ्लेमिंगो अभयारण्य.',
    },
  },

  // ================= MATH & REASONING (10) =================
  {
    subject: 'Math & Reasoning',
    topic: 'Percentage & Price Change',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'If the price of sugar increases by 25%, by what percentage must a household reduce its consumption so that total expenditure remains unchanged?',
      mr: 'साखरेची किंमत २५% ने वाढल्यास, एकूण खर्च पूर्वीइतकाच राहण्यासाठी कुटुंबाने साखरेचा वापर किती टक्क्यांनी कमी करावा?',
    },
    options: {
      en: ['25%', '20%', '16.67%', '15%'],
      mr: ['२५%', '२०%', '१६.६७%', '१५%'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Required % reduction = [r / (100 + r)] × 100 = [25 / 125] × 100 = 20%.',
      mr: 'वापरातील घट (%) = [25 / (100 + 25)] × 100 = (25 / 125) × 100 = २०%.',
    },
  },
  {
    subject: 'Math & Reasoning',
    topic: 'Time & Work',
    questionType: 'conceptual',
    difficultyBand: 'medium',
    question: {
      en: 'A can complete a work in 12 days and B can complete the same work in 18 days. If they work together, in how many days will the work be finished?',
      mr: 'A एक काम १२ दिवसांत पूर्ण करतो आणि B तेच काम १८ दिवसांत पूर्ण करतो. दोघांनी मिळून काम केल्यास ते काम किती दिवसांत पूर्ण होईल?',
    },
    options: {
      en: ['7.2 days', '8 days', '6.5 days', '7.5 days'],
      mr: ['७.२ दिवस', '८ दिवस', '६.५ दिवस', '७.५ दिवस'],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Combined 1-day work = 1/12 + 1/18 = (3 + 2)/36 = 5/36. Hence total time = 36/5 = 7.2 days.',
      mr: 'दोघांचे १ दिवसाचे काम = 1/12 + 1/18 = 5/36. म्हणून एकूण दिवस = 36/5 = ७.२ दिवस.',
    },
  },
  {
    subject: 'Math & Reasoning',
    topic: 'Number Series',
    questionType: 'direct',
    difficultyBand: 'easy',
    question: {
      en: 'Find the missing number in the series: 3, 8, 15, 24, 35, ?',
      mr: 'दिलेल्या मालिकेतील प्रश्नचिन्हाच्या जागी योग्य संख्या शोधा: ३, ८, १५, २४, ३५, ?',
    },
    options: {
      en: ['46', '48', '49', '50'],
      mr: ['४६', '४८', '४९', '५०'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Differences are consecutive odd numbers: +5, +7, +9, +11, so next is +13 -> 35 + 13 = 48. (Also n² - 1 for n = 2, 3, 4, 5, 6, 7 -> 7² - 1 = 48).',
      mr: 'सलग संख्यांमधील फरक ५, ७, ९, ११ असा आहे. पुढील फरक +१३ असल्यामुळे ३५ + १३ = ४८. (किंवा n² - 1 प्रमाणे 7² - 1 = ४८).',
    },
  },
  {
    subject: 'Math & Reasoning',
    topic: 'Time, Speed & Distance',
    questionType: 'conceptual',
    difficultyBand: 'medium',
    question: {
      en: 'A train 180 meters long is running at a speed of 54 km/hr. How much time will it take to cross an electric pole?',
      mr: '१८० मीटर लांबीची एक आगगाडी ताशी ५४ किमी वेगाने धावत आहे. ती एका विजेच्या खांबाला किती सेकंदात ओलांडेल?',
    },
    options: {
      en: ['10 seconds', '12 seconds', '15 seconds', '18 seconds'],
      mr: ['१० सेकंद', '१२ सेकंद', '१५ सेकंद', '१८ सेकंद'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Convert speed to m/s: 54 × (5/18) = 15 m/s. Time to cross pole = Length / Speed = 180 / 15 = 12 seconds.',
      mr: 'वेग मी/से मध्ये = ५४ × (५/१८) = १५ मी/से. वेळ = अंतर / वेग = १८० / १५ = १२ सेकंद.',
    },
  },
  {
    subject: 'Math & Reasoning',
    topic: 'Blood Relations & Logic',
    questionType: 'conceptual',
    difficultyBand: 'medium',
    question: {
      en: 'Pointing to a photograph, Rohan said, "She is the daughter of my grandfather\'s only son." How is the girl in the photograph related to Rohan?',
      mr: 'एका छायाचित्राकडे बोट दाखवून रोहन म्हणाला, "ती माझ्या आजोबांच्या एकुलत्या एका मुलाची मुलगी आहे." तर छायाचित्रातील मुलगी रोहनची कोण लागते?',
    },
    options: {
      en: ['Cousin', 'Sister', 'Aunt', 'Mother'],
      mr: ['चुलत बहीण', 'बहीण', 'आत्या', 'आई'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Grandfather\'s only son = Rohan\'s father. Daughter of Rohan\'s father = Rohan\'s sister.',
      mr: 'आजोबांचा एकुलता एक मुलगा = रोहनचे वडील. रोहनच्या वडिलांची मुलगी = रोहनची बहीण.',
    },
  },
  {
    subject: 'Math & Reasoning',
    topic: 'Ratio & Partnership',
    questionType: 'conceptual',
    difficultyBand: 'hard',
    question: {
      en: 'A and B invest in a business in the ratio 3 : 2. If 5% of total profit goes to charity and A\'s share is Rs. 855, what is the total profit?',
      mr: 'A आणि B ने एका व्यवसायात ३ : २ प्रमाणात गुंतवणूक केली. एकूण नफ्यातील ५% रक्कम धर्मादाय कार्यास दिल्यानंतर A चा वाटा ₹ ८५५ आला, तर एकूण नफा किती?',
    },
    options: {
      en: ['Rs. 1,425', 'Rs. 1,500', 'Rs. 1,575', 'Rs. 1,600'],
      mr: ['₹ १,४२५', '₹ १,५००', '₹ १,५७५', '₹ १,६००'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'After 5% charity, 95% of profit is shared in 3:2. A gets (3/5) of 95% = 57% of total profit. So 57% of P = 855 -> P = (855 × 100) / 57 = Rs. 1,500.',
      mr: '५% धर्मादाय नंतर ९५% नफा ३:२ प्रमाणात वाटला गेला. A चा वाटा = ९५% च्या (३/५) = एकूण नफ्याच्या ५७%. ५७% = ८५५ म्हणून एकूण नफा = (८५५ × १००) / ५७ = ₹ १,५००.',
    },
  },
  // Additional anti-cheat pool questions across all 7 Prelims subjects
  {
    subject: 'History',
    topic: 'INC Sessions in Maharashtra',
    questionType: 'direct_factual',
    difficultyBand: 'easy',
    question: {
      en: 'Which historic session of the Indian National Congress in 1936 was the first to be held in a rural village (Faizpur, Jalgaon district)?',
      mr: '१९३६ मध्ये ग्रामीण भागात (फैजपूर, जि. जळगाव) भरलेले भारतीय राष्ट्रीय काँग्रेसचे पहिले अधिवेशन कोणाच्या अध्यक्षतेखाली पार पडले?',
    },
    options: {
      en: ['Subhas Chandra Bose', 'Pandit Jawaharlal Nehru', 'Mahatma Gandhi', 'Sardar Vallabhbhai Patel'],
      mr: ['सुभाषचंद्र बोस', 'पंडित जवाहरलाल नेहरू', 'महात्मा गांधी', 'सरदार वल्लभभाई पटेल'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'The 50th session of the Indian National Congress held at Faizpur (Jalgaon, Maharashtra) in December 1936 was the first rural INC session, presided over by Pandit Jawaharlal Nehru.',
      mr: 'डिसेंबर १९३६ मध्ये जळगाव जिल्ह्यातील फैजपूर येथे काँग्रेसचे पहिले ग्रामीण अधिवेशन पंडित जवाहरलाल नेहरू यांच्या अध्यक्षतेखाली झाले.',
    },
  },
  {
    subject: 'Geography',
    topic: 'Maharashtra Districts & Minerals',
    questionType: 'direct_factual',
    difficultyBand: 'easy',
    question: {
      en: 'Which district of Vidarbha is the largest producer of Manganese ore in Maharashtra?',
      mr: 'महाराष्ट्रातील विदर्भ विभागातील कोणता जिल्हा मॅंगनीज (Manganese) खनिजाच्या उत्पादनात आघाडीवर आहे?',
    },
    options: {
      en: ['Nagpur and Bhandara', 'Kolhapur and Ratnagiri', 'Solapur and Sangli', 'Jalgaon and Dhule'],
      mr: ['नागपूर आणि भंडारा', 'कोल्हापूर आणि रत्नागिरी', 'सोलापूर आणि सांगली', 'जळगाव आणि धुळे'],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'Nagpur (Saoner, Ramtek) and Bhandara (Tumsar) hold Maharashtra\'s richest high-grade manganese ore deposits.',
      mr: 'नागपूर (सावनेर, रामटेक) आणि भंडारा (तुमसर) जिल्ह्यांत महाराष्ट्रातील सर्वाधिक मॅंगनीज साठे आहेत.',
    },
  },
  {
    subject: 'Geography',
    topic: 'National Parks in Maharashtra',
    questionType: 'direct_factual',
    difficultyBand: 'medium',
    question: {
      en: 'Which is the smallest National Park in Maharashtra by area, located within Mumbai Suburban district?',
      mr: 'क्षेत्रफळाच्या दृष्टीने महाराष्ट्रातील सर्वात लहान राष्ट्रीय उद्यान कोणते, जे मुंबई उपनगर जिल्ह्यात आहे?',
    },
    options: {
      en: ['Tadoba National Park', 'Sanjay Gandhi National Park (Borivali)', 'Gugamal National Park', 'Navegaon National Park'],
      mr: ['ताडोबा राष्ट्रीय उद्यान', 'संजय गांधी राष्ट्रीय उद्यान (बोरिवली)', 'गुगामल राष्ट्रीय उद्यान', 'नवेगाव राष्ट्रीय उद्यान'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Sanjay Gandhi National Park (Borivali, ~87 sq km) is the smallest of Maharashtra\'s 6 National Parks, while Gugamal (Melghat) is the largest.',
      mr: 'संजय गांधी राष्ट्रीय उद्यान (बोरिवली) हे महाराष्ट्रातील सर्वात लहान राष्ट्रीय उद्यान असून गुगामल (मेळघाट) हे सर्वात मोठे आहे.',
    },
  },
  {
    subject: 'Polity',
    topic: 'Constitutional Schedules',
    questionType: 'direct_factual',
    difficultyBand: 'easy',
    question: {
      en: 'Which Schedule of the Indian Constitution deals with the allocation of seats in the Rajya Sabha to the States and Union Territories?',
      mr: 'भारतीय राज्यघटनेतील कोणते परिशिष्ट राज्यसभेतील राज्ये आणि केंद्रशासित प्रदेशांच्या जागांच्या वाटपाशी संबंधित आहे?',
    },
    options: {
      en: ['Third Schedule', 'Fourth Schedule', 'Seventh Schedule', 'Eighth Schedule'],
      mr: ['तिसरे परिशिष्ट', 'चौथे परिशिष्ट', 'सातवे परिशिष्ट', 'आठवे परिशिष्ट'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'The Fourth Schedule allocates Rajya Sabha seats (Maharashtra has 19 Rajya Sabha seats). Third = Oaths, Seventh = Union/State/Concurrent Lists, Eighth = 22 Languages.',
      mr: 'चौथ्या परिशिष्टात राज्यसभेतील जागांचे वाटप आहे (महाराष्ट्रातून १९ सदस्य). तिसरे = शपथ, सातवे = सूची, आठवे = २२ भाषा.',
    },
  },
  {
    subject: 'Economics',
    topic: 'Banking & Financial Inclusion',
    questionType: 'direct_factual',
    difficultyBand: 'easy',
    question: {
      en: 'In which year were 14 major commercial banks in India first nationalized?',
      mr: 'भारतातील १४ प्रमुख व्यापारी बँकांचे पहिले राष्ट्रीयीकरण कोणत्या वर्षी करण्यात आले?',
    },
    options: {
      en: ['1955', '1969', '1980', '1991'],
      mr: ['१९५५', '१९६९', '१९८०', '१९९१'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'On 19 July 1969, 14 commercial banks with deposits over Rs. 50 crore were nationalized; 6 more banks were nationalized in April 1980.',
      mr: '१९ जुलै १९६९ रोजी ₹ ५० कोटींपेक्षा अधिक ठेवी असलेल्या १४ बँकांचे राष्ट्रीयीकरण झाले (त्यानंतर १९८० मध्ये आणखी ६ बँकांचे).',
    },
  },
  {
    subject: 'Economics',
    topic: 'Agricultural Pricing & MSP',
    questionType: 'direct_factual',
    difficultyBand: 'medium',
    question: {
      en: 'Which body recommends Minimum Support Prices (MSP) for major agricultural crops to the Government of India?',
      mr: 'भारत सरकारला प्रमुख कृषी पिकांसाठी किमान आधारभूत किंमत (MSP) निश्चित करण्याची शिफारस कोणती संस्था करते?',
    },
    options: {
      en: [
        'NABARD',
        'Commission for Agricultural Costs and Prices (CACP)',
        'Food Corporation of India (FCI)',
        'NITI Aayog',
      ],
      mr: [
        'नाबार्ड (NABARD)',
        'कृषी मूल्य व खर्च आयोग (CACP)',
        'भारतीय अन्न महामंडळ (FCI)',
        'नीती आयोग',
      ],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'CACP (originally APC, 1965; renamed CACP in 1985) recommends MSPs for 22 mandated crops + FRP for sugarcane, which the Cabinet Committee on Economic Affairs (CCEA) approves.',
      mr: 'कृषी मूल्य व खर्च आयोग (CACP) पिकांच्या उत्पादन खर्चाचा अभ्यास करून MSP ची शिफारस करते, तर अंतिम निर्णय CCEA घेते.',
    },
  },
  {
    subject: 'General Science',
    topic: 'Sound & Waves',
    questionType: 'direct_factual',
    difficultyBand: 'easy',
    question: {
      en: 'What is the audible frequency range for a normal human ear?',
      mr: 'सामान्य मानवी कानासाठी श्राव्य ध्वनीची वारंवारता मर्यादा (Audible Frequency Range) किती असते?',
    },
    options: {
      en: ['2 Hz to 2,000 Hz', '20 Hz to 20,000 Hz', '200 Hz to 2,00,000 Hz', '1 Hz to 100 Hz'],
      mr: ['२ Hz ते २,००० Hz', '२० Hz ते २०,००० Hz', '२०० Hz ते २,००,००० Hz', '१ Hz ते १०० Hz'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Human audible sound ranges from 20 Hz to 20 kHz (20,000 Hz). Frequencies below 20 Hz are infrasonic and above 20,000 Hz are ultrasonic.',
      mr: 'मानवी कान २० Hz ते २०,००० Hz दरम्यानचा ध्वनी ऐकू शकतो. २० Hz पेक्षा कमी अवश्राव्य तर २०,००० Hz पेक्षा जास्त श्राव्यातीत ध्वनी असतो.',
    },
  },
  {
    subject: 'General Science',
    topic: 'Human Blood Groups',
    questionType: 'direct_factual',
    difficultyBand: 'medium',
    question: {
      en: 'Which human blood group is known as the "Universal Donor" for red blood cells due to the absence of A and B antigens?',
      mr: 'कोणत्या रक्तगटाच्या लाल पेशींवर A आणि B प्रतिजन (Antigens) नसल्यामुळे त्याला "सर्वयोग्य दाता" (Universal Donor) म्हणतात?',
    },
    options: {
      en: ['Group AB+', 'Group O-', 'Group A+', 'Group B-'],
      mr: ['AB+ रक्तगट', 'O- (O निगेटिव्ह) रक्तगट', 'A+ रक्तगट', 'B- रक्तगट'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Group O-negative (O-) RBCs lack A, B, and Rh antigens, making it the universal RBC donor, while AB+ is the universal recipient.',
      mr: 'O- रक्तगटात A, B आणि Rh प्रतिजन नसतात म्हणून तो सर्वयोग्य दाता ठरतो; तर AB+ हा सर्वयोग्य ग्राही असतो.',
    },
  },
  {
    subject: 'Current Affairs',
    topic: 'Classical Language Status — Marathi',
    questionType: 'direct_factual',
    difficultyBand: 'easy',
    question: {
      en: 'In October 2024, the Union Cabinet approved "Classical Language" (Abhijat Bhasha) status for Marathi along with which other languages?',
      mr: 'ऑक्टोबर २०२४ मध्ये केंद्रीय मंत्रिमंडळाने मराठी भाषेला "अभिजात भाषा" दर्जा देताना इतर कोणत्या भाषांनाही हा दर्जा मंजूर केला?',
    },
    options: {
      en: [
        'Pali, Prakrit, Assamese, and Bengali',
        'Gujarati, Konkani, and Dogri',
        'Maithili, Bhojpuri, and Manipuri',
        'Punjabi, Sindhi, and Kashmiri',
      ],
      mr: [
        'पाली, प्राकृत, आसामी आणि बंगाली',
        'गुजराती, कोकणी आणि डोगरी',
        'मैथिली, भोजपुरी आणि मणिपुरी',
        'पंजाबी, सिंधी आणि काश्मिरी',
      ],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'On 3 October 2024, the Union Cabinet granted Classical Language status to 5 languages: Marathi, Pali, Prakrit, Assamese, and Bengali (bringing India\'s total Classical Languages to 11).',
      mr: '३ ऑक्टोबर २०२४ रोजी केंद्र सरकारने मराठीसह पाली, प्राकृत, आसामी आणि बंगाली या ५ भाषांना अभिजात भाषेचा दर्जा दिला.',
    },
  },
  {
    subject: 'Current Affairs',
    topic: 'Maharashtra Heritage & UNESCO',
    questionType: 'direct_factual',
    difficultyBand: 'medium',
    question: {
      en: 'Which serial nomination from Maharashtra ("Maratha Military Landscapes of India") includes forts such as Raigad, Shivneri, Pratapgad, and Sindhudurg for UNESCO World Heritage recognition?',
      mr: 'युनेस्को जागतिक वारसा यादीसाठी भारताकडून नामांकित "मराठा लष्करी भूदृश्ये" (Maratha Military Landscapes) मध्ये महाराष्ट्रातील कोणत्या किल्ल्यांचा समावेश आहे?',
    },
    options: {
      en: [
        'Raigad, Shivneri, Pratapgad, Lohagad, Torna, Salher, Rajgad, Suvarnadurg, Panhala, Vijaydurg, Sindhudurg (plus Gingee)',
        'Only Ajanta and Ellora Caves',
        'Only Daulatabad and Sinhagad forts',
        'Only Elephanta Caves and Bibi Ka Maqbara',
      ],
      mr: [
        'रायगड, शिवनेरी, प्रतापगड, लोहगड, तोरणा, साल्हेर, राजगड, सुवर्णदुर्ग, पन्हाळा, विजयदुर्ग, सिंधुदुर्ग (व जिंजी)',
        'फक्त अजिंठा व वेरूळ लेणी',
        'फक्त दौलताबाद व सिंहगड',
        'फक्त घारापुरी लेणी व बिबी का मकबरा',
      ],
    },
    correctOptionIndex: 0,
    explanation: {
      en: 'India\'s 2024-25 UNESCO nomination "Maratha Military Landscapes" comprises 12 forts — 11 in Maharashtra (Salher, Shivneri, Lohagad, Khanderi, Raigad, Rajgad, Pratapgad, Suvarnadurg, Panhala, Vijaydurg, Sindhudurg) and Gingee in Tamil Nadu.',
      mr: 'मराठा लष्करी भूदृश्ये या नामांकनात महाराष्ट्रातील ११ किल्ले व तामिळनाडूतील जिंजी किल्ला असे एकूण १२ किल्ले समाविष्ट आहेत.',
    },
  },
  {
    subject: 'Current Affairs',
    topic: 'Constitutional & Statutory Commissions',
    questionType: 'direct_factual',
    difficultyBand: 'medium',
    question: {
      en: 'Who was appointed Chairman of the 16th Finance Commission of India constituted under Article 280 of the Constitution?',
      mr: 'राज्यघटनेच्या कलम २८० अंतर्गत स्थापन झालेल्या १६ व्या वित्त आयोगाचे अध्यक्ष म्हणून कोणाची नियुक्ती करण्यात आली?',
    },
    options: {
      en: ['N. K. Singh', 'Dr. Arvind Panagariya', 'Y. V. Reddy', 'Urjit Patel'],
      mr: ['एन. के. सिंग', 'डॉ. अरविंद पनगडिया', 'वाय. व्ही. रेड्डी', 'उर्जित पटेल'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Former NITI Aayog Vice-Chairman Dr. Arvind Panagariya was appointed Chairman of the 16th Finance Commission (for the 2026–2031 award period).',
      mr: 'नीती आयोगाचे माजी उपाध्यक्ष डॉ. अरविंद पनगडिया यांची १६ व्या वित्त आयोगाच्या (२०२६–२०३१) अध्यक्षपदी नियुक्ती करण्यात आली.',
    },
  },
  {
    subject: 'Current Affairs',
    topic: 'Maharashtra Civic & Rail Connectivity',
    questionType: 'direct_factual',
    difficultyBand: 'easy',
    question: {
      en: 'What is the name of India\'s longest sea bridge connecting Sewri (Mumbai) to Chirle (Navi Mumbai), inaugurated in January 2024?',
      mr: 'जानेवारी २०२४ मध्ये उद्घाटन झालेला, शिवडी (मुंबई) ते चिरले (नवी मुंबई) यांना जोडणारा भारतातील सर्वात लांब सागरी पूल कोणता?',
    },
    options: {
      en: [
        'Bandra-Worli Sea Link',
        'Atal Bihari Vajpayee Sewri-Nhava Sheva Atal Setu (MTHL)',
        'Versova-Bandra Sea Link',
        'Dharmatar Creek Bridge',
      ],
      mr: [
        'वांद्रे-वरळी सागरी सेतू',
        'अटल बिहारी वाजपेयी शिवडी-न्हावा शेवा अटल सेतू (MTHL)',
        'वर्सोवा-वांद्रे सागरी सेतू',
        'धरमतर खाडी पूल',
      ],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'The 21.8-km Atal Setu (Mumbai Trans Harbour Link) is India\'s longest sea bridge (~16.5 km over sea), linking Sewri in South Mumbai to Chirle near JNPT in Navi Mumbai.',
      mr: '२१.८ किमी लांबीचा अटल सेतू (MTHL) हा भारतातील सर्वात लांब सागरी पूल असून मुंबई व नवी मुंबई यांना जोडतो.',
    },
  },
  {
    subject: 'Math & Reasoning',
    topic: 'Simple Interest',
    questionType: 'direct_factual',
    difficultyBand: 'easy',
    question: {
      en: 'At what rate of Simple Interest per annum will a sum of Rs. 2,000 amount to Rs. 2,600 in 3 years?',
      mr: '₹ २,००० मुद्दलाची सरळव्याजाने ३ वर्षांत ₹ २,६०० रास होत असेल, तर व्याजाचा वार्षिक दर किती टक्के असेल?',
    },
    options: {
      en: ['8%', '10%', '12%', '15%'],
      mr: ['८%', '१०%', '१२%', '१५%'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Simple Interest = 2600 - 2000 = Rs. 600. Rate R = (SI × 100) / (P × T) = (600 × 100) / (2000 × 3) = 10% p.a.',
      mr: 'सरळव्याज = २६०० - २००० = ₹ ६००. दर = (६०० × १००) / (२००० × ३) = १०%.',
    },
  },
  {
    subject: 'Math & Reasoning',
    topic: 'Average & Age Problems',
    questionType: 'direct_factual',
    difficultyBand: 'medium',
    question: {
      en: 'The average age of 4 brothers is 15 years. If their father\'s age is included, the average increases by 5 years. What is the father\'s age?',
      mr: '४ भावांचे सरासरी वय १५ वर्षे आहे. त्यांच्या वडिलांचे वय समाविष्ट केल्यास सरासरी ५ वर्षांनी वाढते, तर वडिलांचे वय किती?',
    },
    options: {
      en: ['35 years', '40 years', '45 years', '50 years'],
      mr: ['३५ वर्षे', '४० वर्षे', '४५ वर्षे', '५० वर्षे'],
    },
    correctOptionIndex: 1,
    explanation: {
      en: 'Sum of 4 brothers = 4 × 15 = 60. New average for 5 persons = 15 + 5 = 20 -> Sum = 5 × 20 = 100. Father\'s age = 100 - 60 = 40 years.',
      mr: '४ भावांच्या वयाची बेरीज = ६०. ५ जणांची नवीन सरासरी = २०, बेरीज = १००. वडिलांचे वय = १०० - ६० = ४० वर्षे.',
    },
  },
];

function normalizeArchetype(raw: SeedQuestion['questionType']): QuestionArchetype {
  switch (raw) {
    case 'direct':
      return 'direct_factual';
    case 'conceptual':
      return 'multi_statement_ab';
    case 'multi_statement':
      return 'multi_statement_abcd';
    case 'pair_matching':
      return 'match_the_pairs';
    default:
      return raw;
  }
}

const SUBJECT_FALLBACK_ALIASES: Record<string, string[]> = {
  History: ['History', 'History of India & Maharashtra', 'History (India & Maharashtra)'],
  Geography: ['Geography', 'Geography of Maharashtra & India', 'Geography (Maharashtra & India)'],
  Polity: ['Polity', 'Polity & Governance', 'Indian Polity & Constitution'],
  Economics: ['Economics', 'Economics & Indian Economy', 'Economics & Planning'],
  'Current Affairs': ['Current Affairs', 'Current Affairs & Governance'],
  'General Science': ['General Science', 'Science', 'General Science & Environment'],
  'Math & Reasoning': ['Math & Reasoning', 'Mathematics & Reasoning', 'Arithmetic & Reasoning'],
  'Marathi Grammar & Vocabulary': ['Marathi Grammar & Vocabulary'],
  'English Grammar & Comprehension': ['English Grammar & Comprehension'],
  Marathi: ['Marathi', 'Marathi Grammar & Vocabulary'],
  English: ['English', 'English Grammar & Comprehension'],
  'Marathi & English': ['Marathi Grammar & Vocabulary', 'English Grammar & Comprehension'],
  'General Studies (History, Geo & Polity)': ['History', 'Geography', 'Polity'],
  'RTI 2005 & Maharashtra RTS Act 2015': ['RTI 2005 & Maharashtra RTS Act 2015'],
  'ICT & Office Automation': ['ICT & Cyber Security'],
  'ICT & Cyber Crime': ['ICT & Cyber Security'],
  'ICT & Cyber Security': ['ICT & Cyber Security'],
  'Maths, Statistics & Reasoning': ['Maths, Statistics & Reasoning', 'Math & Reasoning'],
  'Statistics & Quantitative Methods': ['Maths, Statistics & Reasoning', 'Math & Reasoning'],
  'Quantitative Aptitude & Reasoning': ['Math & Reasoning'],
  'Aptitude, Reasoning & Current Affairs': ['Math & Reasoning', 'Current Affairs'],
  'Book-keeping & Accountancy': ['Book-keeping & Accountancy', 'Economics'],
  'GST, Taxation & Economic Reforms': ['Economics'],
  'Public Finance, GST & Fiscal Policy': ['Economics'],
  'Macroeconomics, Planning & RBI': ['Economics'],
  'Industrial Economy & Planning': ['Economics'],
  'General Science & Chemistry': ['General Science'],
  'Excise, RTI, RTS & Industrial Acts': ['RTI 2005 & Maharashtra RTS Act 2015', 'Current Affairs & Human Rights'],
  'Insurance Principles & IRDAI': ['Insurance Principles & IRDAI', 'Economics'],
  'General Studies, Polity & Economy': ['Polity', 'Economics', 'Geography'],
  'GS, RTI/RTS & ICT': ['RTI 2005 & Maharashtra RTS Act 2015', 'ICT & Cyber Security', 'Polity'],
  'RTI/RTS & ICT': ['RTI 2005 & Maharashtra RTS Act 2015', 'ICT & Cyber Security'],
  'RTI 2005, RTS 2015 & ICT': ['RTI 2005 & Maharashtra RTS Act 2015', 'ICT & Cyber Security'],
  'Polity, RTI/RTS & ICT': ['Polity', 'RTI 2005 & Maharashtra RTS Act 2015', 'ICT & Cyber Security'],
  'Polity, MH Governance & RTI/RTS': ['Polity', 'RTI 2005 & Maharashtra RTS Act 2015'],
  'Maharashtra Administration & Polity': ['Polity', 'Indian Polity & Parliamentary Procedures'],
  'Indian Polity & Parliamentary Procedures': ['Indian Polity & Parliamentary Procedures', 'Polity'],
  'Maharashtra Mantralaya & District Administration': ['Polity', 'Indian Polity & Parliamentary Procedures'],
  'Constitution, Policing & Human Rights': ['Polity', 'Current Affairs & Human Rights'],
  'Maharashtra History & Geography': ['History', 'Geography'],
  'Maharashtra History, Geography & Aptitude': ['History', 'Geography', 'Math & Reasoning'],
  'MH History, Economy & Current Affairs': ['History', 'Economics', 'Current Affairs'],
  'MH History, Geography & Aptitude': ['History', 'Geography', 'Math & Reasoning'],
  'Registration, Stamp Acts & Property Law Basics': ['Registration, Stamp Acts & Property Law Basics', 'Polity'],
  'Economy, ICT & Current Affairs': ['Economics', 'ICT & Cyber Security', 'Current Affairs'],
  'General Studies (History, Geo, Polity & Economy)': ['History', 'Geography', 'Polity', 'Economics'],
  'Maharashtra Land Revenue, RTI 2005 & RTS 2015': [
    'Maharashtra Land Revenue, RTI 2005 & RTS 2015',
    'RTI 2005 & Maharashtra RTS Act 2015',
    'Polity',
  ],
  'ICT & Current Affairs': ['ICT & Office Automation', 'ICT & Cyber Security', 'Current Affairs'],
  'Intelligence Test & Quantitative Aptitude': ['Math & Reasoning', 'Maths, Statistics & Reasoning'],
  'Automobile Engineering & Vehicle Systems': [
    'Automobile Engineering & Vehicle Systems',
    'Thermodynamics, IC Engines & Heat Transfer',
  ],
  'Motor Vehicles Act 1988 & CMVR 1989': ['Motor Vehicles Act 1988 & CMVR 1989', 'Polity'],
  'Thermodynamics, Fluid Mechanics & Strength of Materials': [
    'Thermodynamics, Fluid Mechanics & Strength of Materials',
    'Thermodynamics, IC Engines & Heat Transfer',
    'Strength of Materials & Structures',
    'Fluid Mechanics & Hydraulics',
  ],
  'Manufacturing, Metallurgy & Engineering Metrology': [
    'Manufacturing, Metallurgy & Engineering Metrology',
    'Manufacturing & Machine Design',
  ],
  'General Studies & Current Affairs': ['Current Affairs', 'Polity', 'History', 'Geography'],
  'Engineering & General Science Fundamentals': [
    'Engineering & General Science Fundamentals',
    'General Science',
    'Strength of Materials & Structures',
    'Thermodynamics, IC Engines & Heat Transfer',
  ],
  'Reasoning & Quantitative Aptitude': ['Math & Reasoning'],
};

export function buildFallbackQuestionsFromCounts(
  trackId: ExamTrackId,
  testNumber: number,
  counts: Record<string, number>,
  options?: {
    excludedStems?: Set<string>;
    seed?: number;
    topicKeywords?: string[];
    difficultyMode?: 'easy' | 'medium' | 'hard' | 'mixed';
    excludePredicate?: (q: {
      questionEn: string;
      questionMr: string;
      optionsEn: string[];
      optionsMr: string[];
    }) => boolean;
  }
): McqQuestion[] {
  const subjects = Object.keys(counts);
  const excludedStems = options?.excludedStems ?? new Set<string>();
  const topicKeywords = (options?.topicKeywords ?? [])
    .map((k) => k.trim().toLowerCase())
    .filter((k) => k.length >= 2);
  const difficultyMode = options?.difficultyMode;
  const seed = options?.seed ?? testNumber * 1337;
  const rng = createSeededRng(seed);

  const rawCombined: SeedQuestion[] = [
    ...ORIGINAL_SYLLABUS_SEED_BANK,
    ...SEED_BANK,
    ...EXTRA_SEED_BANK,
  ];
  const combinedBank: SeedQuestion[] = options?.excludePredicate
    ? rawCombined.filter(
        (q) =>
          !options.excludePredicate!({
            questionEn: q.question.en,
            questionMr: q.question.mr,
            optionsEn: q.options.en,
            optionsMr: q.options.mr,
          })
      )
    : rawCombined;

  const safeCombinedBank =
    combinedBank.length > 0
      ? combinedBank
      : [...ORIGINAL_SYLLABUS_SEED_BANK, ...SEED_BANK, ...EXTRA_SEED_BANK];

  // Bias selection order based on explicit difficultyMode or testNumber curve
  const targetBand: 'easy' | 'medium' | 'hard' =
    difficultyMode === 'easy' || difficultyMode === 'medium' || difficultyMode === 'hard'
      ? difficultyMode
      : testNumber <= 3
      ? 'easy'
      : testNumber <= 6
      ? 'medium'
      : 'hard';

  const matchesSelectedTopics = (q: SeedQuestion): boolean => {
    if (topicKeywords.length === 0) return false;
    const haystack = `${q.topic} ${q.subSubject ?? ''} ${q.question.en} ${q.question.mr}`.toLowerCase();
    return topicKeywords.some((kw) => haystack.includes(kw));
  };

  const assembled: McqQuestion[] = [];
  const usedInThisPaper = new Set<string>();
  let qNum = 1;

  for (const subject of subjects) {
    const needed = counts[subject] || 0;
    if (needed === 0) continue;

    const acceptedSubjects = new Set(SUBJECT_FALLBACK_ALIASES[subject] ?? [subject]);
    let pool = safeCombinedBank.filter(
      (q) =>
        acceptedSubjects.has(q.subject) ||
        q.aliases?.some((alias) => alias === subject || acceptedSubjects.has(alias))
    );

    if (pool.length === 0) {
      pool = safeCombinedBank;
    }

    // Strictly prioritize questions NOT already shown (to peer or this user on prior attempt)
    const unexcluded = pool.filter(
      (q) => !excludedStems.has(q.question.en.trim()) && !usedInThisPaper.has(q.question.en.trim())
    );
    const seenFallback = pool.filter(
      (q) => excludedStems.has(q.question.en.trim()) && !usedInThisPaper.has(q.question.en.trim())
    );

    // Prioritize topic-matched -> original syllabus bank -> tier-matched difficulty
    const originalFirst = (items: SeedQuestion[]): SeedQuestion[] => {
      const topicMatched = topicKeywords.length > 0 ? items.filter(matchesSelectedTopics) : items;
      const otherItems = topicKeywords.length > 0 ? items.filter((q) => !matchesSelectedTopics(q)) : [];

      const sortGroup = (group: SeedQuestion[]) => {
        if (difficultyMode === 'mixed') {
          const easyPool = shuffleArrayWithRng(group.filter((q) => q.difficultyBand === 'easy'), rng);
          const medPool = shuffleArrayWithRng(group.filter((q) => q.difficultyBand === 'medium'), rng);
          const hardPool = shuffleArrayWithRng(group.filter((q) => q.difficultyBand === 'hard'), rng);
          const mixedOrder: SeedQuestion[] = [];
          // 30% easy, 50% medium, 20% hard cycle (e.g., 3E, 5M, 2H per 10 items)
          while (easyPool.length || medPool.length || hardPool.length) {
            for (let m = 0; m < 2 && medPool.length; m++) mixedOrder.push(medPool.shift()!);
            if (easyPool.length) mixedOrder.push(easyPool.shift()!);
            for (let m = 0; m < 3 && medPool.length; m++) mixedOrder.push(medPool.shift()!);
            for (let e = 0; e < 2 && easyPool.length; e++) mixedOrder.push(easyPool.shift()!);
            for (let h = 0; h < 2 && hardPool.length; h++) mixedOrder.push(hardPool.shift()!);
          }
          return mixedOrder;
        }
        return [
          ...shuffleArrayWithRng(group.filter((q) => q.sourceFile && q.difficultyBand === targetBand), rng),
          ...shuffleArrayWithRng(group.filter((q) => q.sourceFile && q.difficultyBand !== targetBand), rng),
          ...shuffleArrayWithRng(group.filter((q) => !q.sourceFile && q.difficultyBand === targetBand), rng),
          ...shuffleArrayWithRng(group.filter((q) => !q.sourceFile && q.difficultyBand !== targetBand), rng),
        ];
      };

      return [...sortGroup(topicMatched), ...sortGroup(otherItems)];
    };

    const orderedUnseen = originalFirst(unexcluded);
    const orderedSeen = orderedUnseen.length >= needed ? [] : originalFirst(seenFallback);
    const ordered = [...orderedUnseen, ...orderedSeen];

    for (let i = 0; i < needed; i++) {
      const candidate = ordered[i % ordered.length] ?? pool[i % pool.length];
      usedInThisPaper.add(candidate.question.en.trim());
      assembled.push({
        id: `${trackId}-t${testNumber}-u${seed}-q${qNum}`,
        questionNumber: qNum,
        subject,
        subSubject: candidate.subSubject,
        topic: candidate.topic,
        questionType: normalizeArchetype(candidate.questionType),
        question: candidate.question,
        options: candidate.options,
        correctOptionIndex: candidate.correctOptionIndex,
        explanation: candidate.explanation,
        difficulty: candidate.difficultyBand,
        source: candidate.source ?? 'MPSC Official Syllabus Blueprint',
        sourceFile: candidate.sourceFile ?? 'MPSC Official Syllabus Blueprint',
        sourcePage: candidate.sourcePage ?? 'Curated Practice Bank',
        verificationStatus: candidate.verificationStatus ?? 'verified_syllabus',
        mathVerifiedByCode: candidate.mathVerifiedByCode,
      });
      qNum += 1;
    }
  }

  return randomizeQuestionsAndOptions(assembled, seed, {
    subjectOrder: subjects,
    balanceAnswerKey: true,
  });
}
