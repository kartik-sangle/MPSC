import type {
  CustomTrickSubjectLabel,
  PdfTrickCardDraft,
  TrickCard,
  TrickSubjectId,
} from '../types.js';

export const CUSTOM_SUBJECT_LABELS: CustomTrickSubjectLabel[] = [
  'Maths & Reasoning',
  'Marathi',
  'English',
  'Geography',
  'History',
  'Polity',
  'Economics',
  'Science',
];

export const SUBJECT_LABEL_TO_ID: Record<CustomTrickSubjectLabel, TrickSubjectId> = {
  'Maths & Reasoning': 'maths_reasoning',
  Marathi: 'marathi_grammar',
  English: 'english_grammar',
  Geography: 'geography',
  History: 'history',
  Polity: 'polity',
  Economics: 'economics',
  Science: 'science',
};

export const SUBJECT_ID_TO_LABEL: Record<TrickSubjectId, CustomTrickSubjectLabel> = {
  maths_reasoning: 'Maths & Reasoning',
  marathi_grammar: 'Marathi',
  english_grammar: 'English',
  geography: 'Geography',
  history: 'History',
  polity: 'Polity',
  economics: 'Economics',
  science: 'Science',
};

const SUBJECT_BILINGUAL_LABEL: Record<CustomTrickSubjectLabel, { mr: string; en: string }> = {
  'Maths & Reasoning': { mr: 'गणित व बुद्धिमत्ता', en: 'Maths & Reasoning' },
  Marathi: { mr: 'मराठी व्याकरण', en: 'Marathi Grammar' },
  English: { mr: 'इंग्रजी व्याकरण', en: 'English Grammar' },
  Geography: { mr: 'भूगोल (महाराष्ट्र व भारत)', en: 'Geography (MH & India)' },
  History: { mr: 'इतिहास व समाजसुधारक', en: 'History & Social Reformers' },
  Polity: { mr: 'राज्यशास्त्र व घटनादुरुस्ती', en: 'Polity & Constitution' },
  Economics: { mr: 'भारतीय अर्थव्यवस्था', en: 'Economics & Planning' },
  Science: { mr: 'सामान्य विज्ञान व आरोग्यशास्त्र', en: 'General Science' },
};

export function normalizeSubjectLabel(raw?: string): CustomTrickSubjectLabel {
  const clean = (raw || '').trim();
  if ((CUSTOM_SUBJECT_LABELS as string[]).includes(clean)) {
    return clean as CustomTrickSubjectLabel;
  }
  const lower = clean.toLowerCase();
  if (lower in SUBJECT_ID_TO_LABEL) {
    return SUBJECT_ID_TO_LABEL[lower as TrickSubjectId];
  }
  if (/math|reason|aptitude|गणित|बुद्धिमत्ता|घड्याळ|कॅलेंडर|वेग/.test(lower)) {
    return 'Maths & Reasoning';
  }
  if (/marathi|मराठी|व्याकरण|प्रयोग|समास|संधी|अलंकार|विभक्ती/.test(lower)) {
    return 'Marathi';
  }
  if (/english|इंग्रजी|voice|tense|preposition|clause|grammar/.test(lower)) {
    return 'English';
  }
  if (/geo|भूगोल|नद्या|नदी|डोंगर|घाट|खनिज|जिल्हा|सीमा|कोकण|शिखर/.test(lower)) {
    return 'Geography';
  }
  if (/hist|इतिहास|समाजसुधारक|फुले|कर्वे|आंबेडकर|लोकहितवादी|१८५७|सत्याग्रह/.test(lower)) {
    return 'History';
  }
  if (/econ|अर्थ|दारिद्र्य|गाभा|वक्र|फिलिप्स|लॉरेन्झ|लाफर|एंजेल|rbi|gst|gdp|inflation/.test(lower)) {
    return 'Economics';
  }
  if (/sci|bio|chem|phys|विज्ञान|जीवनसत्त्व|रोग|आरसा|भिंग|सृष्टी|सस्तन/.test(lower)) {
    return 'Science';
  }
  return 'Polity';
}

