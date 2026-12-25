/**
 * Pure, dependency-free Marathi Devanagari validation helpers shared by server
 * validators, shared fallback generators, and browser RPC/standalone clients.
 */

export const STANDARD_MPSC_TERMS_RE =
  /\b(?:RBI|SBI|NABARD|SEBI|GST|ISRO|NASA|ESA|UNESCO|UNICEF|WHO|IMF|WTO|OECD|BRICS|SAARC|ASEAN|COP\d*|CBAM|GDP|GNP|NNP|NDP|FRBM|MPC|CPI|WPI|MCLR|SLR|CRR|UPI|CBDT|CBIC|FDI|MSME|MSP|FCI|CACP|CCEA|MRP|MTHL|MGNREGA|PMJDY|NITI|EU|USA|UK|UN|SC|HC|ECI|UPSC|MPSC|CAG|DPSP|RTI|RTS|IPC|BNS|BNSS|BSA|CrPC|CPC|PSI|STI|ASO|AMVI|CSAT|DNA|RNA|mRNA|tRNA|rRNA|ATP|ADP|NADP|NADPH|RBC|WBC|AIDS|HIV|ELISA|PCR|RT-PCR|ECG|EEG|MRI|CT|LASER|RADAR|SONAR|TB|LED|UV|IR|FM|AM|AC|DC|SI|CI|LCM|HCF|BODMAS|BOD5|km\/?hr?|m\/?s|cm|mm|nm|μm|kg|mg|ml|kWh|MW|GW|Hz|kHz|MHz|dB|pH|cal|kcal|mol|atm|Ohm|km|sq\.?\s*km|CO2|CO|H2O|O2|O3|N2|H2|CH4|NH3|SO2|NO2|NaCl|HCl|H2SO4|HNO3|NaOH|KOH|CaCO3|NaHCO3|Na2CO3|CuSO4|Fe|Mg|Cu|Zn|Pb|Sn|Cr|Ni|Ca|Na|Cl|Ag|Au|Al|Hg|U-?235|ICGS|INS|IRBM|MIRV|AI|IT|ICT|EVM|VVPAT|NH-?\d+|SH-?\d+|Rs\.?|Cr)\b/g;

// Common English prose & General Science words (organisms, diseases, organs, processes)
// that MUST be written in Marathi Devanagari in Marathi mode.
export const COMMON_ENGLISH_PROSE_WORDS_RE =
  /\b(?:the|and|for|with|only|both|neither|none|all|from|which|what|who|whom|whose|when|where|why|how|was|were|are|is|been|have|has|had|into|under|above|below|most|more|less|between|among|following|statements|statement|correct|incorrect|true|false|option|options|select|choose|consider|identify|arrange|match|percentage|calculate|find|price|speed|train|work|days|years|river|constitution|article|amendment|committee|cell|tissue|organ|liver|kidney|heart|brain|lung|lungs|stomach|spleen|pancreas|skin|bone|blood|plasma|enzyme|hormone|vitamin|protein|carbohydrate|fat|starch|glucose|insulin|photosynthesis|respiration|digestion|excretion|transpiration|osmosis|diffusion|mitosis|meiosis|bacteria|virus|fungus|fungi|protozoa|algae|bryophyte|pteridophyte|gymnosperm|angiosperm|mammal|amphibian|reptile|malaria|typhoid|cholera|tuberculosis|dengue|diabetes|goitre|scurvy|rickets|beriberi|anaemia|anemia|amoeba|paramecium|earthworm|cockroach|frog|mosquito|nucleus|mitochondria|ribosome|chloroplast|lysosome|golgi|xylem|phloem|stomata|pollen|ovary|embryo|seed|root|stem|leaf|gravity|force|velocity|acceleration|momentum|energy|power|pressure|density|refraction|reflection|dispersion|resistance|current|voltage|acid|base|salt|metal|non-metal|isotope|isobar|valency|polymer|catalyst|oxidation|reduction|electrolysis|red|blue|green|yellow|white|black|zinc|silicon|copper|iron|carbon|nitrogen|oxygen|hydrogen|sulphur|sulfur|phosphorus|calcium|sodium|potassium|shells|mollusca|echinodermata|arthropoda|annelida|platyhelminthes|coelenterata|porifera|chordata|mammalia|aves|reptilia|pisces|atomic|mass|radial|symmetry|micronutrients|macronutrients|haemocyanin|hemocyanin|tikka|wbcs|rbcs)\b/i;

