/**
 * Quantitative MPSC Combine Prelims Style Guide Rules derived strictly from
 * docs/mpsc-style-guide.md (analysis of 1,700 training questions across 17 papers,
 * excluding the 10.5% held-out evaluation benchmark).
 *
 * ZERO coaching text or raw exam items appear here — rules only.
 */

export interface SubjectStyleProfile {
  subject: string;
  targetIn100Q: number;
  questionTypeMixPct: Record<string, number>;
  negativeStemPct: number;
  avgStemWords: number;
  topPaperWeightedTopics: string[];
  preferredArchetypes: string[];
  marathiStyleTips: string[];
}

export const MPSC_SUBJECT_STYLE_PROFILES: Record<string, SubjectStyleProfile> = {
  History: {
    subject: 'History',
    targetIn100Q: 10,
    questionTypeMixPct: {
      direct_factual: 42,
      multi_statement_abcd: 26,
      match_the_pairs: 12,
      statement_pick: 6,
      multi_statement_ab: 5,
      chronological_order: 5,
      fill_blank: 4,
    },
    negativeStemPct: 6,
    avgStemWords: 24,
    topPaperWeightedTopics: [
      'Social Reformers (Phule, Ambedkar, Shahu, Karve, Agarkar, Jambhekar, Ramabai)',
      '1857 Revolt & Pre-1857 Uprisings in Maharashtra & India',
      'Indian National Congress Sessions & Freedom Struggle',
      'Peasant & Labor Movements (Lokhande, AITUC, Deccan Riots)',
      'Revolutionary Movements, British Acts & Education Commissions',
    ],
    preferredArchetypes: ['direct_factual', 'multi_statement_abcd', 'match_the_pairs', 'chronological_order'],
    marathiStyleTips: [
      'Use crisp `अ, ब, क, ड` statement blocks for Multi-Statement items (~26%) and 4-row `अ-ड vs i-iv` tables for Match-the-Pairs (~12%, e.g. समाजसुधारक–संस्था / वृत्तपत्र–संपादक).',
      'Include `वरीलपैकी सर्व` only ~15% of multi-statement items; make distractors share era/organisation context so guessing fails.',
    ],
  },
  Geography: {
    subject: 'Geography',
    targetIn100Q: 10,
    questionTypeMixPct: {
      direct_factual: 41,
      match_the_pairs: 13,
      statement_pick: 13,
      multi_statement_ab: 10,
      chronological_order: 10,
      multi_statement_abcd: 9,
      fill_blank: 4,
    },
    negativeStemPct: 23,
    avgStemWords: 22,
    topPaperWeightedTopics: [
      'Maharashtra Physical & Regional Geography (Sahyadri, Peaks, Ghats, Ranges)',
      'Rivers, Tributaries & Confluences of Maharashtra',
      'Climate, Monsoon & Rainfall Distribution of Maharashtra',
      'Administrative Divisions & Districts of Maharashtra',
      'Census 2011, Minerals, Energy Resources & Indian Physiography',
    ],
    preferredArchetypes: ['direct_factual', 'match_the_pairs', 'statement_pick', 'chronological_order', 'multi_statement_ab'],
    marathiStyleTips: [
      'Use ~22% negative stems (`खालीलपैकी अयोग्य / चुकीची जोडी निवडा`) and directional ordering stems (`उत्तरेकडून दक्षिणेकडे / उंचीचा उतरता क्रम लावा`, ~10%).',
      'In Match-the-Pairs (~13%), pair Rivers–Tributaries, Passes–Districts, or Sanctuaries–Districts cleanly.',
    ],
  },
  Polity: {
    subject: 'Polity',
    targetIn100Q: 15,
    questionTypeMixPct: {
      direct_factual: 27,
      multi_statement_abcd: 27,
      statement_pick: 19,
      multi_statement_ab: 12,
      match_the_pairs: 9,
      fill_blank: 4,
      chronological_order: 2,
    },
    negativeStemPct: 26,
    avgStemWords: 30,
    topPaperWeightedTopics: [
      'Fundamental Rights (Articles 12–35)',
      'Parliament, Parliamentary Committees & Money/Finance Bills',
      'Constituent Assembly, Preamble & Salient Features',
      'Local Self-Government (73rd & 74th Amendments, Panchayat Raj)',
      'President, Governor, Supreme Court, High Courts & DPSP',
      'Constitutional Amendments & Constitutional Bodies (ECI, CAG, Finance Commission)',
    ],
    preferredArchetypes: ['multi_statement_abcd', 'direct_factual', 'statement_pick', 'multi_statement_ab', 'match_the_pairs'],
    marathiStyleTips: [
      'Polity has the highest analytical load: >=55% must be `multi_statement_abcd`, `statement_pick`, or `multi_statement_ab` — NOT simple one-liners.',
      'Use ~26% negative-polarity stems (`खालीलपैकी कोणते विधान अयोग्य / असत्य / बरोबर नाही?`) testing subtle constitutional articles (`कलम ...`) and majority rules (`साधे/विशेष बहुमत`).',
    ],
  },
  Economy: {
    subject: 'Economy',
    targetIn100Q: 15,
    questionTypeMixPct: {
      direct_factual: 42,
      multi_statement_abcd: 24,
      fill_blank: 13,
      multi_statement_ab: 11,
      statement_pick: 5,
      match_the_pairs: 4,
      chronological_order: 1,
    },
    negativeStemPct: 9,
    avgStemWords: 24,
    topPaperWeightedTopics: [
      'Public Finance, Fiscal Deficit, FRBM Act, Budget & Tax Structure (GST)',
      'Banking, Monetary Policy, RBI & Financial Committees',
      'Poverty & Unemployment (Committees & Indices)',
      'Government Schemes & Welfare Programs',
      'Five-Year Plans, NITI Aayog, National Income (GDP/GNP) & Inflation',
      'Demographics / Census 2011, Agriculture, Industry & WTO/External Sector',
    ],
    preferredArchetypes: ['direct_factual', 'multi_statement_abcd', 'fill_blank', 'multi_statement_ab'],
    marathiStyleTips: [
      'Include parenthetical English economics terms where authentic (e.g., `राजकोषीय तूट (Fiscal Deficit)`, `थेट कर (Direct Tax)`).',
      'Use ~13% crisp inline `fill_blank` items (`............ समितीने दारिद्र्य रेषेची व्याख्या केली`) and ~24% `अ, ब, क, ड` committee/scheme multi-statement blocks.',
    ],
  },
  'General Science': {
    subject: 'General Science',
    targetIn100Q: 15,
    questionTypeMixPct: {
      direct_factual: 32,
      multi_statement_ab: 27,
      fill_blank: 25,
      match_the_pairs: 6,
      multi_statement_abcd: 5,
      statement_pick: 3,
      math_reasoning: 2,
    },
    negativeStemPct: 5,
    avgStemWords: 20,
    topPaperWeightedTopics: [
      'Biology - Zoology & Classification (Phyla, Animal Anatomy, Kingdom)',
      'Biology - Botany (Plant Tissues, Photosynthesis, Classification)',
      'Human Health, Diseases, Pathogens & Vitamins/Nutrition',
      'Physics (Optics/Lenses, Electricity/Circuits, Units, Waves, Defence/Space)',
      'Chemistry (Periodic Table, Valency, Acids-Bases-pH, Metals/Ores/Alloys)',
    ],
    preferredArchetypes: ['direct_factual', 'multi_statement_ab', 'fill_blank', 'match_the_pairs'],
    marathiStyleTips: [
      'High proportion of 2-statement A/B conceptual pairs (`अ व ब दोन्ही बरोबर / अ बरोबर, ब चूक`, ~27%) and crisp scientific `fill_blank` stems (`............ मुळे ... होते`, ~25%).',
      'Put standard English scientific names/symbols in parentheses after Marathi (`सामू (pH)`, `जस्त (Zn)`). Follow Biology ~9 (Zoo 4, Bot 3, Health 2) + Physics 3 + Chemistry 3 in full papers.',
    ],
  },
  'Current Affairs': {
    subject: 'Current Affairs',
    targetIn100Q: 15,
    questionTypeMixPct: {
      direct_factual: 63,
      statement_pick: 13,
      multi_statement_abcd: 10,
      match_the_pairs: 8,
      multi_statement_ab: 5,
      fill_blank: 1,
    },
    negativeStemPct: 17,
    avgStemWords: 24,
    topPaperWeightedTopics: [
      'National & International Awards, Honors & Literature',
      'Sports Tournaments & Winners',
      'Key Constitutional & Institutional Appointments & Obituaries',
      'Government Schemes, Summits & Policies',
      'Global Reports & Indices (Ranks & Publishing Agency)',
      'Defence Exercises, ISRO Space Missions & Books/Authors',
    ],
    preferredArchetypes: ['direct_factual', 'statement_pick', 'multi_statement_abcd', 'match_the_pairs'],
    marathiStyleTips: [
      'Predominantly crisp `direct_factual` (63%) + `statement_pick` (13%, ~17% negative stems like `अचूक नसणारे विधान ओळखा`).',
      'Keep full dates in `DD महिना YYYY` Marathi format (`23 सप्टेंबर 2025`) with Western ASCII digits.',
    ],
  },
  'Maths and Reasoning': {
    subject: 'Maths and Reasoning',
    targetIn100Q: 20,
    questionTypeMixPct: {
      math_reasoning: 82,
      direct_factual: 10,
      statement_pick: 4,
      multi_statement_abcd: 3,
      odd_one_out: 1,
    },
    negativeStemPct: 3,
    avgStemWords: 38,
    topPaperWeightedTopics: [
      'Percentage, Profit & Loss, Discount & Ratio-Proportion',
      'Averages, Ages & Partnership',
      'Time & Work, Pipes & Cisterns, Time-Speed-Distance (Trains/Boats)',
      'Number & Letter Series, Coding-Decoding',
      'Syllogism, Blood Relations, Direction Sense, Seating Arrangement & Ranking',
      'Clock, Calendar, Permutation/Probability & Puzzles',
    ],
    preferredArchetypes: ['math_reasoning', 'odd_one_out'],
    marathiStyleTips: [
      '~83% must be realistic 18+ word Marathi narrative word problems, coding puzzles, seating arrangements, or syllogisms — NEVER visual drawing/Venn/dice images.',
      'Keep options crisp (~2 words / numeric + Marathi unit: `960 रुपये`, `60 : 77 : 130`, `ईशान्य`). Ensure every calculation is 100% deterministically verifiable.',
    ],
  },
};