export function cleanExtractedPdfText(raw: string): string {
  let txt = raw
    .replace(/\r\n/g, '\n')
    .replace(/\u0000/g, '')
    .replace(/\b(?:Call|Mob|Telegram)\s*:\s*[^\n]+/gi, '')
    .replace(/\b\d{10}\s*\/\s*\d{10}\b/g, '')
    .replace(/^--+\s*\d+\s*of\s*\d+\s*--+$/gim, '')
    .replace(/^पृष्ठ\s*[०-९0-9]+\s*$/gim, '');

  // Fix common Devanagari OCR ligature glitches cleanly without corrupting normal text
  const ocrReplacements: [RegExp, string][] = [
    [/Cव/g, 'वि'],
    [/Ψस/g, 'सि'],
    [/Ξह/g, 'हि'],
    [/ भिारत/g, ' भारत'],
    [/प΃श्चिम/g, 'पश्चिम'],
    [/दͫक्षण/g, 'दक्षिण'],
    [/पुवर्व|पूवर्व/g, 'पूर्व'],
    [/नमर्वदा/g, 'नर्मदा'],
    [/वधर्ना/g, 'वर्धा'],
    [/वैन ं ा/g, 'वैनगंगा'],
    [/गोदावरी| ोदावरी/g, 'गोदावरी'],
    [/भिीमा/g, 'भीमा'],
    [/͟जल्ह/g, 'जिल्ह'],
    [/́टिप्स|́टिप/g, 'टिप्स'],
    [/ख͍नज/g, 'खनिज'],
    [/घटिनादरुस्ती|घटना\[q'ती/g, 'घटनादुरुस्ती'],
    [/^.*By\s*:\s*Appa\s*Hatnure.*$/gim, ''],
    [/^.*Lokseva.*Academy.*$/gim, ''],
  ];
  for (const [pat, rep] of ocrReplacements) {
    txt = txt.replace(pat, rep);
  }

  return txt
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''))
    .join('\n')
    .trim();
}

function isHeadingLine(line: string): boolean {
  if (line.length < 4 || line.length > 110) return false;
  if (/^(?:[१-९][०-९]?|[0-9]{1,2})[.)]\s+\S/.test(line)) return true;
  if (/^(?:नकाशा|महत्त्वाचे|१ मे|प्रमुख|अर्थशास्त्र|इतिहास|सामान्य विज्ञान|गणित|राज्यशास्त्र)\b/.test(line)) {
    return true;
  }
  if (/^[^\n]+:\s*(?:ट्रिक|ट्रिक्स|स्मरणसूत्र|शॉर्टकट)\s*:?$/i.test(line)) return true;
  return false;
}

function defaultMpscPattern(subject: CustomTrickSubjectLabel, topicTitle: string): { mr: string; en: string } {
  const lbl = SUBJECT_BILINGUAL_LABEL[subject];
  return {
    mr: `MPSC पूर्व व मुख्य परीक्षेत '${topicTitle}' (${lbl.mr}) वर बहु-विधान (अ-ब / अ-ब-क-ड), कालानुक्रम किंवा ४ जोड्या जुळवा प्रकारचे प्रश्न येतात.`,
    en: `MPSC Prelims & Mains frequently test '${topicTitle}' (${lbl.en}) via Match-the-Pairs, Chronology, or Multi-Statement A/B/C/D formats.`,
  };
}

