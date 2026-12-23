import type { ExamTrackId, Language, MainsHubId } from '../types';

export const TO_DEVANAGARI_DIGITS = (input: string | number): string => {
  const map = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(input).replace(/\d/g, (d) => map[Number(d)] ?? d);
};

export interface I18nCopy {
  brand: {
    name: string;
    subtitle: string;
    langToggleLabel: string;
    langToggleCompact: string;
    chartsBtn: string;
    tricksBtn: string;
    pyqAnalyzer: string;
    loading: string;
  };
  auth: {
    heading: string;
    subheading: string;
    tabSignup: string;
    tabLogin: string;
    createTitle: string;
    loginTitle: string;
    otpTitle: string;
    privateCohort: string;
    fullName: string;
    mobile: string;
    password: string;
    signupBtn: string;
    loginBtn: string;
    sendingOtp: string;
    verifyOtpBtn: string;
    verifying: string;
    changeNumber: string;
    resendOtp: string;
    devOtpHeading: string;
    devOtpPrefix: string;
    autofill: string;
    highlights: { title: string; desc: string }[];
  };
  dashboard: {
    heroTitle: string;
    heroDesc: string;
    pyqBlueprintBtn: string;
    tricksBtn: string;
    stagePrelims: string;
    stageSubjectWise: string;
    stageMains: string;
    unlockedCount: (n: number) => string;
    questionsMins: (q: number, m: number) => string;
    mainsActive: string;
    clearPrelimsArrow: string;
    passThreshold: (pct: number) => string;
    lengthLabel: string;
    officialTag: string;
    questionsShort: (n: number) => string;
    minutesShort: (m: number) => string;
    mockTestTitle: (n: number) => string;
    tierLabel: (n: number) => string;
    passedLabel: (pct: number | null) => string;
    readyLabel: string;
    lockedLabel: string;
    prelimsReqLabel: string;
    readyToAttempt: string;
    clearPrelimsMock1First: string;
    passPrevMock: (prev: number, pct: number) => string;
    startTest: string;
    retakeTest: string;
    preparing: string;
    lockTooltipPrelims: (prelimsLabel: string) => string;
    lockTooltipPrev: (prev: number, pct: number) => string;
    unlockedBadge: string;
    clearReqBadge: (prelimsLabel: string) => string;
    viewingPapers: string;
    browsePapers: string;
    goToPrelims: string;
    statusStripText: (hubTitle: string, prelimsLabel: string) => string;
    goToPrelimsTrack: (prelimsLabel: string) => string;
    compactSubColsTitle: string;
    compactSubColsEyebrow: (hubTitle: string) => string;
    hubUnlockedBadge: string;
    startBtnLockedBadge: string;
    paperLabel: string;
    syncBtn: string;
    syncingBtn: string;
    bentoTricksTitle: string;
    bentoTricksAction: string;
    bentoProgressLabel: (shortTitle: string) => string;
  };
  cbt: {
    curatedPyq: string;
    geminiAi: string;
    questionsWord: string;
    palette: string;
    submitExam: string;
    markReviewNext: string;
    markedNext: string;
    clearResponse: string;
    previous: string;
    saveAndNext: string;
    questionPalette: string;
    exitDashboard: string;
    answered: string;
    notAnswered: string;
    marked: string;
    notVisited: string;
    confirmTitle: string;
    confirmDesc: string;
    resumeTest: string;
    confirmSubmitBtn: string;
    evaluating: string;
  };
  result: {
    backDashboard: string;
    scorecardEyebrow: string;
    finalScore: string;
    outOf: (max: string) => string;
    accuracy: string;
    correct: string;
    incorrect: string;
    unattempted: string;
    positive: string;
    negativeLost: string;
    passed: (pct: number) => string;
    needsImprovement: (pct: number, req: number) => string;
    subjectBreakdownTitle: string;
    subjectBreakdownDesc: string;
    answerKeyTitle: string;
    answerKeyDesc: string;
    explanationLabel: string;
    yoursLabel: string;
    keyLabel: string;
    filterAll: (n: number) => string;
    filterIncorrect: (n: number) => string;
    filterCorrect: (n: number) => string;
    filterUnattempted: (n: number) => string;
  };
  progress: {
    title: string;
    subtitle: string;
    trackLabel: string;
    paperLabel: string;
    loading: string;
    noAttemptsTitle: string;
    noAttemptsDesc: string;
    singleAttemptNote: string;
    bestProgression: string;
    strongestSubject: string;
    weakestSubject: string;
    yAxisLabel: string;
    attemptPrefix: string;
    totalScore: string;
    toggleHint: string;
    close: string;
  };
  tricks: {
    title: string;
    subtitle: string;
    offlineBadge: string;
    searchPlaceholder: string;
    allSubjects: string;
    allTopics: string;
    needsReviewOnly: (n: number) => string;
    verifiedBadge: string;
    needsReviewBadge: string;
    bookmarkedOnly: string;
    aiPromptPlaceholder: string;
    aiGenerateBtn: string;
    aiGeneratingBtn: string;
    aiSubjectAuto: string;
    cachedPill: string;
    fallbackPill: string;
    sectionConcept: string;
    sectionTrick: string;
    sectionExample: string;
    sectionHowAsks: string;
    sectionTrapAlert: string;
    bookmarkAdd: string;
    bookmarkSaved: string;
    emptyTitle: string;
    emptyDesc: string;
    backDashboard: string;
    countLabel: (n: number) => string;
    importPdfBtn: string;
    importModalTitle: string;
    importModalSubtitle: string;
    importPickFile: string;
    importPickHint: string;
    importSubjectFilter: string;
    importExtracting: string;
    importExtractBtn: string;
    importPreviewTitle: (n: number) => string;
    importSaveSelected: (n: number) => string;
    importSaving: string;
    importSuccess: (n: number) => string;
    pdfImportBadge: string;
  };
}

