import { dbAll, dbRun } from '../db/database.js';
import { validateMcqStructure } from '../services/questionValidator.js';

interface RepairPatch {
  id: string;
  topic?: string;
  questionEn?: string;
  questionMr?: string;
  optionsEn?: [string, string, string, string];
  optionsMr?: [string, string, string, string];
  explanationEn?: string;
  explanationMr?: string;
  source?: string;
}

const REPAIRS: RepairPatch[] = [
  // 1. History Match-the-Pairs (the exact question reported in screenshot + meta-leak topic)
  {
    id: 'qb-8d98e91b31f6474ae18c4466',
    topic: 'Social Reformers of Maharashtra',
    questionEn: [
      'Match the socio-religious reform organizations with their correct year of establishment:',
      '',
      'List-I (Organization)        List-II (Year)',
      'A. Prarthana Samaj           1. 1873',
      'B. Satyashodhak Samaj        2. 1897',
      'C. Arya Samaj                3. 1867',
      'D. Ramakrishna Mission       4. 1875',
    ].join('\n'),
    questionMr: [
      'खालील समाजसुधारकांच्या संस्थांना त्यांच्या योग्य स्थापनेच्या वर्षाशी जुळवा:',
      '',
      'गट-अ (संस्था)               गट-ब (स्थापना वर्ष)',
      'A. प्रार्थना समाज             1. १८७३',
      'B. सत्यशोधक समाज          2. १८९७',
      'C. आर्य समाज                3. १८६७',
      'D. रामकृष्ण मिशन             4. १८७५',
    ].join('\n'),
  },
  // 2. Geography Match-the-Pairs (Maharashtra Mountain Passes)
  {
    id: 'qb-6976c84d091e117fdd5cdab4',
    questionEn: [
      'Match the mountain passes of Maharashtra with the routes they connect:',
      '',
      'List-I (Pass / Ghat)         List-II (Route Connected)',
      'A. Thal Ghat                 1. Mumbai - Pune',
      'B. Bhor Ghat                 2. Mumbai - Nashik',
      'C. Kumbharli Ghat            3. Kolhapur - Sawantwadi',
      'D. Amboli Ghat               4. Karad - Chiplun',
    ].join('\n'),
    questionMr: [
      'महाराष्ट्रातील घाट व ते जोडणारे मार्ग यांच्या योग्य जोड्या जुळवा:',
      '',
      'गट-अ (घाट)                  गट-ब (जोडणारा मार्ग)',
      'A. थळ घाट                   1. मुंबई - पुणे',
      'B. भोर घाट                   2. मुंबई - नाशिक',
      'C. कुंभार्ली घाट              3. कोल्हापूर - सावंतवाडी',
      'D. आंबोली घाट                4. कराड - चिपळूण',
    ].join('\n'),
  },
  // 3. Economics Match-the-Pairs (Poverty Committees)
  {
    id: 'qb-57a4220f4aaed1f2f8edb3d9',
    questionEn: [
      'Match the Expert Groups/Committees on Poverty Estimation with their respective years of report submission:',
      '',
      'List-I (Committee)           List-II (Year)',
      'A. Y.K. Alagh Committee      1. 1993',
      'B. D.T. Lakdawala Committee  2. 1979',
      'C. Suresh Tendulkar Panel    3. 2014',
      'D. C. Rangarajan Panel       4. 2009',
    ].join('\n'),
    questionMr: [
      'गरिबी मोजमापाशी संबंधित तज्ञ गट/समिती यांच्या अहवालाच्या वर्षांशी योग्य जोड्या जुळवा:',
      '',
      'गट-अ (समिती)               गट-ब (अहवाल वर्ष)',
      'A. वाय. के. अलघ समिती        1. १९९३',
      'B. डी. टी. लकडावाला समिती     2. १९७९',
      'C. सुरेश तेंडुलकर समिती       3. २०१४',
      'D. सी. रंगराजन समिती          4. २००९',
    ].join('\n'),
  },
  // 4. General Science Match-the-Pairs (Plant Hormones)
  {
    id: 'qb-f848b92d19380257f92bb6b2',
    questionEn: [
      'Match the plant hormones with their primary physiological functions:',
      '',
      'List-I (Plant Hormone)       List-II (Primary Function)',
      'A. Auxin                     1. Cell division',
      'B. Gibberellin               2. Cell elongation',
      'C. Cytokinin                 3. Wilting & seed dormancy',
      'D. Abscisic Acid             4. Stem elongation & germination',
    ].join('\n'),
    questionMr: [
      'वनस्पती संहते (Plant Hormones) आणि त्यांची मुख्य कार्ये यांच्या जोड्या जुळवा:',
      '',
      'गट-अ (वनस्पती संप्रेरक)      गट-ब (मुख्य कार्य)',
      'A. ऑक्सिन                    1. पेशी विभाजन',
      'B. जिबरेलीन                  2. पेशींच्या लांबीत वाढ',
      'C. सायटोकिनीन                3. पानांची गळती व सुप्तावस्था',
      'D. अॅब्सिसिक आम्ल            4. खोडाची वाढ व बीजाचे अंकुरण',
    ].join('\n'),
  },
  // 5. Fix Cyrillic/Latin token bleed & typos + hesitation + PYQ source labels
  {
    id: 'qb-7bc1ada4ed343970d3fb9b88',
    optionsMr: ['तांबे आणि जस्त', 'तांबे आणि कथील', 'तांबे आणि निकेल', 'शिसे आणि कथील'],
  },
  {
    id: 'qb-4d1d81ebbf2fe581e2a70fc5',
    questionMr: "खालीलपैकी कोणी १८९० मध्ये भारतातील पहिली कामगार संघटना मानली जाणारी 'बॉम्बे मिलहँड्स असोसिएशन' स्थापन केली?",
    explanationMr:
      "भारतातील कामगार चळवळीचे आद्य प्रवर्तक नारायण मेघाजी लोखंडे यांनी १८९० मध्ये 'बॉम्बे मिलहँड्स असोसिएशन'ची स्थापना केली. कामगारांना रविवारी सुट्टी मिळवून देण्यात आणि त्यांचे सेवाशर्ती नियम सुधारण्यात त्यांचा मोलाचा वाटा होता.",
  },
  {
    id: 'qb-d1d6eddfff0cc5214933d35c',
    source: 'MPSC Official Syllabus Blueprint — Reasoning',
    questionMr: 'दुपारी ४ वाजून २० मिनिटांनी घड्याळाच्या तासाचा काटा व मिनिटाचा काटा यांच्यामध्ये किती अंशाचा लघुकोन होईल?',
  },
  {
    id: 'qb-130a7a0fc1453e4225fa270e',
    optionsMr: ['राजर्षी शाहू महाराज', 'सयाजीराव गायकवाड', 'महाराजा सयाजीराव तिसरे', 'महात्मा फुले'],
    explanationMr:
      'जुलै १९०२ मध्ये कोल्हापूरचे राजर्षी शाहू महाराजांनी संस्थानच्या प्रशासनात मागासवर्गीय व बहुजन समाजासाठी ५०% आरक्षणाची ऐतिहासिक घोषणा केली, जे भारतात सामाजिक न्यायाच्या दिशेने एक महत्त्वाचे पाऊल ठरले.',
  },
  {
    id: 'qb-671f6b315d1993931d2f487a',
    explanationEn:
      'Madhya Pradesh shares the longest state border with Maharashtra, touching 8 districts: Nandurbar, Dhule, Jalgaon, Buldhana, Amravati, Nagpur, Bhandara, and Gondia.',
  },
  {
    id: 'qb-d08b2d945d07725c157ea5ae',
    questionEn:
      'In an election between two candidates, 10% of the voters did not cast their votes. A candidate who got 55% of the valid votes won by a majority of 1,800 votes. What is the total number of enrolled voters?',
    questionMr:
      'दोन उमेदवारांमधील निवडणुकीत १०% मतदारांनी मतदान केले नाही. एकूण वैध मतांच्या ५५% मते मिळवून एक उमेदवार १,८०० मतांनी विजयी झाला, तर निवडणुकीतील एकूण मतदार किती?',
    explanationEn:
      'Let total voters = x. Valid votes = 90% of x = 0.9x. Winner secured 55% of valid votes and loser 45%. Margin = (55% - 45%) = 10% of 0.9x = 0.09x. Given 0.09x = 1800, so x = 20,000.',
    explanationMr:
      'समजा एकूण मतदार क आहेत. ९०% मतदारांनी मतदान केले म्हणजे वैध मते = ०.९ क. विजयी उमेदवाराला वैध मतांच्या ५५% व पराभूत उमेदवाराला ४५% मते मिळाली. फरक = १०% (वैध मतांच्या) = ०.१० × ०.९ क = ०.०९ क. दिले आहे ०.०९ क = १,८००, म्हणून एकूण मतदार क = २०,०००.',
  },
  {
    id: 'qb-893849c35fbfd80ae1080fca',
    explanationMr:
      'समजा सुरुवातीची खरेदी किंमत १०० क आणि विक्री किंमत १२० क आहे. नवीन खरेदी किंमत ९० क आणि नवीन विक्री किंमत ९० क च्या १२५% = ११२.५ क होते. विक्री किमतीतील फरक १२० क - ११२.५ क = ७.५ क = १२ रुपये. म्हणून क = १.६ आणि सुरुवातीची खरेदी किंमत = १०० × १.६ = १६० रुपये.',
  },
  {
    id: 'qb-522f6f60a3ede5c21aaf4da2',
    questionMr: 'सध्या अ आणि ब यांच्या वयाचे गुणोत्तर ५ : ७ आहे. ६ वर्षांनंतर त्यांच्या वयाचे गुणोत्तर ३ : ४ होईल, तर ब चे सध्याचे वय किती?',
    explanationMr:
      'समजा सद्य वये ५ क आणि ७ क आहेत. ६ वर्षांनंतर वये (५ क + ६) आणि (७ क + ६) होतील. (५ क + ६) / (७ क + ६) = ३ / ४ सोडवल्यास २० क + २४ = २१ क + १८, म्हणजे क = ६. म्हणून ब चे सद्य वय = ७ × ६ = ४२ वर्षे.',
  },
  {
    id: 'qb-7e50df60eedfde12087b3f0f',
    explanationMr:
      'चक्रवाढ व्याजाचे सूत्र: रास = मुद्दल × (१ + दर/१००)^मुदत. येथे मुद्दल = १०,०००, दर = १०%, मुदत = २ वर्षे. रास = १०००० × (११/१०) × (११/१०) = १०००० × (१२१/१००) = १२,१०० रुपये. म्हणून चक्रवाढ व्याज = १२,१०० - १०,००० = २,१०० रुपये.',
  },
  {
    id: 'qb-90ad342c73d360bfc1e9a9ea',
    questionMr:
      "अलीकडेच प्रशासकीय पुनर्रचनेद्वारे 'कुशावती' नावाचा तिसरा जिल्हा कोणत्या राज्यामध्ये अधिसूचित करण्यात आला आहे?",
    explanationMr:
      "गोवाने प्रशासकीय सुलभतेसाठी धारबांदोडा, सांगे, केपे आणि काणकोण तालुक्यांचा समावेश करून 'कुशावती' या नावाने आपला तिसरा जिल्हा अधिसूचित केला.",
  },
  {
    id: 'qb-463da653a44aaf9864e0f400',
    questionMr:
      'महाराष्ट्रातील खालील घाट उत्तरेकडून दक्षिणेकडे क्रमाने व्यवस्थित लावा:\nA. थळ घाट (कसारा)\nB. भोर घाट (खंडाळा)\nC. कुंभार्ली घाट\nD. आंबोली घाट',
  },
  {
    id: 'qb-6139ac18163591b2357c25c8',
    questionMr: 'धुण्याच्या सोड्याचे (सोडियम कार्बोनेट डेकाहायड्रेट) रासायनिक सूत्र काय आहे?',
    explanationMr:
      'धुण्याच्या सोड्याचे रासायनिक नाव सोडियम कार्बोनेट डेकाहायड्रेट असून त्याचे सूत्र Na2CO3·10H2O असे आहे. खाण्याच्या सोड्याचे सूत्र NaHCO3 आहे.',
  },
];