function defaultTrapAlert(subject: CustomTrickSubjectLabel): { mr: string; en: string } {
  switch (subject) {
    case 'Geography':
      return {
        mr: 'उत्तर-दक्षिण / पूर्व-पश्चिम क्रम उलट होऊ शकतो; तसेच नदी-उपनदी संगमाचे अचूक ठिकाण तपासा (-०.२५ सापळा).',
        en: 'Avoid reversing North-South / East-West sequences and swapping left vs right tributaries (-0.25 trap).',
      };
    case 'Polity':
      return {
        mr: 'कलमांचा अचूक क्रमांक, दुरुस्ती वर्ष (उदा. ४२ वी vs ४४ वी) आणि "फक्त/सर्व" असे शब्द तपासा (-०.२५ सापळा).',
        en: 'Verify exact Article numbers, Constitutional Amendment years (42nd vs 44th), and extreme qualifiers like "Only/All" (-0.25 trap).',
      };
    case 'Economics':
      return {
        mr: 'समित्यांचा कालानुक्रम, गाभा उद्योगांचे भारांश आणि वक्रांमधील अक्ष (X vs Y) उलट-सुलट करू नका (-०.२५ सापळा).',
        en: 'Do not swap committee chronological order, core-industry weights, or X vs Y axes of economic curves (-0.25 trap).',
      };
    case 'Maths & Reasoning':
      return {
        mr: 'एकक रूपांतरण (km/h ↔ m/s) मध्ये ५/१८ ऐवजी १८/५ वापरण्याची घाई टाळा; लीप वर्षात २९ फेब्रुवारीचा समावेश आहे का तपासा.',
        en: 'Double-check unit conversion factors (5/18 vs 18/5) and verify whether Feb 29 falls inside leap-year calendar intervals (-0.25 trap).',
      };
    default:
      return {
        mr: 'समान नावे, संस्थापना वर्षे किंवा गट (उदा. जीवाणू vs विषाणू, सुधारक vs मुखपत्र) यांची गल्लत टाळा (-०.२५ सापळा).',
        en: 'Avoid confusing lookalike years, founders/mouthpieces, or biological classifications (-0.25 negative marking trap).',
      };
  }
}

function summarizeEnglishFromLine(mrText: string, subject: CustomTrickSubjectLabel): string {
  // Keep readable Roman/English keywords/numbers alongside concise English framing when PDF text is purely Marathi
  const hasLatin = /[A-Za-z]{3,}/.test(mrText);
  const lbl = SUBJECT_BILINGUAL_LABEL[subject].en;
  if (hasLatin) {
    const clean = mrText.replace(/\s+/g, ' ').trim();
    return clean.length <= 420 ? clean : `${clean.slice(0, 417)}...`;
  }
  const numbers = Array.from(new Set(mrText.match(/(?:१९|२०|१८)?[०-९0-9]+%?/g) ?? [])).slice(0, 8);
  const keyTag = numbers.length > 0 ? ` (Key figures: ${numbers.join(', ')})` : '';
  return `${lbl} high-yield PDF note/shortcut${keyTag}:\n${mrText.slice(0, 400)}`;
}

/**
 * Deterministic fallback parser when Gemini is unavailable/rate-limited
 * OR when running in pure static browser mode without backend Gemini proxy.
 */