const MR: I18nCopy = {
  brand: {
    name: 'मायनस ०.२५',
    subtitle: 'महाराष्ट्र लोकसेवा आयोग • २०२६ पूर्व व मुख्य सराव व्यासपीठ',
    langToggleLabel: 'मराठी / EN',
    langToggleCompact: 'मराठी',
    chartsBtn: 'आलेख',
    tricksBtn: 'ट्रिक्स',
    pyqAnalyzer: 'भारांश व पॅटर्न',
    loading: 'मायनस ०.२५ लोड होत आहे...',
  },
  auth: {
    heading: 'महाराष्ट्र लोकसेवा आयोग • २०२६ पूर्व व मुख्य सराव व्यासपीठ',
    subheading:
      'अधिकृत MPSC २०२६ अभ्यासक्रमानुसार १/४ नकारात्मक गुणांकन (+१.००/-०.२५ व +२.००/-०.५०), गट-क ४०० गुण मुख्य परीक्षा, AMVI (३०० गुण) व राज्यसेवा ९-पेपर वर्णनात्मक सराव.',
    tabSignup: 'नवीन खाते',
    tabLogin: 'लॉगिन',
    createTitle: 'उमेदवार नोंदणी',
    loginTitle: 'पुन्हा स्वागत आहे',
    otpTitle: '६-अंकी OTP पडताळणी',
    privateCohort: 'नोंदणीकृत सदस्यांसाठी प्रवेश — तुमचा +91 मोबाईल क्रमांक व पासवर्ड प्रविष्ट करा.',
    fullName: 'पूर्ण नाव',
    mobile: 'मोबाईल क्रमांक (+91)',
    password: 'पासवर्ड',
    signupBtn: 'खाते जतन करा व लॉगिन करा',
    loginBtn: 'लॉगिन करा',
    sendingOtp: 'पडताळणी सुरू आहे...',
    verifyOtpBtn: 'पडताळणी करा',
    verifying: 'पडताळणी सुरू आहे...',
    changeNumber: 'क्रमांक बदला',
    resendOtp: 'OTP पुन्हा पाठवा',
    devOtpHeading: 'डेव्ह-मोड OTP सूचना',
    devOtpPrefix: 'तुमचा ६-अंकी OTP:',
    autofill: 'ऑटो-भरा',
    highlights: [
      {
        title: 'अधिकृत २०२६ अभ्यासक्रम (पूर्व → मुख्य)',
        desc: 'सराव चाचणी १ ते १० काठिण्य पातळीनुसार क्रमाने अनलॉक प्रणाली.',
      },
      {
        title: 'अचूक १/४ नकारात्मक गुणांकन इंजिन',
        desc: '.२५ / .५० / .७५ अपूर्णांक गुणांसह बिनचूक मूल्यांकन.',
      },
      {
        title: 'मराठी व इंग्रजी द्वैभाषिक व्यासपीठ',
        desc: 'प्रश्न, पर्याय व सविस्तर स्पष्टीकरण सहज एका क्लिकवर दोन्ही भाषांत.',
      },
    ],
  },
  dashboard: {
    heroTitle: 'मायनस ०.२५ • महाराष्ट्र लोकसेवा आयोग २०२६',
    heroDesc:
      'अधिकृत २०२६ अभ्यासक्रमानुसार १/४ नकारात्मक गुणांकन (+१.००/-०.२५ व +२.००/-०.५०). सर्व मुख्य परीक्षा विभाग पाहता येतील; चाचणी सुरू करण्यासाठी संबंधित पूर्व सराव चाचणी १ (≥४०%) आवश्यक.',
    pyqBlueprintBtn: 'अभ्यासक्रम भारांश व पॅटर्न विश्लेषक',
    tricksBtn: 'ट्रिक्स व शॉर्टकट्स',
    stagePrelims: 'पूर्व परीक्षा (Prelims)',
    stageSubjectWise: 'विषयनिहाय चाचणी',
    stageMains: 'मुख्य परीक्षा (Mains)',
    unlockedCount: (n) => `अनलॉक ${TO_DEVANAGARI_DIGITS(n)}/१०`,
    questionsMins: (q, m) => `${TO_DEVANAGARI_DIGITS(q)} प्रश्न • ${TO_DEVANAGARI_DIGITS(m)} मिनिटे`,
    mainsActive: 'मुख्य परीक्षा सक्रिय',
    clearPrelimsArrow: 'चाचणी १ (≥४०%) → मुख्य',
    passThreshold: (pct) => `किमान पात्रता: ≥ ${TO_DEVANAGARI_DIGITS(pct)}%`,
    lengthLabel: 'लांबी:',
    officialTag: '(अधिकृत)',
    questionsShort: (n) => `${TO_DEVANAGARI_DIGITS(n)} प्रश्न`,
    minutesShort: (m) => `${TO_DEVANAGARI_DIGITS(m)} मि.`,
    mockTestTitle: (n) => `सराव चाचणी ${TO_DEVANAGARI_DIGITS(n)}`,
    tierLabel: (n) => `स्तर ${TO_DEVANAGARI_DIGITS(n)}/१०`,
    passedLabel: (pct) => `उत्तीर्ण (${pct ?? 0}%)`,
    readyLabel: 'तयार',
    lockedLabel: 'लॉक',
    prelimsReqLabel: 'पूर्व परीक्षा आवश्यक',
    readyToAttempt: 'चाचणी सोडवण्यासाठी तयार',
    clearPrelimsMock1First: 'प्रथम पूर्व परीक्षा सराव चाचणी १ (≥४०%) उत्तीर्ण करा',
    passPrevMock: (prev, pct) =>
      `अनलॉकसाठी सराव चाचणी ${TO_DEVANAGARI_DIGITS(prev)} (≥${TO_DEVANAGARI_DIGITS(pct)}%) उत्तीर्ण करा`,
    startTest: 'सुरू करा',
    retakeTest: 'पुन्हा सोडवा',
    preparing: 'तयार होत आहे...',
    lockTooltipPrelims: (prelimsLabel) =>
      `अनलॉक करण्यासाठी ${prelimsLabel} पूर्व चाचणी १ (≥40%) उत्तीर्ण करा`,
    lockTooltipPrev: (prev, pct) => `Pass Mock Test ${prev} (≥${pct}%) to unlock`,
    unlockedBadge: 'अनलॉक',
    clearReqBadge: (prelimsLabel) => `${prelimsLabel} (≥४०%) आवश्यक`,
    viewingPapers: 'पेपर्स व चाचण्या खाली पहा ↓',
    browsePapers: 'पेपर्स पहा →',
    goToPrelims: 'पूर्व परीक्षेकडे जा',
    statusStripText: (hubTitle, prelimsLabel) =>
      `${hubTitle} मधील सर्व पदे व १० सराव चाचण्या उपलब्ध आहेत. 'सुरू करा' बटण सक्रिय करण्यासाठी ${prelimsLabel} सराव चाचणी १ (≥४०%) उत्तीर्ण करा.`,
    goToPrelimsTrack: (prelimsLabel) => `${prelimsLabel} कडे जा`,
    compactSubColsTitle: 'पद व पेपर निहाय मुख्य परीक्षा विभाग',
    compactSubColsEyebrow: (hubTitle) => `${hubTitle} • अधिकृत २०२६ योजना`,
    hubUnlockedBadge: 'मुख्य परीक्षा सक्रिय',
    startBtnLockedBadge: 'सुरू करा बटण लॉक',
    paperLabel: 'पेपर:',
    syncBtn: 'सिंक करा',
    syncingBtn: 'सिंक होत आहे...',
    bentoTricksTitle: 'ट्रिक्स व शॉर्टकट्स',
    bentoTricksAction: 'शॉर्टकट्स व सूत्रे →',
    bentoProgressLabel: (shortTitle) => `${shortTitle} प्रगती`,
  },
  cbt: {
    curatedPyq: 'सराव प्रश्नपत्रिका',
    geminiAi: 'नवीन सराव संच',
    questionsWord: 'प्रश्न',
    palette: 'प्रश्न पॅलेट',
    submitExam: 'चाचणी सबमिट करा',
    markReviewNext: 'पुनरावलोकनासाठी चिन्हांकित करा व पुढे',
    markedNext: 'चिन्हांकित • पुढे',
    clearResponse: 'उत्तर पुसा',
    previous: 'मागील',
    saveAndNext: 'जतन करा व पुढे',
    questionPalette: 'प्रश्न पॅलेट',
    exitDashboard: 'डॅशबोर्डवर परत जा',
    answered: 'सोडवलेले',
    notAnswered: 'न सोडवलेले',
    marked: 'चिन्हांकित',
    notVisited: 'न पाहिलेले',
    confirmTitle: 'चाचणी सबमिट करण्याची खात्री करा',
    confirmDesc: 'अंतिम सबमिशनपूर्वी तुमच्या उत्तरांचा आढावा घ्या.',
    resumeTest: 'चाचणी सुरू ठेवा',
    confirmSubmitBtn: 'सबमिट करा व गुण पहा',
    evaluating: 'मूल्यांकन सुरू आहे...',
  },
  result: {
    backDashboard: 'परीक्षा डॅशबोर्डवर परत जा',
    scorecardEyebrow: 'मायनस ०.२५ • अधिकृत MPSC २०२६ गुणपत्रिका',
    finalScore: 'अंतिम गुण',
    outOf: (max) => `एकूण ${max} पैकी`,
    accuracy: 'अचूकता',
    correct: 'बरोबर',
    incorrect: 'चूक',
    unattempted: 'अनुत्तरित',
    positive: 'सकारात्मक गुण',
    negativeLost: 'नकारात्मक वजा',
    passed: (pct) => `उत्तीर्ण (${pct}%)`,
    needsImprovement: (pct, req) => `सुधारणा आवश्यक (${pct}% < ${req}%)`,
    subjectBreakdownTitle: 'विषयनिहाय कामगिरी विश्लेषण',
    subjectBreakdownDesc: 'प्रत्येक विषयानुसार अचूकता आणि निव्वळ गुण',
    answerKeyTitle: 'उत्तरतालिका व सविस्तर स्पष्टीकरण',
    answerKeyDesc: 'MPSC परीक्षाभिमुख संदर्भासह प्रत्येक प्रश्नाचे विश्लेषण',
    explanationLabel: 'स्पष्टीकरण: ',
    yoursLabel: '✗ तुमचे उत्तर',
    keyLabel: '✓ बरोबर उत्तर',
    filterAll: (n) => `सर्व (${n})`,
    filterIncorrect: (n) => `चूक (${n})`,
    filterCorrect: (n) => `बरोबर (${n})`,
    filterUnattempted: (n) => `अनुत्तरित (${n})`,
  },
  progress: {
    title: 'प्रगती व विषयनिहाय तुलना आलेख',
    subtitle: 'एकाच सराव चाचणीच्या विविध प्रयत्नांमधील विषयनिहाय निव्वळ गुणांची तुलना',
    trackLabel: 'परीक्षा गट',
    paperLabel: 'सराव चाचणी',
    loading: 'प्रयत्नांची आकडेवारी लोड होत आहे...',
    noAttemptsTitle: 'या सराव चाचणीचे अद्याप प्रयत्न उपलब्ध नाहीत',
    noAttemptsDesc: 'विषयनिहाय तुलना आलेख पाहण्यासाठी किमान एक सराव चाचणी सोडवा.',
    singleAttemptNote: 'प्रगती रेषांची तुलना पाहण्यासाठी हीच चाचणी पुन्हा सोडवा (प्रयत्न २, ३...).',
    bestProgression: 'गुण प्रगती सारांश',
    strongestSubject: 'सर्वात मजबूत विषय',
    weakestSubject: 'सुधारणेस वाव (कमकुवत विषय)',
    yAxisLabel: 'निव्वळ गुण',
    attemptPrefix: 'प्रयत्न',
    totalScore: 'एकूण गुण',
    toggleHint: 'कोणत्याही प्रयत्नाची रेषा चालू/बंद करण्यासाठी क्लिक करा:',
    close: 'बंद करा',
  },
  tricks: {
    title: 'MPSC ट्रिक्स व प्रश्न-पॅटर्न हब',
    subtitle: 'अधिकृत २०२६ पूर्व व मुख्य परीक्षेसाठी विषयनिहाय शॉर्टकट्स, स्मरणसूत्रे आणि -०.२५ सापळा सूचना (ऑफलाईन सज्ज)',
    offlineBadge: 'ऑफलाईन बँक • ० API कोटा',
    searchPlaceholder: 'कीवर्ड शोधा (उदा. cube root, प्रयोग, Article, नद्या, RBI)...',
    allSubjects: 'सर्व विषय',
    allTopics: 'सर्व घटक',
    needsReviewOnly: (n) => `पडताळणी आवश्यक (${TO_DEVANAGARI_DIGITS(n)})`,
    verifiedBadge: 'संदर्भ-पडताळित',
    needsReviewBadge: 'पडताळणी आवश्यक',
    bookmarkedOnly: 'जतन केलेल्या (★)',
    aiPromptPlaceholder: 'कोणत्याही विषयावर नवीन ट्रिक बनवा (उदा. Syllogism, 73rd Amendment, Plant Taxonomy)...',
    aiGenerateBtn: 'AI ट्रिक तयार करा',
    aiGeneratingBtn: 'तयार होत आहे...',
    aiSubjectAuto: 'स्वयंचलित विषय',
    cachedPill: 'SQLite कॅशमधून त्वरित लोड',
    fallbackPill: 'संकलित साचा वापरला (कोटा मर्यादेमुळे)',
    sectionConcept: 'संकल्पना (Short Concept)',
    sectionTrick: 'स्मरणसूत्र / ट्रिक (Memory Trick)',
    sectionExample: 'उदाहरण (One Example)',
    sectionHowAsks: 'MPSC प्रश्न-पॅटर्न',
    sectionTrapAlert: 'सामान्य चूक व सापळा (Common Mistake)',
    bookmarkAdd: 'बुकमार्क करा',
    bookmarkSaved: 'जतन केले',
    emptyTitle: 'जुळणाऱ्या ट्रिक्स सापडल्या नाहीत',
    emptyDesc: 'वेगळा कीवर्ड टाकून पहा किंवा वरील AI ट्रिक बॉक्समधून या टॉपिकवर नवीन ट्रिक तयार करा.',
    backDashboard: 'डॅशबोर्डवर परत जा',
    countLabel: (n) => `${TO_DEVANAGARI_DIGITS(n)} ट्रिक्स`,
    importPdfBtn: 'PDF मधून ट्रिक्स जोडा',
    importModalTitle: 'PDF मधून ट्रिक्स काढा',
    importModalSubtitle: 'PDF फाईल जतन न करता फक्त द्वैभाषिक शॉर्टकट्स, उदाहरणे व -०.२५ सापळा कार्ड्स Supabase मध्ये जतन केली जातात.',
    importPickFile: 'ट्रिक्सची .pdf फाईल निवडा',
    importPickHint: 'केवळ निवडक मजकूर काढला जातो — कोणताही PDF व्ह्यूअर किंवा फाईल सर्व्हरवर जतन केली जात नाही.',
    importSubjectFilter: 'विषय फिल्टर (ऐच्छिक)',
    importExtracting: 'ट्रिक्स काढून मराठी व इंग्रजीत रूपांतरित होत आहेत...',
    importExtractBtn: 'ट्रिक्स काढा (Preview)',
    importPreviewTitle: (n) => `निवडलेली कार्ड्स तपासा (${TO_DEVANAGARI_DIGITS(n)})`,
    importSaveSelected: (n) => `निवडलेल्या ट्रिक्स जतन करा (${TO_DEVANAGARI_DIGITS(n)})`,
    importSaving: 'Supabase मध्ये जतन होत आहे...',
    importSuccess: (n) => `PDF मधून ${TO_DEVANAGARI_DIGITS(n)} नवीन ट्रिक्स Supabase मध्ये यशस्वीरित्या जतन केल्या!`,
    pdfImportBadge: 'PDF मधून',
  },
};