const PYQ_SOURCE_TAG_RE =
  /\[MPSC\s*PYQ[^\]]*\]|\((?:Rajyaseva|Group\s*[BC]|STI|PSI|ASO|Tech|Prelims|Mains)[^)]*\)/gi;

// Only permit genuine chemical formulas / SI units / standard acronyms in parentheses inside Marathi text,
// NEVER English biological/anatomical/process glosses like "(Atomic Mass)", "(Haemocyanin)", or "(WBCs)".
const ALLOWED_DEV_PAREN_RE =
  /\((?:[A-Z][a-z]?\d+(?:\s*[+,·•\-]\s*[A-Z0-9a-z·]+)*|[A-Z][a-z]?\d*(?:\s*[+,·•]\s*[A-Z][a-z]?\d*)+|pH(?:\s*[<>~≈=]\s*[0-9\u0966-\u096F.]+)?|DNA|RNA|mRNA|tRNA|rRNA|ATP|ADP|NADP|NADPH|RBI|SBI|NABARD|SEBI|GST|GDP|GNP|FRBM|CBAM|CAG|DPSP|MCLR|SLR|CRR|NITI|ISRO|NASA|WHO|UPSC|MPSC|SI|km\/?hr?|m\/?s|°?[CFK]|Ω|ρ|λ|μ|α|β|γ|10H2O|[0-9\u0966-\u096F]+(?:\.[0-9\u0966-\u096F]+)?\s*(?:%|kg|g|mg|ml|cm|mm|nm|m|km|s|Hz|kHz|MHz|kWh|MW|GW|dB|atm|Ohm|V|A|W|J|N|Pa|K|cal|kcal)?)\)/g;

// Multi-element chemical formulas containing digits, hydrate dots, or polyatomic ion groups (e.g. C6H12O6, Mg(OH)2, Ca(NO3)2, Na2CO3·10H2O)
const CHEMICAL_FORMULA_RE = /\b(?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\))+(?:\d+|[·•]\d*[A-Z][a-z]?\d*)\b/g;

/**
 * Rejects token-bleed glitches commonly seen in multilingual LLM outputs:
 * - Other Indic scripts leaking into Marathi (Kannada/Telugu/Tamil/Bengali)
 * - Georgian, Cyrillic, Arabic/Persian, Greek words, or CJK characters (e.g. "विचारთ", "विकраўंचे", "۱۲")
 * - Hindi postposition "में" leaking into Marathi ("मध्ये")
 * - Random Latin characters spliced inside or glued directly onto a Devanagari word
 */