export function parseRawPdfTextToTrickCards(
  rawText: string,
  subjectFilter?: TrickSubjectId | 'all'
): PdfTrickCardDraft[] {
  const cleaned = cleanExtractedPdfText(rawText);
  if (!cleaned) return [];

  const forcedSubject =
    subjectFilter && subjectFilter !== 'all' ? SUBJECT_ID_TO_LABEL[subjectFilter] : undefined;

  const lines = cleaned.split('\n').filter((l) => l.length > 0);
  const sections: { heading: string; lines: string[] }[] = [];
  let current: { heading: string; lines: string[] } = {
    heading: 'MPSC जलद पुनरावृत्ती नोट्स',
    lines: [],
  };

  for (const line of lines) {
    if (isHeadingLine(line) && current.lines.length >= 2) {
      sections.push(current);
      current = { heading: line.replace(/^[१-९०-९0-9]+[.)]\s*/, '').trim(), lines: [] };
    } else if (isHeadingLine(line) && current.lines.length === 0) {
      current.heading = line.replace(/^[१-९०-९0-9]+[.)]\s*/, '').trim();
    } else {
      current.lines.push(line);
    }
  }
  if (current.lines.length > 0) sections.push(current);

  const cards: PdfTrickCardDraft[] = [];
  const seenTitles = new Set<string>();

  for (const sec of sections) {
    const body = sec.lines.join('\n').trim();
    if (body.length < 25) continue;

    // Extract explicit trick/tip/trap lines inside this section if present
    const trickLines: string[] = [];
    const exampleLines: string[] = [];
    const patternLines: string[] = [];
    const trapLines: string[] = [];

    for (const l of sec.lines) {
      if (/ट्रॅप|trap|चुकीचे|टाळा|सावधान/i.test(l)) {
        trapLines.push(l);
      } else if (/परीक्षा\s*टिप|स्मरण\s*टिप|प्रश्न|अभ्यास\s*टिप्स/i.test(l)) {
        patternLines.push(l);
      } else if (/उदा\.|example|सूत्र|ट्रिक|स्मरण|"[^"]{8,}"/i.test(l)) {
        trickLines.push(l);
      } else {
        exampleLines.push(l);
      }
    }

    const combinedForInfer = `${sec.heading}\n${body.slice(0, 450)}`;
    const subject = forcedSubject ?? normalizeSubjectLabel(combinedForInfer);
    const titleMr = sec.heading.slice(0, 120);
    const key = `${subject}:${titleMr.toLowerCase()}`;
    if (seenTitles.has(key)) continue;
    seenTitles.add(key);

    const trickMr = (trickLines.length > 0 ? trickLines : sec.lines.slice(0, 5))
      .join('\n')
      .slice(0, 650);
    const exampleMr = (
      exampleLines.length > 0
        ? exampleLines.slice(0, 6)
        : sec.lines.slice(Math.min(2, sec.lines.length - 1), 7)
    )
      .join('\n')
      .slice(0, 650);

    const defPat = defaultMpscPattern(subject, titleMr);
    const defTrap = defaultTrapAlert(subject);

    const mpscPatternMr = patternLines.length > 0 ? patternLines.join('\n').slice(0, 420) : defPat.mr;
    const trapAlertMr = trapLines.length > 0 ? trapLines.join('\n').slice(0, 420) : defTrap.mr;

    cards.push({
      subject,
      title_mr: titleMr,
      title_en: /[A-Za-z]{4,}/.test(titleMr)
        ? titleMr
        : `${SUBJECT_BILINGUAL_LABEL[subject].en}: ${titleMr}`,
      trick_mr: trickMr,
      trick_en: summarizeEnglishFromLine(trickMr, subject),
      example_mr: exampleMr || trickMr,
      example_en: summarizeEnglishFromLine(exampleMr || trickMr, subject),
      mpsc_pattern_mr: mpscPatternMr,
      mpsc_pattern_en: patternLines.length > 0 ? summarizeEnglishFromLine(mpscPatternMr, subject) : defPat.en,
      trap_alert_mr: trapAlertMr,
      trap_alert_en: trapLines.length > 0 ? summarizeEnglishFromLine(trapAlertMr, subject) : defTrap.en,
    });

    if (cards.length >= 16) break;
  }

  return cards;
}

export function customTrickRowToCard(row: {
  id: number | string;
  subject: string;
  title_mr: string;
  title_en: string;
  trick_mr: string;
  trick_en: string;
  example_mr: string;
  example_en: string;
  mpsc_pattern_mr: string;
  mpsc_pattern_en: string;
  trap_alert_mr: string;
  trap_alert_en: string;
  created_at?: string;
}): TrickCard {
  const subject = normalizeSubjectLabel(row.subject);
  const subjectId = SUBJECT_LABEL_TO_ID[subject];
  const rawId = String(row.id);
  const cardId = rawId.startsWith('ct-') ? rawId : `ct-${rawId}`;
  return {
    id: cardId,
    subjectId,
    subject,
    title: { mr: row.title_mr, en: row.title_en },
    tags: ['pdf-import', subject.toLowerCase(), subjectId],
    trick: { mr: row.trick_mr, en: row.trick_en },
    example: { mr: row.example_mr, en: row.example_en },
    howMpscAsks: { mr: row.mpsc_pattern_mr, en: row.mpsc_pattern_en },
    trapAlert: { mr: row.trap_alert_mr, en: row.trap_alert_en },
    source: 'pdf_import',
    createdAt: row.created_at,
  };
}