const EN: I18nCopy = {
  brand: {
    name: 'Minus 0.25 (मायनस ०.२५)',
    subtitle: 'Maharashtra Public Service Commission • 2026 Prelims & Mains Arena',
    langToggleLabel: 'EN / मराठी',
    langToggleCompact: 'EN',
    chartsBtn: 'Charts',
    tricksBtn: 'Tricks',
    pyqAnalyzer: 'Pattern & Weightage',
    loading: 'Loading Minus 0.25...',
  },
  auth: {
    heading: 'Maharashtra Public Service Commission • 2026 Prelims & Mains Arena',
    subheading:
      'Built strictly on official MPSC 2026 schemes: 1/4th negative marking (+1.00/-0.25 & +2.00/-0.50), Group C 400-mark post series, AMVI 150-Q scheme, and Rajya Seva 9-paper descriptive rubric.',
    tabSignup: 'Create Account',
    tabLogin: 'Login',
    createTitle: 'Aspirant Registration',
    loginTitle: 'Welcome Back, Aspirant',
    otpTitle: 'Verify 6-Digit OTP',
    privateCohort: 'Private Registered Cohort Access — enter your whitelisted +91 mobile number & password.',
    fullName: 'Full Name',
    mobile: 'Mobile Number (+91)',
    password: 'Password',
    signupBtn: 'Save Name & Login',
    loginBtn: 'Login',
    sendingOtp: 'Signing in...',
    verifyOtpBtn: 'Verify & Login',
    verifying: 'Verifying...',
    changeNumber: 'Change Number',
    resendOtp: 'Resend OTP',
    devOtpHeading: 'Dev-Mode OTP Notification',
    devOtpPrefix: 'Your 6-digit OTP is:',
    autofill: 'Auto-fill',
    highlights: [
      {
        title: 'Official 2026 Schemes (Prelims → Mains)',
        desc: 'Sequential Mock Test 1–10 difficulty ladder with Prelims-to-Mains activation.',
      },
      {
        title: 'Exact 1/4th Negative Marking Engine',
        desc: 'Fractional decimal scoring (.25 / .50 / .75) retained without rounding.',
      },
      {
        title: 'Clean Marathi & English Bilingual Arena',
        desc: 'Switch seamlessly between handwritten Marathi and English across the entire exam flow.',
      },
    ],
  },
  dashboard: {
    heroTitle: 'Minus 0.25 (मायनस ०.२५) • MPSC 2026 Arena',
    heroDesc:
      'Strict 2026 MPSC 1/4th negative-marking engine (+1.00/-0.25 & +2.00/-0.50). Browse all Mains papers openly; clear Prelims Mock Test 1 (≥40%) to enable Start Test buttons.',
    pyqBlueprintBtn: 'Syllabus Weightage Blueprint & Analyzer',
    tricksBtn: 'Tricks & Shortcuts',
    stagePrelims: 'Prelims (पूर्व परीक्षा)',
    stageSubjectWise: 'Subject-wise Test',
    stageMains: 'Mains (मुख्य परीक्षा)',
    unlockedCount: (n) => `${n}/10 Unlocked`,
    questionsMins: (q, m) => `${q} Qs • ${m} min`,
    mainsActive: 'Mains Active',
    clearPrelimsArrow: 'Clear Mock 1 (≥40%) → Mains',
    passThreshold: (pct) => `Pass ≥ ${pct}%`,
    lengthLabel: 'Length:',
    officialTag: '(Official)',
    questionsShort: (n) => `${n} Qs`,
    minutesShort: (m) => `${m} min`,
    mockTestTitle: (n) => `Mock Test ${n}`,
    tierLabel: (n) => `Tier ${n} of 10`,
    passedLabel: (pct) => `Passed (${pct ?? 0}%)`,
    readyLabel: 'Ready',
    lockedLabel: 'Locked',
    prelimsReqLabel: 'Prelims Req.',
    readyToAttempt: 'Ready to attempt',
    clearPrelimsMock1First: 'Clear Prelims Mock Test 1 (≥40%) first',
    passPrevMock: (prev, pct) => `Pass Mock Test ${prev} (≥${pct}%)`,
    startTest: 'Start Test',
    retakeTest: 'Retake Test',
    preparing: 'Preparing...',
    lockTooltipPrelims: (prelimsLabel) =>
      `Clear ${prelimsLabel} Mock 1 (≥40%) to unlock`,
    lockTooltipPrev: (prev, pct) => `Pass Mock Test ${prev} (≥${pct}%) to unlock`,
    unlockedBadge: 'Unlocked',
    clearReqBadge: (prelimsLabel) => `Clear ${prelimsLabel} (≥40%)`,
    viewingPapers: 'Viewing Papers & Tests ↓',
    browsePapers: 'Browse Papers →',
    goToPrelims: 'Go to Prelims',
    statusStripText: (hubTitle, prelimsLabel) =>
      `Previewing all ${hubTitle} posts & 10 mock tests. Clear ${prelimsLabel} Mock Test 1 (≥40%) to enable Start Test buttons.`,
    goToPrelimsTrack: (prelimsLabel) => `Go to ${prelimsLabel}`,
    compactSubColsTitle: 'Compact Post & Paper Sub-Columns',
    compactSubColsEyebrow: (hubTitle) => `${hubTitle} • Official 2026 Scheme`,
    hubUnlockedBadge: 'Hub Unlocked',
    startBtnLockedBadge: 'Start Button Locked',
    paperLabel: 'Paper:',
    syncBtn: 'Sync Progress',
    syncingBtn: 'Syncing...',
    bentoTricksTitle: 'Exam Tricks & Shortcuts',
    bentoTricksAction: 'Open Formulas →',
    bentoProgressLabel: (shortTitle) => `${shortTitle} Progress`,
  },
  cbt: {
    curatedPyq: 'Practice Paper',
    geminiAi: 'Mock Test',
    questionsWord: 'Questions',
    palette: 'Palette',
    submitExam: 'Submit Exam',
    markReviewNext: 'Mark for Review & Next',
    markedNext: 'Marked • Next',
    clearResponse: 'Clear Response',
    previous: 'Previous',
    saveAndNext: 'Save & Next',
    questionPalette: 'Question Palette',
    exitDashboard: 'Exit to Dashboard',
    answered: 'Answered',
    notAnswered: 'Not Answered',
    marked: 'Marked',
    notVisited: 'Not Visited',
    confirmTitle: 'Confirm Final Submission',
    confirmDesc: 'Review your attempt summary before submitting.',
    resumeTest: 'Resume Test',
    confirmSubmitBtn: 'Submit & Calculate Score',
    evaluating: 'Evaluating...',
  },
  result: {
    backDashboard: 'Back to Exam Dashboard',
    scorecardEyebrow: 'Minus 0.25 • Official MPSC 2026 Scorecard',
    finalScore: 'Final Score',
    outOf: (max) => `out of ${max}`,
    accuracy: 'Accuracy',
    correct: 'Correct',
    incorrect: 'Incorrect',
    unattempted: 'Unattempted',
    positive: 'Positive',
    negativeLost: 'Negative Lost',
    passed: (pct) => `PASSED (${pct}%)`,
    needsImprovement: (pct, req) => `NEEDS IMPROVEMENT (${pct}% < ${req}%)`,
    subjectBreakdownTitle: 'Subject-wise Performance Breakdown',
    subjectBreakdownDesc: 'Accuracy percentage and exact decimal net marks obtained per syllabus subject',
    answerKeyTitle: 'Answer Key & Detailed Explanations',
    answerKeyDesc: 'Review every question with MPSC exam-oriented rationale',
    explanationLabel: 'Explanation: ',
    yoursLabel: '✗ Yours',
    keyLabel: '✓ Key',
    filterAll: (n) => `All (${n})`,
    filterIncorrect: (n) => `Incorrect (${n})`,
    filterCorrect: (n) => `Correct (${n})`,
    filterUnattempted: (n) => `Unattempted (${n})`,
  },
  progress: {
    title: 'Multi-Attempt Progress & Subject Comparison',
    subtitle: 'Compare per-subject net marks across multiple attempts of the same paper',
    trackLabel: 'Exam Track',
    paperLabel: 'Mock Paper',
    loading: 'Loading attempt history...',
    noAttemptsTitle: 'No Attempts Found for This Paper',
    noAttemptsDesc: 'Complete at least one attempt of this mock test to plot subject-wise net marks.',
    singleAttemptNote: 'Retake this same paper to compare multi-attempt progression lines (Attempt 2, 3...).',
    bestProgression: 'Score Progression',
    strongestSubject: 'Strongest Subject',
    weakestSubject: 'Weakest Subject (Needs Focus)',
    yAxisLabel: 'Net Marks',
    attemptPrefix: 'Attempt',
    totalScore: 'Total Score',
    toggleHint: 'Click any attempt chip to toggle its line on/off:',
    close: 'Close',
  },
  tricks: {
    title: 'MPSC Tricks & Question-Pattern Hub',
    subtitle: 'High-yield shortcuts, mnemonics, MPSC framing patterns & -0.25 trap alerts for Prelims & Mains (Offline Ready)',
    offlineBadge: 'Offline Bank • 0 API Quota',
    searchPlaceholder: 'Search by keyword (e.g. cube root, प्रयोग, Article, नद्या, RBI)...',
    allSubjects: 'All Subjects',
    allTopics: 'All Topics',
    needsReviewOnly: (n) => `Needs Review (${n})`,
    verifiedBadge: 'Fact-Checked',
    needsReviewBadge: 'Needs Review',
    bookmarkedOnly: 'Bookmarked (★)',
    aiPromptPlaceholder: 'Generate Trick for Any Topic (e.g., Syllogism, 73rd Amendment, Plant Taxonomy)...',
    aiGenerateBtn: 'Generate AI Trick',
    aiGeneratingBtn: 'Generating...',
    aiSubjectAuto: 'Auto-Detect Subject',
    cachedPill: 'Served instantly from SQLite cache',
    fallbackPill: 'Structured offline template used (quota limit)',
    sectionConcept: 'Short Concept',
    sectionTrick: 'Memory Trick',
    sectionExample: 'One Worked Example',
    sectionHowAsks: 'MPSC Exam Pattern',
    sectionTrapAlert: 'Common Mistake (-0.25 Trap)',
    bookmarkAdd: 'Bookmark',
    bookmarkSaved: 'Saved',
    emptyTitle: 'No Matching Tricks Found',
    emptyDesc: 'Try another search keyword or generate a custom trick for this topic using the bar above.',
    backDashboard: 'Back to Dashboard',
    countLabel: (n) => `${n} Tricks`,
    importPdfBtn: 'Import from PDF',
    importModalTitle: 'Import Tricks from PDF',
    importModalSubtitle: 'Extracts structured bilingual Tricks, Examples & -0.25 Trap cards directly into Supabase PostgreSQL (no PDF stored or embedded).',
    importPickFile: 'Choose a .pdf Notes / Tricks File',
    importPickHint: 'Text-only extraction in memory — never saves or renders a PDF viewer.',
    importSubjectFilter: 'Subject Filter (Optional)',
    importExtracting: 'Extracting tricks & translating to Marathi/English...',
    importExtractBtn: 'Extract Preview',
    importPreviewTitle: (n) => `Review Extracted Cards (${n})`,
    importSaveSelected: (n) => `Save Selected (${n})`,
    importSaving: 'Saving to Supabase...',
    importSuccess: (n) => `${n} PDF trick cards saved to your Supabase library!`,
    pdfImportBadge: 'PDF Import',
  },
};