export function findSubjectStyleProfile(subject: string): SubjectStyleProfile | undefined {
  const s = subject.trim().toLowerCase();
  if (MPSC_SUBJECT_STYLE_PROFILES[subject]) return MPSC_SUBJECT_STYLE_PROFILES[subject];
  if (s.includes('history') || s.includes('इतिहास')) return MPSC_SUBJECT_STYLE_PROFILES.History;
  if (s.includes('geo') || s.includes('भूगोल')) return MPSC_SUBJECT_STYLE_PROFILES.Geography;
  if (s.includes('polity') || s.includes('राज्य')) return MPSC_SUBJECT_STYLE_PROFILES.Polity;
  if (s.includes('econ') || s.includes('अर्थ')) return MPSC_SUBJECT_STYLE_PROFILES.Economy;
  if (s.includes('science') || s.includes('विज्ञान')) return MPSC_SUBJECT_STYLE_PROFILES['General Science'];
  if (s.includes('current') || s.includes('चालू')) return MPSC_SUBJECT_STYLE_PROFILES['Current Affairs'];
  if (s.includes('math') || s.includes('reason') || s.includes('csat') || s.includes('अंकगणित') || s.includes('बुद्धिमत्ता')) {
    return MPSC_SUBJECT_STYLE_PROFILES['Maths and Reasoning'];
  }
  return undefined;
}