export function hasCorruptedMarathiScript(text: string): boolean {
  const hindiLeak = /(?:^|[\s,(("'“])\u092E\u0947\u0902(?=$|[\s,.)"”?!])/;
  const foreignScript =
    /(?![\u0900-\u097F\uA8E0-\uA8FF\u1CD0-\u1CFF\u200C\u200DA-Za-zÀ-ÖØ-öø-ÿ])(?!(?<![A-Za-z\u0370-\u03FF])[μΩαβγλρ](?![A-Za-z\u0370-\u03FF]))\p{L}/u;
  const embeddedOrTrailingLowerLatin =
    /[\u0900-\u097F][A-Za-z]*[a-z][A-Za-z]*|[A-Za-z]+[\u0900-\u097F]/;
  return (
    hindiLeak.test(text) ||
    foreignScript.test(text) ||
    embeddedOrTrailingLowerLatin.test(text)
  );
}

/**
 * Strict Devanagari validator for Marathi questions, options, and explanations.
 * Allows only genuine SI units, chemical formulas, match-pair codes, numerals,
 * and standard abbreviations (DNA, RNA, pH, RBI, etc.). Rejects English organisms,
 * diseases, organs, biological/physical/chemical processes, parenthetical English glosses,
 * and raw English clauses.
 */
export function isMostlyDevanagariText(
  text: string,
  mode: 'stem_or_exp' | 'option'
): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (hasCorruptedMarathiScript(trimmed)) return false;
  if (PYQ_SOURCE_TAG_RE.test(trimmed)) {
    PYQ_SOURCE_TAG_RE.lastIndex = 0;
    return false;
  }
  PYQ_SOURCE_TAG_RE.lastIndex = 0;

  const hasAnyDevanagari = /[\u0900-\u097F]/.test(trimmed);
  let cleaned = trimmed
    .replace(/(?:^|\n)\s*(?:[A-Da-d1-4]|I{1,3}|IV)[.)]\s*/g, ' ')
    .replace(CHEMICAL_FORMULA_RE, ' ')
    .replace(STANDARD_MPSC_TERMS_RE, ' ');

  if (mode === 'option') {
    cleaned = cleaned.replace(
      /(?:^|[\s,(])(?:[1-4\u0967-\u096A]|[a-dA-D]|[अ-ड])\s*[-:]\s*(?:iv|i{1,3}|[1-4\u0967-\u096A]|[a-dA-D]|[अ-ड])(?=$|[\s,)])/gi,
      ' '
    );
  }

  if (hasAnyDevanagari) {
    cleaned = cleaned.replace(ALLOWED_DEV_PAREN_RE, ' ');
    // Strip uppercase Roman numerals (I, II, III, IV) before rejecting parenthetical English words
    const cleanedNoRoman = cleaned.replace(/\b(?:I{1,3}|IV)\b/g, ' ');
    if (/\([^)]*[A-Za-z]{2,}[^)]*\)/.test(cleanedNoRoman)) {
      return false;
    }
  }

  const devChars = (cleaned.match(/[\u0900-\u097F]/g) || []).length;
  const latinWords = cleaned.match(/[A-Za-z]{2,}/g) || [];
  const latinChars = latinWords.join('').length;

  if (COMMON_ENGLISH_PROSE_WORDS_RE.test(cleaned)) {
    return false;
  }

  const cleanedNoRoman = cleaned.replace(/\b(?:I{1,3}|IV)\b/g, ' ');
  if (/\b[A-Za-z]{3,}\s+[A-Za-z]{2,}\b/.test(cleanedNoRoman)) {
    return false;
  }

  if (mode === 'stem_or_exp') {
    if (devChars < 10) return false;
    const total = devChars + latinChars;
    return total > 0 && devChars / total >= 0.78;
  }

  if (devChars >= 2) {
    const total = devChars + latinChars;
    return total > 0 && devChars / total >= 0.72;
  }

  // Only numeric / unit / chemical formula / match-pair code / acronym allowed without Devanagari
  return latinWords.length === 0;
}

export function isValidMarathiOption(opt: string): boolean {
  return isMostlyDevanagariText(opt, 'option');
}

export function isStrictMarathiQuestion(q: {
  subject?: string;
  question?: { mr?: string };
  options?: { mr?: string[] };
  explanation?: { mr?: string };
}): boolean {
  if (/^english/i.test(String(q.subject || '').trim())) {
    return Boolean(q.question?.mr?.trim());
  }
  const qMr = String(q.question?.mr || '');
  const optsMr = Array.isArray(q.options?.mr) ? q.options.mr : [];
  if (!isMostlyDevanagariText(qMr, 'stem_or_exp')) return false;
  if (optsMr.length !== 4 || optsMr.some((o) => !isMostlyDevanagariText(String(o || ''), 'option'))) {
    return false;
  }
  const expMr = String(q.explanation?.mr || '').trim();
  if (expMr && !isMostlyDevanagariText(expMr, 'stem_or_exp')) {
    return false;
  }
  return true;
}