export const I18N: Record<Language, I18nCopy> = { mr: MR, en: EN };

export const PRELIMS_TRACK_COPY: Record<
  'group_c' | 'group_b' | 'rajya_seva' | 'rajya_seva_csat',
  {
    mr: { title: string; mobileTitle: string; subtitle: string };
    en: { title: string; mobileTitle: string; subtitle: string };
  }
> = {
  group_c: {
    mr: {
      title: 'MPSC गट-क संयुक्त पूर्व परीक्षा',
      mobileTitle: 'MPSC गट-क',
      subtitle: 'लिपिक-टंकलेखक, कर सहाय्यक, दुय्यम निरीक्षक (राज्य उत्पादन शुल्क), तांत्रिक सहाय्यक, तलाठी (ग्राम महसूल अधिकारी)',
    },
    en: {
      title: 'MPSC Group C Combined Prelims',
      mobileTitle: 'MPSC Group C',
      subtitle: 'Clerk-Typist, Tax Assistant, Excise SI, Technical Asst., Talathi (ग्राम महसूल अधिकारी)',
    },
  },
  group_b: {
    mr: {
      title: 'MPSC गट-ब (अराजपत्रित) संयुक्त पूर्व परीक्षा',
      mobileTitle: 'MPSC गट-ब',
      subtitle: 'PSI (पोलीस उपनिरीक्षक), STI (राज्य कर निरीक्षक), ASO (सहायक कक्ष अधिकारी)',
    },
    en: {
      title: 'MPSC Group B (Non-Gazetted) Combined Prelims',
      mobileTitle: 'MPSC Group B',
      subtitle: 'PSI (Police Sub-Inspector), STI (State Tax Inspector), ASO (Asst. Section Officer)',
    },
  },
  rajya_seva: {
    mr: {
      title: 'MPSC राज्यसेवा पूर्व परीक्षा (सामान्य अध्ययन पेपर-१)',
      mobileTitle: 'राज्यसेवा GS-१',
      subtitle: 'उपजिल्हाधिकारी, पोलीस उपअधीक्षक (DySP), तहसीलदार, गट-अ आणि गट-ब राजपत्रित पदे',
    },
    en: {
      title: 'MPSC Rajya Seva Prelims (General Studies Paper-1)',
      mobileTitle: 'Rajya Seva GS-1',
      subtitle: 'Deputy Collector, DySP, Tahsildar, Class-I & Class-II Gazetted Posts',
    },
  },
  rajya_seva_csat: {
    mr: {
      title: 'MPSC राज्यसेवा पूर्व परीक्षा (सीसॅट पेपर-२ • पात्रता)',
      mobileTitle: 'राज्यसेवा CSAT-२',
      subtitle: '८० प्रश्न | २०० गुण | १२० मि. | +२.५० / -०.६२५ | किमान ३३% (६६ गुण) पात्रता',
    },
    en: {
      title: 'MPSC Rajya Seva Prelims (CSAT Paper-2 • Qualifying)',
      mobileTitle: 'Rajya Seva CSAT-2',
      subtitle: '80 Qs | 200 Marks | 120 mins | +2.50 / -0.625 | Qualifying 33% (66/200)',
    },
  },
};