export function buildStyleGuidePromptBlock(params: {
  subjects: string[];
  targetLanguage: 'mr' | 'en';
  requestedDifficulty?: string;
}): string {
  const uniqueProfiles = Array.from(
    new Map(
      params.subjects
        .map((s) => findSubjectStyleProfile(s))
        .filter((p): p is SubjectStyleProfile => Boolean(p))
        .map((p) => [p.subject, p])
    ).values()
  );

  const lines: string[] = [
    '=== MPSC REAL-PAPER STYLE GUIDE RULES (from 1,700-Q Combine/Rajyaseva analysis) ===',
    '1. PHRASING & STATEMENT ARCHITECTURE:',
    '   - Multi-statement items: Always label statements `अ)`, `ब)`, `क)`, `ड)` cleanly on separate lines. Standard 2-statement options: `फक्त अ` | `फक्त ब` | `अ व ब दोन्ही` | `यापैकी नाही` (or `विधान अ बरोबर`, `विधान ब बरोबर`, `दोन्ही बरोबर`, `दोन्ही चूक`).',
    '   - Match-the-Pairs: Left column `अ, ब, क, ड`, Right column `i, ii, iii, iv` (or `1, 2, 3, 4`). Format options cleanly e.g. `अ-iii, ब-i, क-iv, ड-ii`.',
    '   - Negative stems (~12% overall, ~26% Polity, ~23% Geo): mix authentic traps like `खालीलपैकी अयोग्य विधान निवडा.`, `अचूक नसणारे विधान ओळखा.`, `चुकीची जोडी ओळखा.`',
    '2. OPTION SYMMETRY & DISTRACTOR QUALITY:',
    '   - Keep all 4 options similar in length (`maxLen / minLen <= 2.0` ideally; never make the correct option noticeably longer or more detailed than distractors!).',
    '   - Average lengths: stem ~14–40 words depending on type; direct options ~2–4 words; `statement_pick` sentence options ~7–12 words each.',
    '   - Adjacent distractors: perturb numbers/dates/articles by +-1 to +-5 or swap entity attributes (e.g., Reformer X + Newspaper Y) rather than absurd fillers.',
    '3. TERMINOLOGY & DIGITS:',
    '   - In Marathi stems/options, use crisp administrative Marathi (`अंमलबजावणी`, `तरतूद`, `निकष`, `अनुक्रमे`) + optional technical English gloss in parentheses (~17%, e.g., `राजकोषीय तूट (Fiscal Deficit)`).',
    '   - Always use Western ASCII digits (`0-9`) inside stems/options/dates (`1857`, `2025`, `कलम 112`, `10%`, `23 सप्टेंबर 2025`). NEVER include legacy paper tags.',
  ];

  for (const prof of uniqueProfiles) {
    const mixStr = Object.entries(prof.questionTypeMixPct)
      .map(([k, v]) => `${k}:${v}%`)
      .join(', ');
    lines.push(`\n[Subject Style — ${prof.subject}]`);
    lines.push(`  • Question-type mix target: ${mixStr} | Negative-stem target: ~${prof.negativeStemPct}% | Target stem length: ~${prof.avgStemWords} words`);
    lines.push(`  • High-weight paper topics: ${prof.topPaperWeightedTopics.join('; ')}`);
    for (const tip of prof.marathiStyleTips) lines.push(`  • ${tip}`);
  }

  return lines.join('\n');
}
