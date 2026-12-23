# MPSC Combine & Rajyaseva Prelims — Quantitative Question Style Guide

> **Purpose:** Derived strictly from quantitative analysis of the private MPSC paper bank (`server/data/private/mpscPrivatePaperBank.json`) extracted from `/papers` (`d:\MPSC\TEST PAPER`), while keeping **10.5% (2 complete papers / 200 questions)** completely held out (`server/data/private/mpscHeldOutPaperBank.json`) for blind evaluation in Step 5.
> **Rule:** Papers in `/papers` are **never** shown to students or labeled `"PYQ"`. They inform **question architecture, phrasing, difficulty, distractor symmetry, and topic frequency** only; factual content for newly generated tests must be grounded in `/syllabus` (`d:\MPSC`), marking ungrounded facts `"needs_verification"`.

---

## 1. Private Paper Bank & Ingestion Summary

| Metric | Count / Share | Notes |
| --- | --- | --- |
| **Total PDF / Image Files Processed** | **34 files** (19 question papers, 18 answer keys, 513 PDF pages + 1 JPEG) | 0 unreadable text pages; all 19 papers recovered 100/100 questions (4 single-question gaps recovered in pass 2) |
| **Total Questions Extracted** | **1,900 MCQs** | 1,700 training bank (17 papers) + 200 strictly held-out (2 papers, **10.5%**) |
| **Verified Linked Answer Keys** | **1,598 / 1,700** training (94.0%) + **200 / 200** held-out (100%) | 102 training items marked `answer_unknown`: MPSC Rajyaseva 2017 (`___2017_.pdf`, 100 Qs, no key in PDF) + 2 cancelled blanks (`Rayat Test 08 Q.39` `#`, `Maharshi 12-05-2020 Q.7` blank) |
| **Training Cohorts (17 Papers, 1,700 Qs)** | Rayat Prabodhini Combine Pre 2020 (Tests 1–13, `1,300` Qs), Vidarbh IAS Geography (`100` Qs) & Economics (`100` Qs), Maharshi Latur Group-B 12/05/2020 (`100` Qs), MPSC Official Rajyaseva Pre 2017 Paper I (`100` Qs) | Text normalized to Unicode Marathi Devanagari; legacy font mojibake bypassed via multimodal vision OCR |
| **Held-Out Evaluation Set (2 Papers, 200 Qs)** | `rayat_2020_t14` (`100` Qs, Combine 2020) & `lokseva_2026_gc` (`100` Qs, Group-C 2026 Comprehensive Test 1 + WhatsApp key) | Strictly excluded from Step 2 statistics, Step 3 style examples, and Step 4 generator prompts |
| **Visual-Diagram / Caveat Flags** | **18 training Qs** (`1.1%`) + **2 held-out Qs** | Geometry/circle puzzles, dice/cube projections, Venn/map silhouettes (e.g., Rayat T01 Q33, T02 Q89–91, T04 Q83, T05 Q20/86/88, T07 Q81, T08 Q89/96/98/100, T09 Q71, T11 Q96–97, T12 Q55, Maharshi Q100, Rajyaseva 2017 Q20/30). Excluded from text-only style examples. Minor English spell typo on Rajyaseva 2017 Q61 noted. |

---

## 2. Subject Distribution & Syllabus Reconciliation (100-Q Full Paper Blueprint)

In the **13 full multi-subject Combine Prelims papers** (`1,300` questions, Rayat Tests 1–13), coaching papers allocate roughly 12–15 questions per subject, whereas the official **MPSC Combine Prelims Group B & C Blueprint** from `/syllabus` (`60+ Strategy.pdf` & handwritten topic notes) shifts weight toward Polity, Economy, General Science, and Maths & Reasoning:

| Subject | Real Coaching Full-Paper Avg (`n=1,300`) | All Training Pool Total (`n=1,700`) | Target Generator 100-Q Blueprint (From `/syllabus` Notes) | Subject Order in Combine Papers |
| --- | --- | --- | --- | --- |
| **History (MH + India)** | **15.5** (`15.5%`) | 219 (`12.9%`) | **10** (MH 5 + India 5) | Grouped 10–15 Q block |
| **Geography (MH + India)** | **15.2** (`15.2%`) | 323 (`19.0%`, incl. Vidarbh Geo 100) | **10** (MH 6 + India/World 4) | Grouped 10–15 Q block |
| **Polity** | **11.9** (`11.9%`) | 235 (`13.8%`, incl. Maharshi) | **15** | Grouped 10–15 Q block |
| **Economy** | **15.2** (`15.2%`) | 315 (`18.5%`, incl. Vidarbh Eco 100) | **15** | Grouped 10–15 Q block |
| **General Science** | **15.2** (`15.2%`) | 219 (`12.9%`) | **15** (Bio ~9 [Zoo 4, Bot 3, Health 2], Phy 3, Chem 3) | Grouped 15 Q block |
| **Current Affairs** | **12.4** (`12.4%`) | 183 (`10.8%`) | **15** (Last 12–18 months) | Grouped 10–15 Q block (often paired near CA/Polity/opening) |
| **Maths and Reasoning** | **14.7** (`14.7%`) | 206 (`12.1%`) | **20** (Arithmetic + Logical Reasoning) | Grouped **at end or mid-end block** (e.g., Q76–100 or Q86–100) |
| **Total** | **100.0** | **1,700** | **100** | Subject blocks stay contiguous inside papers |

---

## 3. Observed Topic Weightage Inside Each Subject (`n = 1,700` Training Bank)

Topic tags observed inside `/papers` strongly corroborate the high-frequency weightage list from `/syllabus`:

- **History (`n = 219`):** Social Reformers (`12.8%`, 28 Qs — Phule, Ambedkar, Shahu Maharaj, Agarkar, Karve, Ramabai), Freedom Struggle (`5.9%`, 13 Qs), Indian National Congress sessions (`4.1%`), Revolutionary Movements (`3.2%`), 1857 Revolt (`3.2%`), Peasant & Labour Movements (`1.8%`), Ancient/Medieval (`1.8%`), Education Commissions & Press (`2.8%`).
- **Geography (`n = 323`):** Maharashtra Physical & Regional Geography (`7.4%`, 24 Qs), Rivers & Drainage Basins of Maharashtra (`6.2%`, 20 Qs combined), Climate & Monsoon (`4.7%`, 15 Qs), Administrative Divisions & Districts (`2.7%`, 9 Qs), Minerals & Energy (`3.1%`), Census 2011 (`2.8%`), Indian/Physical Geography & Soils (`3.4%`), Environment (`1.2%`).
- **Polity (`n = 235`):** Fundamental Rights (`6.4%`, 15 Qs), Parliament & Parliamentary Committees (`5.5%`, 13 Qs), Making of Constitution / Constituent Assembly (`5.1%`, 12 Qs), Local Self-Government — Panchayat Raj 73rd/74th (`4.3%`, 10 Qs), President & Executive (`3.8%`, 9 Qs), Preamble (`3.4%`), Supreme Court & High Courts (`5.5%` combined), DPSP (`4.7%` combined), Governor & State Legislature (`5.1%` combined), Amendments (`2.1%`), Constitutional Bodies — ECI/Finance Commission/CAG (`3.9%`).
- **Economy (`n = 315`):** Banking & Monetary Policy / RBI (`8.3%` incl. financial institutions/committees), Five-Year Plans & NITI Aayog (`6.4%`, 20 Qs combined), Poverty & Unemployment (`6.9%`, 22 Qs combined), National Income / GDP / Budget / FRBM (`6.4%` combined), Inflation (`3.8%`), Government Schemes (`3.5%`), Public Finance & Taxation / GST (`3.2%`), Census/Demographics (`1.3%`), Industrial Policy & External Sector/WTO (`2.0%`). *(Combined with `/syllabus` Economics Fact Sheet focus: Tax/Public Finance + Banking + Poverty/Schemes carry highest priority.)*
- **General Science (`n = 219`):** Biology (~`45%` of science: Zoology/Taxonomy/Anatomy, Plant Kingdom/Botany, Human Diseases & Nutrition/Vitamins, Cell/Genetics), Physics (~`25%`: Optics/Lenses/Mirrors, Electricity/Ohm's law, Units/Measurements, Sound/Waves, Space/Defence tech), Chemistry (~`30%`: Periodic Table, Valency/Bonding, Acids-Bases-pH, Metals & Ores/Alloys, Carbon compounds, Radioactivity).
- **Maths and Reasoning (`n = 206`):** Coding-Decoding (`7.8%`), Arithmetic Word Problems — Averages, Profit & Loss, Ratio & Proportion, Time & Work, Percentage, Boats/Trains (`18.5%+`), Syllogism (`4.4%`), Number/Letter Series (`5.4%`), Seating Arrangement & Ranking (`4.8%`), Puzzles & Matrix (`3.9%`), Cube/Dice & Venn Diagrams (`3.8%`), Blood Relations (`1.9%`).
- **Current Affairs (`n = 183`):** Sports (`6.6%`), Awards & Honours (`12.0%` combined), Notable Personalities & Obituaries (`4.4%`), Books & Authors (`3.8%`), Appointments (`3.3%`), Government Schemes & Policies (`3.8%`), Reports & Indices (`3.2%`), International Summits/Organisations (`2.2%`), Defence Exercises & Science/Space (`2.2%`), Environment/Tiger Census (`1.1%`).

---

## 4. Question-Type Mix (Overall & Subject-by-Subject)

Overall mix across `1,700` training questions:

| Question Type | Structural Definition | Overall Count (`n=1,700`) | Overall Share | Avg Stem Words | Avg Opt Words / Chars |
| --- | --- | --- | --- | --- | --- |
| **`direct_factual`** | Direct stem asking a single concept/fact (`कोणत्या/कोणी/किती/कधी...`) | 625 | **36.8%** | 14.6 | 2.8w / 17.4c |
| **`multi_statement_abcd`** | 3–5 labeled statements (`अ, ब, क, ड, [इ]`) followed by option combinations (`फक्त अ, क` / `वरील सर्व`) | 260 | **15.3%** | 41.4 | 3.3w / 10.8c |
| **`multi_statement_ab`** | Paired 2 statements (`अ, ब`) with options `फक्त अ / फक्त ब / अ व ब दोन्ही / यापैकी नाही` | 178 | **10.5%** | 31.0 | 2.9w / 10.9c |
| **`math_reasoning`** | Quantitative calculation, series, coding, seating, blood relations, syllogism | 171 | **10.1%** | 38.4 | 2.2w / 8.6c |
| **`statement_pick`** | Prompt asks `योग्य/अयोग्य विधान निवडा` and the 4 options ARE 4 full-sentence claims | 152 | **8.9%** | 17.8 | **8.6w / 57.8c** |
| **`match_the_pairs`** | 2-column table (`अ, ब, क, ड` vs `i/I..iv/IV`) + permutation options | 126 | **7.4%** | 36.0 | 4.2w / 21.4c |
| **`fill_blank`** | `............` inline blank within factual sentence + 4 crisp noun options | 122 | **7.2%** | 12.2 | 2.3w / 14.6c |
| **`chronological_order`** | Arrange events, acts, rivers (N→S), peaks, or values in order | 52 | **3.1%** | 21.6 | 5.3w / 29.3c |
| **`odd_one_out` / `other`** | Odd-item elimination or assertion-reason (`A / R`) | 14 | **0.8%** | — | — |

### Per-Subject Question-Type Targets (%)

| Subject | `direct_factual` | `multi_statement_abcd` | `multi_statement_ab` | `statement_pick` | `match_the_pairs` | `fill_blank` | `chronological` | `math_reasoning` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **History** | 41.6% | **26.0%** | 5.0% | 5.9% | **11.9%** | 3.2% | 5.0% | — |
| **Geography** | 40.9% | 9.3% | 10.5% | **12.7%** | **12.7%** | 3.1% | **9.9%** | — |
| **Polity** | 27.2% | **26.8%** | 11.5% | **19.1%** | 8.5% | 3.4% | 1.3% | — |
| **Economy** | 42.2% | **24.1%** | 11.4% | 4.4% | 3.8% | **12.7%** | 1.3% | — |
| **General Science** | 32.0% | 4.6% | **27.4%** | 3.2% | 5.5% | **25.1%** | 0.9% | 1.4% |
| **Current Affairs** | **62.8%** | 9.8% | 4.9% | 12.6% | 8.2% | 1.1% | — | — |
| **Maths & Reasoning** | 9.7% | 2.9% | 0.5% | 4.4% | — | — | — | **81.6%** |

> **Critical Insight:** **Polity** has the lowest share of simple one-liners (`27.2%`) and highest share of multi-statement + `statement_pick` traps (`57.4%` combined!). **General Science** heavily favors 2-statement A/B conceptual pairs (`27.4%`) and direct blanks (`25.1%`). **Geography** uses `match_the_pairs` (`12.7%`) and North-to-South / ascending order (`9.9%`) far more than other subjects.

---

## 5. Marathi Wording Patterns & Phrasing Signatures

Across all `1,700` training items:

1. **Statement Block Convention (`31.6%` of all stems):**
   - Statements are always labeled lowercase Marathi vowels/consonants: **`अ)`**, **`ब)`**, **`क)`**, **`ड)`**, optionally **`इ)`** (with closing parenthesis `)` or dot `.`), NEVER Roman `I, II` on the left side when option keys are `1..4`.
   - When paired in `match_the_pairs`: Left column uses **`अ, ब, क, ड`**, Right column uses **`i, ii, iii, iv`** or **`I, II, III, IV`** or **`1, 2, 3, 4`**, with a clear column header grid (`अ  ब  क  ड`).
2. **Negative-Polarity Trap Stems (`12.2%` overall; highest in Polity `26.4%` & Geography `22.6%`):**
   - MPSC frequently switches polarity from correct to incorrect to test careful reading under time pressure:
     - `खालीलपैकी अयोग्य विधान निवडा.` / `खालीलपैकी अचूक नसणारे विधान ओळखा.`
     - `चुकीची जोडी ओळखा.` / `बरोबर नसलेले विधान कोणते?` / `असत्य विधान निवडा.`
   - Contrast with positive stems (`8.2%` explicit): `खालीलपैकी योग्य विधान/विधाने ओळखा.`, `अचूक विधान निवडा.`, `बरोबर पर्याय निवडा.`
3. **Standard Option Phrasing Templates:**
   - **2-Statement (`multi_statement_ab` — `10.7%` + `9.0%` phrasing):**
     - Variant A: `फक्त अ` | `फक्त ब` | `अ व ब दोन्ही` | `यापैकी नाही` (or `अ व ब दोन्हीही नाहीत`)
     - Variant B: `विधान अ बरोबर` | `विधान ब बरोबर` | `दोन्ही बरोबर` | `दोन्ही चूक`
   - **All/None Tail Anchors:**
     - `वरीलपैकी सर्व` / `वरील सर्व` appears in **`3.9%`** of questions overall — highest in **History (`16.9%`)**, Polity (`11.1%`), Economy (`11.1%`).
     - `वरीलपैकी एकही नाही` / `यापैकी नाही` appears in **`6.1%`** overall — highest in **General Science (`12.8%`)** and **Current Affairs (`11.5%`)**.
   - **How-Many-Correct (`how_many_correct`):** `0.0%` in the 2017–2023 training cohort (a newer post-2023 UPSC/MPSC pattern — keep rare at `0–2%` unless explicitly requested).
4. **Canonical Stem Archetypes:**
   - Direct attribute: `... खालीलपैकी कोणत्या ...?` / `... कोणी केली?` (`1.6%` person attribution, `3.3%` year `कोणत्या वर्षी`)
   - Match columns: `योग्य जोड्या लावा. (<विषय>)` + 2 columns (`<डावा स्तंभ> | <उजवा स्तंभ>`)
   - Inline blank: `............ मुळे ... होते.` (at start or mid-sentence, 10–14 words total)
   - Sequence/Chronology: `खालील घटनांचा / पर्वतरांगांचा योग्य कालानुक्रम / उत्तरेकडून दक्षिणेकडे क्रम लावा.`

---

## 6. Option Design, Distractor Engineering & Answer Spread

### A. Length & Symmetry Rules
- **Overall Stem Length:** Median `20` words, Mean `24.8` words (`P25 = 10`, `P75 = 34`, `P90 = 48`). Multi-statement items average `31–41` words; direct one-liners average `12–15` words.
- **Overall Option Length:** Median `3` words / `12` chars (`P75 = 4` words / `22` chars; `statement_pick` averages `8.6` words / `57.8` chars per option).
- **Intra-Question Symmetry:** Across all `1,700` items, the ratio `max(optionLength) / min(optionLength)` has **Median `1.50`**, **`P75 = 2.00`** (`avg = 1.80`). Never make the correct option noticeably longer or more detailed than its 3 distractors!

### B. MPSC Distractor Construction Patterns
1. **Adjacent Chronology / Numeric Perturbation:** Real date/article vs `±1` to `±5` neighbors (e.g., `कलम 12, 13` vs `कलम 13, 16` vs `कलम 12, 15` vs `कलम 13, 14` — notice shared boundary numbers across all 4 options so partial guessing fails!).
2. **Swapped Entity Attributes inside Statement Blocks:** Statement `अ` takes a true fact about Reformer X and swaps the book/year/place from Reformer Y (e.g., Prarthana Samaj vs Brahmo Samaj, or Savitri vs Kundalika river towns).
3. **Same-Category Plausible Neighbours:** 4 Marathi reformers from the same era, 4 tributaries in adjacent Maharashtra basins, or 4 alloys/vitamins with similar functions.
4. **Subset / Overlap Combinations in `multi_statement_abcd`:** Always build combinations with overlapping letters (e.g., `फक्त अ, ब`, `फक्त अ, क`, `फक्त अ, ब, क`, `वरील सर्व`) so eliminating 1 statement leaves at least 2 candidate options!

### C. Empirical Answer Position Spread (`n = 1,598` Verified Keys)
| Option | Count | Share |
| --- | --- | --- |
| **1 (A)** | 367 | `23.0%` |
| **2 (B)** | 460 | `28.8%` |
| **3 (C)** | 416 | `26.0%` |
| **4 (D)** | 355 | `22.2%` |

> **Generator Target:** While coaching tests skewed slightly toward B/C (`54.8%`), our Step 4 paper balancer enforces near-uniform distribution across a 100-Q paper (**22–28 each** for A, B, C, D, targeting `25%` each after option shuffling).

---

## 7. Difficulty Spread & Maths/Reasoning Rules

- **Observed Difficulty Distribution (`n = 1,700`):** **`15.5%` Easy** (`263`), **`67.1%` Medium** (`1,140`), **`17.5%` Hard** (`297`).
  - *Note:* Reconciling with `/syllabus` targets (`~30% Easy / 50% Medium / 20% Hard`), medium remains the dominant core (`50–65%`), with `15–20%` multi-condition hard analytical questions.
- **Maths and Reasoning (`n = 206`):**
  - `83.0%` (`171/206`) are **18+ word narrative word problems, puzzles, syllogisms, or coded rules** (average stem length `38.4` words) rather than bare arithmetic expressions.
  - `39.8%` (`82/206`) have crisp pure numeric/unit/ratio options (`avg 2.2` words / `8.6` chars — e.g., `960 रुपये`, `60 : 77 : 130`, `VIRU36`).
  - **11.7%** (`24/206`) in printed PDFs rely on visual grids/dice/Venn drawings — in text-only CBT generation, **avoid purely visual figure puzzles** and stick to solvable text-complete puzzles, series, coding, blood relations, direction, syllogism, seating, and quantitative arithmetic whose exact answer can be **verified programmatically in code**.

---

## 8. Language, Terminology & Formatting Rules

1. **Natural Formal Marathi (प्रमाण मराठी):** Questions are written in clean formal administrative/academic Marathi. Avoid literal English-to-Marathi machine-translation idioms (e.g., use `अंमलबजावणी`, `तरतूद`, `निकष`, `कलम`, `अनुक्रमे`, `अधोरेखित`).
2. **English Parentheticals (`17.3%` of questions):** Standard technical, economic, scientific, and modern terms frequently appear in English inside parentheses immediately after the Marathi term for clarity:
   - Examples observed in papers: `नवउद्यमींच्या (Start-up)`, `'अर्थसंकल्प' (Budget)`, `जनकशास्त्राचा जनक (Father of Genetics)`, `सामू (pH)`, `अम्लवर्षा (Acid Rain)`, `(Ores of Gold)`, `संयूजा (Valency)`, `राजकोषीय तूट (Fiscal Deficit)`.
   - Rule: In **Marathi mode**, full sentence grammar and all 4 options must be predominantly Devanagari (`>= 55–65%` Devanagari letters when excluding numbers/short proper nouns), permitting standard parenthetical English terms where natural.
3. **Number & Date Formatting (`36.6%` ASCII digits vs `0.1%` Devanagari digits in question text):**
   - Inside question stems and options, years, percentages, constitution articles, money, and maths values almost universally use **ASCII Western digits** (`1857`, `2019`, `कलम 112`, `10%`, `1056 रुपये`), even while question numbers or headers may look decorative. Keep ASCII digits (`0-9`) in generated Marathi stems/options for consistency and math calculation clarity.
   - Full dates follow Indian **`DD महिना YYYY`** phrasing in Marathi prose (`6 मार्च 2019`, `23 सप्टेंबर 2019`, `1 एप्रिल 2019`).

---

## 9. Cohort Evolution (Style Differences Across Papers & Years)

| Paper Cohort | Question Count | Avg Stem Words | Dominant Style Signature |
| --- | --- | --- | --- |
| **MPSC Official Rajyaseva 2017** | 100 | 24.9 | Balanced academic bilingual (`direct_factual` `36%`, `multi_statement_abcd` `21%`, high `match_the_pairs` **`16%`** & `fill_blank` **`15%`**) |
| **Rayat Combine Pre 2020 (Tests 1–13)** | 1,300 | 23.9 | Crisp Combine Pre pace (`direct_factual` `36.5%`, balanced `multi_statement_abcd` `11.8%` + `ab` `11.5%` + `statement_pick` `10.9%` + `math_reasoning` `11.8%`, `hard` `19.2%`) |
| **Maharshi Latur Group-B 2020** | 100 | **42.8** | Longest, heaviest multi-statement Combine Group-B style (`multi_statement_abcd` **`41.0%`**, Polity-deep analytical traps) |
| **Vidarbh IAS Combine 2022–23 (Geo & Eco)** | 200 | 21.2 | Crisp single-subject drill style (`direct_factual` **`48.5%`**, `multi_statement_abcd` `22.0%`, `easy` `19.5%`, lower hard traps `7.5%`) |

> **Generator Calibration:** Default Combine Group B & C Prelims generation targets the **Rayat Combine Pre + Official Rajyaseva analytical balance** (`22–28` avg words, ~`35–40%` direct/fill-blank, ~`35–45%` multi-statement/statement-pick, ~`7–10%` match-the-pairs, ~`20%` Maths & Reasoning), shifting toward slightly denser multi-statement ratios (`40%+`) when **Group B / Hard** difficulty is selected.