export const MAINS_HUB_COPY: Record<
  MainsHubId,
  {
    mr: { title: string; mobileTitle: string; subtitle: string; requiredPrelimsLabel: string };
    en: { title: string; mobileTitle: string; subtitle: string; requiredPrelimsLabel: string };
  }
> = {
  group_c_mains: {
    mr: {
      title: 'MPSC गट-क मुख्य परीक्षा हब',
      mobileTitle: 'गट-क मुख्य',
      subtitle: '२० मे २०२६ योजना (४०० गुण, +२.०० / -०.५०): तलाठी, लिपिक-टंकलेखक, कर सहाय्यक, दुय्यम निरीक्षक व तांत्रिक सहाय्यक',
      requiredPrelimsLabel: 'गट-क पूर्व परीक्षा',
    },
    en: {
      title: 'MPSC Group C Mains Hub',
      mobileTitle: 'Group C Mains',
      subtitle: '20 May 2026 Scheme (400 Marks, +2.00 / -0.50): Talathi, Clerk-Typist, Tax Asst., Excise SI & Tech Asst.',
      requiredPrelimsLabel: 'Group C Prelims',
    },
  },
  group_b_mains: {
    mr: {
      title: 'MPSC गट-ब मुख्य परीक्षा हब',
      mobileTitle: 'गट-ब मुख्य',
      subtitle: 'अधिकृत ४००-गुण पदनिहाय मालिका: PSI, STI, ASO आणि दुय्यम निबंधक / मुद्रांक निरीक्षक',
      requiredPrelimsLabel: 'गट-ब पूर्व परीक्षा',
    },
    en: {
      title: 'MPSC Group B Mains Hub',
      mobileTitle: 'Group B Mains',
      subtitle: 'Official 400-Mark Post-Wise Series: PSI, STI, ASO & Sub-Registrar / Stamp Inspector',
      requiredPrelimsLabel: 'Group B Prelims',
    },
  },
  rajya_seva_mains: {
    mr: {
      title: 'MPSC राज्यसेवा मुख्य परीक्षा हब (वर्णनात्मक)',
      mobileTitle: 'राज्यसेवा मुख्य (वर्णनात्मक)',
      subtitle: '९ पेपर्स (२०२६ पॅटर्न): अनिवार्य मराठी व इंग्रजी (३०० गुण, २५% पात्रता) + निबंध (२५०) + GS I–IV (१०००) + वैकल्पिक (५००)',
      requiredPrelimsLabel: 'राज्यसेवा पूर्व परीक्षा',
    },
    en: {
      title: 'MPSC Rajya Seva Mains Hub (Descriptive)',
      mobileTitle: 'Rajya Seva Mains (Descriptive)',
      subtitle: '9 Papers (2026 Scheme): Qualifying Marathi & English (300 each, 25%) + Merit (1,750 + 275 Interview = 2,025 Total)',
      requiredPrelimsLabel: 'Rajya Seva Prelims',
    },
  },
  tech_mains: {
    mr: {
      title: 'MPSC तांत्रिक सेवा व AMVI हब',
      mobileTitle: 'तांत्रिक व AMVI',
      subtitle: 'तांत्रिक पूर्व परीक्षा (सर्वसाधारण) → स्थापत्य, यांत्रिकी/विद्युत, कृषी, वन व AMVI मुख्य (३०० गुण)',
      requiredPrelimsLabel: 'तांत्रिक पूर्व परीक्षा',
    },
    en: {
      title: 'MPSC Technical Services & AMVI Hub',
      mobileTitle: 'Technical & AMVI',
      subtitle: 'Technical Prelims → Civil, Mech/Elec, Agri, Forest & AMVI Mains (300 Marks, +2.00 / -0.50)',
      requiredPrelimsLabel: 'Technical Prelims',
    },
  },
};