async function runRepair() {
  let fixedBankCount = 0;
  const patchMap = new Map(REPAIRS.map((p) => [p.id, p]));

  for (const patch of REPAIRS) {
    const sets: string[] = [];
    const vals: unknown[] = [];
    if (patch.topic !== undefined) {
      sets.push('topic = ?');
      vals.push(patch.topic);
    }
    if (patch.questionEn !== undefined) {
      sets.push('question_en = ?');
      vals.push(patch.questionEn);
    }
    if (patch.questionMr !== undefined) {
      sets.push('question_mr = ?');
      vals.push(patch.questionMr);
    }
    if (patch.optionsEn !== undefined) {
      sets.push('options_en_json = ?');
      vals.push(JSON.stringify(patch.optionsEn));
    }
    if (patch.optionsMr !== undefined) {
      sets.push('options_mr_json = ?');
      vals.push(JSON.stringify(patch.optionsMr));
    }
    if (patch.explanationEn !== undefined) {
      sets.push('explanation_en = ?');
      vals.push(patch.explanationEn);
    }
    if (patch.explanationMr !== undefined) {
      sets.push('explanation_mr = ?');
      vals.push(patch.explanationMr);
    }
    if (patch.source !== undefined) {
      sets.push('source = ?');
      vals.push(patch.source);
    }
    if (sets.length > 0) {
      vals.push(patch.id);
      const res = await dbRun(
        `UPDATE question_bank SET ${sets.join(', ')} WHERE id = ?`,
        vals
      );
      fixedBankCount += res.changes;
    }
  }

  // Also patch cached mock_tests.questions_json if any active cached test contains any repaired ID
  const cachedTests = await dbAll<{ id: string; questions_json: unknown }>(
    'SELECT id, questions_json FROM mock_tests'
  );
  let patchedTestsCount = 0;
  for (const mt of cachedTests) {
    const list =
      typeof mt.questions_json === 'string'
        ? (JSON.parse(mt.questions_json) as Record<string, unknown>[])
        : Array.isArray(mt.questions_json)
          ? (mt.questions_json as Record<string, unknown>[])
          : [];
    let touched = false;
    const updatedList = list.map((item) => {
      const qid = String(item.id || '');
      const patch = patchMap.get(qid);
      if (!patch) return item;
      touched = true;
      const next = { ...item };
      if (patch.topic !== undefined) next.topic = patch.topic;
      if (patch.source !== undefined) next.source = patch.source;
      const qObj = (next.question as { en?: string; mr?: string }) || {};
      next.question = {
        en: patch.questionEn ?? qObj.en ?? '',
        mr: patch.questionMr ?? qObj.mr ?? '',
      };
      const optObj = (next.options as { en?: string[]; mr?: string[] }) || {};
      if (patch.optionsEn || patch.optionsMr) {
        next.options = {
          en: patch.optionsEn ?? optObj.en ?? [],
          mr: patch.optionsMr ?? optObj.mr ?? [],
        };
      }
      const expObj = (next.explanation as { en?: string; mr?: string }) || {};
      if (patch.explanationEn || patch.explanationMr) {
        next.explanation = {
          en: patch.explanationEn ?? expObj.en ?? '',
          mr: patch.explanationMr ?? expObj.mr ?? '',
        };
      }
      return next;
    });
    if (touched) {
      await dbRun('UPDATE mock_tests SET questions_json = ? WHERE id = ?', [
        JSON.stringify(updatedList),
        mt.id,
      ]);
      patchedTestsCount += 1;
    }
  }

  // Re-audit all active question_bank rows using strict validateMcqStructure
  const allActive = await dbAll<{
    id: string;
    subject: string;
    topic: string;
    difficulty: string;
    question_type: string;
    question_en: string;
    question_mr: string;
    options_en_json: unknown;
    options_mr_json: unknown;
    correct_option_index: number;
    explanation_en: string;
    explanation_mr: string;
    source: string;
  }>('SELECT * FROM question_bank WHERE is_active = 1');

  const remainingBad: { id: string; subject: string; topic: string; reasons: string[] }[] = [];
  for (const r of allActive) {
    const optsEn =
      typeof r.options_en_json === 'string'
        ? JSON.parse(r.options_en_json)
        : (r.options_en_json as string[]);
    const optsMr =
      typeof r.options_mr_json === 'string'
        ? JSON.parse(r.options_mr_json)
        : (r.options_mr_json as string[]);
    const v = validateMcqStructure({
      id: r.id,
      subject: r.subject,
      topic: r.topic,
      difficulty: (r.difficulty || 'medium') as 'easy' | 'medium' | 'hard',
      questionType: r.question_type as never,
      question: { en: r.question_en || '', mr: r.question_mr || '' },
      options: { en: optsEn as [string, string, string, string], mr: optsMr as [string, string, string, string] },
      correctOptionIndex: r.correct_option_index as 0 | 1 | 2 | 3,
      explanation: { en: r.explanation_en || '', mr: r.explanation_mr || '' },
      source: r.source || 'MPSC',
    });
    if (!v.valid) {
      remainingBad.push({ id: r.id, subject: r.subject, topic: r.topic, reasons: v.reasons });
    }
  }

  console.log(
    JSON.stringify({
      fixedBankCount,
      patchedTestsCount,
      totalActive: allActive.length,
      remainingBadCount: remainingBad.length,
      remainingBad,
    }, null, 2)
  );
  process.exit(remainingBad.length > 0 ? 1 : 0);
}

void runRepair();