export const TIER_DESCRIPTIONS_MR: Record<number, string> = {
  1: 'मूळ अभ्यासक्रम व बालभारती इ. ६ ते १० पाठ्यपुस्तकांवर आधारित थेट सराव प्रश्न.',
  2: 'राज्यघटनेची कलमे, महाराष्ट्राचा प्राकृतिक भूगोल आणि समाजसुधारक यांवरील पायाभूत प्रश्न.',
  3: 'वारंवार विचारले जाणारे उच्च-महत्त्व विषय आणि जवळच्या तारखा/व्यक्ती पर्यायांचा सराव.',
  4: 'चलनविषयक साधने, मान्सून प्रणाली आणि संसदीय कार्यपद्धतीवरील संकल्पनात्मक प्रश्न.',
  5: 'आर्थिक पाहणी निर्देशांक, पंचायत राज समित्या आणि विज्ञान तत्त्वांची आंतर-विषय जोडणी.',
  6: '"अयोग्य विधान ओळखा" पद्धतीचे प्रश्न व कायदेशीर अपवादांवर आधारित पर्याय गाळणी.',
  7: '३ ते ४ विधानांचे कठीण प्रश्न, जोड्या जुळवा आणि विधान-कारण (Assertion-Reason).',
  8: 'प्रशासकीय इतिहास, समित्यांचा कालक्रम आणि विज्ञान/अर्थशास्त्र संख्यात्मक विश्लेषण.',
  9: '१/४ नकारात्मक गुणांकनात अंदाज चुकवणारे अत्यंत जवळचे व गुंतागुंतीचे पर्याय.',
  10: 'आयोगाच्या सर्वोच्च काठिण्य पातळीवरील सर्वसमावेशक विश्लेषणात्मक प्रश्नपत्रिका.',
};

export const EXAM_TRACK_PATTERN_NOTE = (
  qCount: number,
  marksPerQ: number,
  negPerQ: number,
  durationMins: number,
  passingPct: number,
  lang: Language
): string => {
  const totalMarks = qCount * marksPerQ;
  const negFmt = Math.round(negPerQ * 1000) % 10 !== 0 ? negPerQ.toFixed(3) : negPerQ.toFixed(2);
  if (lang === 'mr') {
    return `${TO_DEVANAGARI_DIGITS(qCount)} प्रश्न | ${TO_DEVANAGARI_DIGITS(totalMarks)} गुण | ${TO_DEVANAGARI_DIGITS(durationMins)} मिनिटे | +${marksPerQ.toFixed(2)} / -${negFmt} | पात्रता ≥ ${TO_DEVANAGARI_DIGITS(passingPct)}%`;
  }
  return `${qCount} Questions | ${totalMarks} Marks | ${durationMins} Minutes | +${marksPerQ.toFixed(2)} / -${negFmt} Negative Marking | Target ≥ ${passingPct}%`;
};

export function getPaperLabel(trackId: ExamTrackId, fallback: string, lang: Language): string {
  if (lang === 'en') return fallback;
  if (trackId.endsWith('_p1')) return 'पेपर १: मराठी (५०) व इंग्रजी (५०)';
  if (trackId === 'gc_talathi_p2') return 'पेपर २: सामान्य अध्ययन, MLRC/RTI/RTS, ICT व बुद्धिमत्ता';
  if (trackId === 'gc_clerk_p2') return 'पेपर २: सामान्य अध्ययन, गणित, ICT, RTI व RTS';
  if (trackId === 'gc_tax_p2') return 'पेपर २: पुस्तपालन, लेखाकर्म, GST व अर्थव्यवस्था';
  if (trackId === 'gc_excise_p2') return 'पेपर २: प्रशासन, अर्थव्यवस्था, विज्ञान व कायदे';
  if (trackId === 'gc_techasst_p2') return 'पेपर २: विमा तत्त्वे, IRDA, सांख्यिकी व सामान्य अध्ययन';
  if (trackId === 'tech_prelims') return 'तांत्रिक पूर्व परीक्षा (संयुक्त)';
  if (trackId === 'tech_mains_amvi') return 'मुख्य: AMVI (सहायक मोटार वाहन निरीक्षक • १५० प्रश्न)';
  if (trackId === 'tech_mains_civil') return 'मुख्य: स्थापत्य अभियांत्रिकी (Civil)';
  if (trackId === 'tech_mains_mech_elec') return 'मुख्य: यांत्रिकी / विद्युत अभियांत्रिकी';
  if (trackId === 'tech_mains_agri') return 'मुख्य: कृषी सेवा';
  if (trackId === 'tech_mains_forest') return 'मुख्य: वनसेवा';
  if (trackId === 'gb_psi_p2') return 'पेपर २: सामान्य अध्ययन, कायदे, RTI/RTS, ICT व बुद्धिमत्ता';
  if (trackId === 'gb_sti_p2') return 'पेपर २: सार्वजनिक वित्त, GST, अर्थशास्त्र व नियोजन';
  if (trackId === 'gb_aso_p2') return 'पेपर २: भारतीय राज्यघटना, महाराष्ट्र प्रशासन व संसदीय पद्धती';
  if (trackId === 'gb_sr_p2') return 'पेपर २: सामान्य अध्ययन, नोंदणी व मुद्रांक अधिनियम आणि प्रशासन';
  return fallback;
}

const SUBJECT_MR_MAP: Record<string, string> = {
  History: 'इतिहास',
  Geography: 'भूगोल',
  'Maharashtra Geography': 'महाराष्ट्र भूगोल',
  Polity: 'राज्यशास्त्र',
  Economics: 'अर्थशास्त्र',
  'General Science': 'विज्ञान',
  Science: 'विज्ञान',
  Marathi: 'मराठी',
  English: 'इंग्रजी',
  'Math & Reasoning': 'गणित/बुद्धिमत्ता',
  'Maths & Reasoning': 'गणित/बुद्धिमत्ता',
  'Maths, Statistics & Reasoning': 'गणित/सांख्यिकी',
  'Intelligence Test & Quantitative Aptitude': 'बुद्धिमत्ता व अंकगणित',
  'Logical Reasoning & Analytical Ability': 'तार्किक व विश्लेषणात्मक क्षमता',
  Comprehension: 'आकलन उतारे',
  'Reading Comprehension (Marathi & English)': 'मराठी व इंग्रजी उतारे',
  'Decision Making & Problem Solving': 'निर्णय क्षमता व समस्या निराकरण',
  'Interpersonal & Communication Skills': 'आंतरवैयक्तिक व संवाद कौशल्य',
  'Current Affairs': 'चालू घडामोडी',
  'ICT & Current Affairs': 'ICT व चालू घडामोडी',
  'ICT & Office Automation': 'ICT प्रणाली',
  'Marathi Grammar & Vocabulary': 'मराठी व्याकरण',
  'English Grammar & Comprehension': 'इंग्रजी व्याकरण',
  'RTI 2005 & Maharashtra RTS Act 2015': 'RTI व RTS कायदे',
  'Maharashtra Land Revenue, RTI 2005 & RTS 2015': 'जमीन महसूल, RTI व RTS',
  'General Studies (History, Geo & Polity)': 'सामान्य अध्ययन',
  'General Studies (History, Geo, Polity & Economy)': 'सामान्य अध्ययन',
};

export function getLocalizedSubjectName(subject: string, lang: Language): string {
  if (lang === 'en') return subject;
  return SUBJECT_MR_MAP[subject] ?? subject;
}

const QUESTION_TYPE_MR_MAP: Record<string, string> = {
  direct_factual: 'वस्तुनिष्ठ प्रश्न',
  application: 'उपयोजित प्रश्न',
  multi_statement_ab: 'बहु-विधान प्रश्न (अ/ब)',
  multi_statement_abcd: 'बहु-विधान प्रश्न',
  statement_evaluation: 'विधान चाचणी प्रश्न',
  how_many_correct: 'किती विधाने बरोबर?',
  match_the_pairs: 'जोड्या जुळवा',
  incorrect_statement_or_pair: 'अयोग्य जोडी / विधान',
  chronological_or_spatial_order: 'कालक्रमानुसार क्रम लावा',
  chronological_order: 'कालक्रमानुसार क्रम लावा',
  chronological: 'कालक्रमानुसार क्रम लावा',
  odd_one_out: 'गटात न बसणारा घटक',
  assertion_reason: 'विधान आणि कारण',
};

const QUESTION_TYPE_EN_MAP: Record<string, string> = {
  direct_factual: 'Objective MCQ',
  application: 'Application MCQ',
  multi_statement_ab: 'Multi-Statement (A/B)',
  multi_statement_abcd: 'Multi-Statement',
  statement_evaluation: 'Statement Evaluation',
  how_many_correct: 'How Many Correct',
  match_the_pairs: 'Match the Pairs',
  incorrect_statement_or_pair: 'Incorrect Pair',
  chronological_or_spatial_order: 'Chronological / Spatial Order',
  chronological_order: 'Chronological Order',
  chronological: 'Chronological Order',
  odd_one_out: 'Odd One Out',
  assertion_reason: 'Assertion & Reason',
};

export function getLocalizedQuestionTypeLabel(qType: string, lang: Language): string {
  const key = (qType || 'direct_factual').trim().toLowerCase();
  if (lang === 'mr') {
    return QUESTION_TYPE_MR_MAP[key] ?? qType.replace(/_/g, ' ');
  }
  return QUESTION_TYPE_EN_MAP[key] ?? qType.replace(/_/g, ' ');
}

const TOPIC_MR_MAP: Record<string, string> = {
  'social reformers of maharashtra': 'महाराष्ट्रातील समाजसुधारक',
  'social reformers & organizations': 'महाराष्ट्रातील समाजसुधारक व संस्था',
  'maharashtra social reformers': 'महाराष्ट्रातील समाजसुधारक',
  '1857 revolt in maharashtra': 'महाराष्ट्रातील १८५७ चा उठाव',
  '1857 revolt & pre-1857 uprisings': '१८५७ चा उठाव व पूर्व बंडे',
  'labour and peasant movements': 'कामगार व शेतकरी चळवळी',
  'labor & peasant movements': 'कामगार व शेतकरी चळवळी',
  'peasant & labor movements (deccan, aituc)': 'शेतकरी व कामगार चळवळी',
  'moderate & extremist phase (inc)': 'काँग्रेस: मवाळ व जहाल युग',
  'gandhian era & pratisarkar': 'गांधी युग व प्रतिसरकार',
  'inc sessions in maharashtra': 'महाराष्ट्रातील काँग्रेस अधिवेशने',
  'newspaper founders': 'वृत्तपत्रे व संस्थापक',
  'newspapers and early social reformers': 'वृत्तपत्रे व समाजसुधारक',
  'revolutionary movements, acts, inc & newspapers': 'क्रांतिकारी चळवळी, कायदे व वृत्तपत्रे',
  'peaks and passes': 'शिखरे व महत्त्वाचे घाट',
  'maharashtra drainage, water dividers & physiography': 'महाराष्ट्राची नदीप्रणाली व प्राकृतिक रचना',
  'borders, location, districts & census 2011 demographics': 'सीमा, स्थान, जिल्हे व जनगणना २०११',
  'climate (köppen), forests, minerals, agriculture & transport': 'हवामान (कोपेन), वने, खनिजे व शेती',
  'poverty committees': 'दारिद्र्य मोजमाप समित्या',
  'public finance & gst': 'सार्वजनिक वित्त व GST',
  'banking, rbi, national income, inflation, agriculture, industry & population': 'बँकिंग, RBI, राष्ट्रीय उत्पन्न व महागाई',
  'president vs governor & judiciary': 'राष्ट्रपती, राज्यपाल व न्यायव्यवस्था',
  'governor, state legislature, judiciary & crucial articles': 'राज्यपाल, राज्य विधिमंडळ व महत्त्वाची कलमे',
  'panchayati raj & urban local bodies (73rd/74th)': 'पंचायती राज (७३ वी व ७४ वी दुरुस्ती)',
  'fundamental rights, dpsp & duties': 'मूलभूत हक्क, मार्गदर्शक तत्त्वे व कर्तव्ये',
  'zoology and botany': 'प्राणिशास्त्र व वनस्पतिशास्त्र',
  'chemistry': 'रसायनशास्त्र',
  'chemistry & periodic table': 'रसायनशास्त्र व आवर्तसारणी',
  'alloys and composition': 'संमिश्र व रासायनिक घटक',
  'percentage': 'शेकडेवारी',
  'profit and loss': 'नफा व तोटा',
  'ratio and proportion & age': 'गुणोत्तर, प्रमाण व वय',
  'simple & compound interest': 'सरळव्याज व चक्रवाढ व्याज',
  'clock angle problem': 'घड्याळाचा कोन',
  'calendar': 'दिनदर्शिका (कॅलेंडर)',
  'blood relations': 'नातेसंबंध',
  'syllogism': 'तर्क व अनुमान (Syllogism)',
  'time and work': 'काळ व काम',
  'time & work': 'काळ व काम',
  'speed, time & distance': 'वेग, वेळ व अंतर',
  'number series': 'संख्यामाला',
  'number system': 'संख्या पद्धती',
  'mensuration': 'क्षेत्रफळ व घनफळ',
  'state awards, schemes & districts': 'राज्य पुरस्कार, योजना व जिल्हे',
  'key appointments, committees & obituaries': 'प्रमुख नियुक्त्या, समित्या व निधनवार्ता',
  'isro missions': 'ISRO अंतराळ मोहिमा',
  'axiom-4 & nisar': 'अ‍ॅक्सिऑम-४ व निसार मोहीम',
};

const TOPIC_KEYWORD_MR_FALLBACK: [RegExp, string][] = [
  [/reformer|samaj/i, 'समाजसुधारक व चळवळी'],
  [/1857|revolt|uprising/i, '१८५७ चा उठाव व बंडे'],
  [/peasant|labor|labour/i, 'शेतकरी व कामगार चळवळी'],
  [/gandhi|pratisarkar|quit india/i, 'गांधी युग व प्रतिसरकार'],
  [/inc|congress|moderate|extremist/i, 'राष्ट्रीय काँग्रेस व अधिवेशने'],
  [/newspaper|press|darpan|kesari/i, 'वृत्तपत्रे व साहित्य'],
  [/revolut|act|1935|1919/i, 'क्रांतिकारी चळवळी व ब्रिटिश कायदे'],
  [/river|drainage|valley|sangam/i, 'नदीप्रणाली व खोरे'],
  [/peak|pass|ghat|mountain|physiography/i, 'प्राकृतिक रचना, शिखरे व घाट'],
  [/climate|koppen|köppen|monsoon|forest|mineral|agri/i, 'हवामान, वने, खनिजे व शेती'],
  [/border|district|census|demograph/i, 'जिल्हे, सीमा व जनगणना २०११'],
  [/panchayat|gram|73rd|74th/i, 'पंचायती राज व स्थानिक स्वराज्य'],
  [/fundamental|dpsp|preamble|articles/i, 'मूलभूत हक्क, मार्गदर्शक तत्त्वे व कलमे'],
  [/president|governor|legislature|vidhan|judiciary|writ|ordinance|cag/i, 'कार्यकारी मंडळ, विधिमंडळ व न्यायव्यवस्था'],
  [/poverty|unemployment/i, 'दारिद्र्य व बेरोजगारी'],
  [/tax|gst|finance|frbm|budget/i, 'सार्वजनिक वित्त, कर व GST'],
  [/rbi|bank|inflation|national income/i, 'बँकिंग, RBI, राष्ट्रीय उत्पन्न व महागाई'],
  [/biology|zoology|botany|disease|vitamin|cell|blood|plant/i, 'जीवशास्त्र व मानवी आरोग्य'],
  [/chemistry|acid|metal|alloy|periodic/i, 'रसायनशास्त्र'],
  [/physics|optics|sound|electricity|radiation|radioact/i, 'भौतिकशास्त्र'],
  [/percent|profit|loss|interest|ratio|age|average|mensuration|lcm|hcf|number|speed|train|time.*work/i, 'अंकगणित व संख्याशास्त्र'],
  [/series|coding|blood|direction|syllogism|clock|calendar|counting|statistics/i, 'बुद्धिमत्ता चाचणी'],
  [/award|padma|bhushan|sahitya/i, 'पुरस्कार व सन्मान'],
  [/isro|space|missile|defence|navy|coast guard|axiom|nisar|oreshnik/i, 'संरक्षण व अंतराळ घडामोडी'],
  [/scheme|budget|pay commission|highway|expressway|district|msme|index|report|appointment/i, 'चालू घडामोडी व सरकारी योजना'],
];

const INTERNAL_META_TOPIC_RE = /^(?:swapping|changing|replacing|mixing|reversing|confusing|altering|modifying|trap|distractor)\b/i;

export function getLocalizedTopicLabel(topic: string, lang: Language): string {
  const clean = (topic || '').trim();
  if (!clean || INTERNAL_META_TOPIC_RE.test(clean)) {
    return lang === 'mr' ? 'अभ्यासक्रम सराव' : 'Syllabus Practice';
  }
  if (lang === 'en') return clean;
  const exact = TOPIC_MR_MAP[clean.toLowerCase()];
  if (exact) return exact;
  for (const [re, label] of TOPIC_KEYWORD_MR_FALLBACK) {
    if (re.test(clean)) return label;
  }
  return clean;
}

const DIFFICULTY_MR_MAP: Record<string, string> = {
  easy: 'सोपे',
  medium: 'मध्यम',
  hard: 'कठीण',
};

export function getLocalizedDifficultyLabel(difficulty: string, lang: Language): string {
  const key = (difficulty || '').trim().toLowerCase();
  if (lang === 'mr') return DIFFICULTY_MR_MAP[key] ?? difficulty;
  return difficulty ? difficulty.charAt(0).toUpperCase() + difficulty.slice(1) : '';
}
