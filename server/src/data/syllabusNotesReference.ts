/**
 * SERVER-ONLY private syllabus reference distilled directly from d:\MPSC\ notes,
 * 60+ Strategy PDF, Rayat Economics Fact Sheet, Day 01 Current Affairs, Articles PDF,
 * Biology Class Notes, and handwritten topic sheets.
 *
 * Used exclusively to ground new original practice paper generation and check
 * factual source metadata (sourceFile, sourcePage) without ever exposing coaching text.
 */

export interface SyllabusTopicFactEntry {
  subject: string;
  subSubject?: string;
  topic: string;
  weightPriority: 'high' | 'medium';
  targetIn100Q: string;
  sourceFile: string;
  sourcePage: string;
  keyFacts: string[];
}

export const SYLLABUS_REFERENCE_ENTRIES: SyllabusTopicFactEntry[] = [
  // ================= 1. HISTORY (10 Qs: Maharashtra 5 + India 5) =================
  {
    subject: 'History',
    subSubject: 'Maharashtra (5 Qs)',
    topic: 'Social Reformers of Maharashtra',
    weightPriority: 'high',
    targetIn100Q: '2-3 Qs',
    sourceFile: 'photo_2026-09-29_18-49-18.jpg / 60+ Strategy.pdf',
    sourcePage: 'Handwritten History Note #1 & Strategy p.25',
    keyFacts: [
      'Balshastri Jambhekar: Father of Marathi Journalism, Darpan (6 Jan 1832), Digdarshan (1840).',
      'Mahatma Jotirao Phule: First girls school (1848 Bhide Wada Pune), Satyashodhak Samaj (24 Sep 1873), Gulamgiri (1873), Shetkaryacha Asud.',
      'Maharshi Dhondo Keshav Karve: Vidhava Vivahottejak Mandali (1893), Hingne Anath Balikashram, SNDT Women University (1916).',
      'Rajarshi Shahu Maharaj: Kolhapur state reservation policy (1902), Free & Compulsory Primary Education (1917), patronage to Satyashodhak movement.',
      'Gopal Ganesh Agarkar: Co-founder Deccan Education Society (1884), Sudharak (1888), champion of rationalism & social reform over political primacy.',
      'Dr. B. R. Ambedkar: Bahishkrit Hitakarini Sabha (1924), Mahad Satyagraha (1927), Kalaram Temple entry, Mooknayak (1920), Bahishkrit Bharat (1927).',
      'Ramabai Ranade (Seva Sadan 1909), Gopal Krishna Gokhale (Servants of India Society 1905), V. R. Shinde (Depressed Classes Mission 1906).',
    ],
  },
  {
    subject: 'History',
    subSubject: 'Maharashtra + India (5+5 Qs)',
    topic: '1857 Revolt & Pre-1857 Uprisings',
    weightPriority: 'high',
    targetIn100Q: '1-2 Qs',
    sourceFile: 'photo_2026-09-29_18-49-18.jpg / 60+ Strategy.pdf',
    sourcePage: 'Handwritten History Note #2 & Strategy p.23',
    keyFacts: [
      'Pre-1857 MH uprisings: Ramoshi uprising under Umaji Naik (Purandar), Bhil uprisings in Khandesh, Koli revolts in Sahyadri, Gadkari revolt (1844 Kolhapur).',
      '1857 in Maharashtra: Satara conspiracy led by Rango Bapuji Gupte; Kolhapur (Chimasaheb / Ramji Shirsat); Peth Nashik (Bhagwantrao Nilkanthrao); Nargund (Babasaheb Bhave); Jamkhandi; Aurangabad.',
      'India 1857: Indigo Revolt (1859-60 Bengal peasants succeeded against European planters), Meerut/Delhi/Kanpur/Lucknow/Jhansi leaders vs British officers, GOI Act 1858 ended EIC rule.',
    ],
  },
  {
    subject: 'History',
    subSubject: 'Maharashtra + India',
    topic: 'Labor & Peasant Movements',
    weightPriority: 'high',
    targetIn100Q: '1-2 Qs',
    sourceFile: 'photo_2026-09-29_18-49-18.jpg / 60+ Strategy.pdf',
    sourcePage: 'Handwritten History Note #3 & Strategy p.22-23',
    keyFacts: [
      'Deccan Riots (May 1875 Supa/Supe, Pune district) -> Deccan Riots Commission -> Deccan Agriculturists Relief Act 1879.',
      'Narayan Meghaji Lokhande: Father of Indian Labor Movement, Bombay Mill Hands Association (1890), newspaper Deenbandhu (started with Krishnarao Bhalekar 1877).',
      'AITUC founded 31 Oct 1920 in Bombay; First President Lala Lajpat Rai; key early leaders N. M. Joshi, Joseph Baptista, Diwan Chaman Lal; 1920 Nagpur/Bombay sessions context.',
    ],
  },
  {
    subject: 'History',
    subSubject: 'Maharashtra + India',
    topic: 'Revolutionary Movements, Acts, INC & Newspapers',
    weightPriority: 'high',
    targetIn100Q: '4-5 Qs',
    sourceFile: 'photo_2026-09-29_18-49-18.jpg / 60+ Strategy.pdf',
    sourcePage: 'Handwritten History Notes #4-7 & Strategy p.24-25',
    keyFacts: [
      'Revolutionaries: Vasudev Balwant Phadke (1879), Chapekar Brothers (1897 Pune Rand), Abhinav Bharat (1904 Savarkar from Mitra Mela 1899), Nasik Conspiracy (1909 Anant Kanhere), Muzaffarpur bomb case (1908 Khudiram Bose & Prafulla Chaki), Anushilan Samiti, HRA/HSRA.',
      'British Acts: Regulating Act 1773, Charter Acts (1813/1833/1853), 1858, 1909 (Morley-Minto communal electorate), 1919 (Montagu-Chelmsford dyarchy + Hunter Commission), GOI Act 1935 (Provincial Autonomy & Federal Court).',
      'INC & Gandhi Era: 1885 Bombay (W.C. Bonnerjee), 1887 Madras (Badruddin Tyabji - 1st Muslim Pres), 1906 Calcutta, 1907 Surat Split, 1916 Lucknow Pact, 1929 Lahore (Purna Swaraj), 1931 Karachi, 1936 Faizpur (1st rural session in MH); Gandhi post-1915 (Champaran 1917, Kheda/Ahmedabad 1918), Quit India 1942 & Satara Pratisarkar (Krantisinha Nana Patil).',
      'Socio-religious & Newspapers: Brahmo Samaj (1828), Paramhansa Sabha (1849), Prarthana Samaj (1867 Atmaram Pandurang), Arya Samaj (1875); Kesari/Maratha, Sudharak, Prabodhankar/Muknayak/Deenmitra (Mukundrao Patil).',
    ],
  },

  // ================= 2. GEOGRAPHY (10 Qs: Maharashtra 5-6 + India 3-4) =================
  {
    subject: 'Geography',
    subSubject: 'Maharashtra (6 Qs)',
    topic: 'Maharashtra Drainage, Water Dividers & Physiography',
    weightPriority: 'high',
    targetIn100Q: '2-3 Qs',
    sourceFile: 'photo_2026-10-04_14-43-36.jpg / Geography Notes Appa Hatnure',
    sourcePage: 'Handwritten Geo Note #1-2 & Strategy p.20-21',
    keyFacts: [
      'Sahyadri is the major water divide. Alternating N->S mountain ranges & river valleys: Satpura -> Tapi -> Satmala-Ajanta -> Godavari -> Harishchandra-Balaghat -> Bhima -> Shambhu-Mahadeo -> Krishna.',
      'River lengths in MH: Godavari 668 km (49% area), Bhima 451 km (joins Krishna near Raichur Karnataka), Krishna 282 km, Tapi 208 km, Wardha 455 km, Wainganga 495 km, Narmada 54 km.',
      'Konkan coast 720 km, Estuaries (not deltas); Peaks descending order: Kalsubai (1646m) > Salher (1567m) > Mahabaleshwar (1438m) > Harishchandragad (1424m) > Saptashrungi (1416m) > Torna (1404m).',
      'Ghats N->S: Thal (Kasara) -> Malshej -> Bhor (Khandala) -> Kumbharli -> Amba -> Fonda -> Amboli.',
    ],
  },
  {
    subject: 'Geography',
    subSubject: 'Maharashtra + India',
    topic: 'Borders, Location, Districts & Census 2011 Demographics',
    weightPriority: 'high',
    targetIn100Q: '2-3 Qs',
    sourceFile: 'photo_2026-10-04_14-43-36.jpg / 60+ Strategy.pdf',
    sourcePage: 'Handwritten Geo Note #3,7,8 & Strategy p.19-21',
    keyFacts: [
      'Maharashtra area 3,07,713 sq km (9.36% of India, 3rd largest); lat 15°44′N to 22°06′N, lon 72°36′E to 80°54′E; E-W ~800 km, N-S ~720 km; 36 districts in 6 divisions (Konkan 7, Pune 5, Nashik 5, Chh. Sambhajinagar 8, Amravati 5, Nagpur 6).',
      'Bordering states: MP (8), Karnataka (7), Gujarat (4), Telangana (4), Chhattisgarh (2), Goa (1: Sindhudurg only).',
      '2011 Census MH: Population 11.237 crore (2nd), Density 365/sq km (India 382), Sex Ratio 929 (Child 894), Literacy 82.34%; negative decadal population growth in Ratnagiri (-4.86%) and Sindhudurg (-2.21%).',
    ],
  },
  {
    subject: 'Geography',
    subSubject: 'Maharashtra + India',
    topic: 'Climate (Köppen), Forests, Minerals, Agriculture & Transport',
    weightPriority: 'medium',
    targetIn100Q: '2-3 Qs',
    sourceFile: 'photo_2026-10-04_14-43-36.jpg / 60+ Strategy.pdf',
    sourcePage: 'Handwritten Geo Notes #4-6,9-10 & Strategy p.20-22',
    keyFacts: [
      'Koppen climate in MH: Amw (Konkan tropical monsoon), BShw (Rain-shadow plateau), Aw (Vidarbha & East Marathwada tropical savanna).',
      'Minerals share: Nagpur div 60% (Coal in Chandrapur/Nagpur/Yavatmal; Manganese in Bhandara/Nagpur; Surjagad Iron ore in Gadchiroli), Konkan 20% (Bauxite Kolhapur/Ratnagiri/Raigad; Redi iron ore).',
      'National Parks (6): Tadoba (1955), Pench (1975), Navegaon (1975), Sanjay Gandhi Borivali (1983), Gugamal (1985), Chandoli (2004). Bor is smallest Tiger Reserve in India.',
      'Agri Research Universities (4 Krishi Vidyapeeths): MPKV Rahuri, Dr. PDKV Akola, VNMKV Parbhani, Dr. BSKKV Dapoli.',
    ],
  },
  {
    subject: 'Geography',
    subSubject: 'India (3-4 Qs)',
    topic: 'India Physiography, Rivers & Resources',
    weightPriority: 'medium',
    targetIn100Q: '3-4 Qs',
    sourceFile: '60+ Strategy.pdf / Handwritten Geo Note',
    sourcePage: 'Strategy p.7, 19, 22',
    keyFacts: [
      'IST 82°30′E passes through 5 states (UP, MP, Chhattisgarh, Odisha, Andhra Pradesh); Tropic of Cancer passes through 8 states.',
      'Himalayan & Ladakh rivers: Shyok, Nubra, Zanskar; Yamuna right/left tributaries (Chambal, Betwa, Ken); West-flowing Narmada-Tapi rift valleys.',
    ],
  },

  // ================= 3. POLITY (15 Qs) =================
  {
    subject: 'Polity',
    topic: 'Panchayati Raj & Urban Local Bodies (Gram Prashasan)',
    weightPriority: 'high',
    targetIn100Q: '3 Qs',
    sourceFile: 'photo_2026-09-30_15-50-30.jpg / 60+ Strategy.pdf',
    sourcePage: 'Handwritten Polity Note #1 & Strategy p.15-16',
    keyFacts: [
      'Central committees: Balwantrai Mehta (1957, 3-tier), Ashok Mehta (1977, 2-tier), GVK Rao (1985), L.M. Singhvi (1986, constitutional status).',
      'Maharashtra committees: Vasantrao Naik (1960 -> ZP/PS Act 1961, strong ZP), L.N. Bongirwar (1970), Baburao Kale (1980), P.B. Patil (1984 -> direct Sarpanch / Gram Sabha).',
      '73rd Amendment (Art 243 to 243O, Schedule 11 - 29 subjects, State Election Comm 243K, State Finance Comm 243I); 74th Amendment (Art 243P to 243ZG, Schedule 12 - 18 subjects, DPC Art 243ZD).',
      'Maharashtra Village Panchayats Act 1958 & MH ZP and PS Act 1961; Gram Sabha financial year 1st meeting presided over as per statute, Gram Sevak acts as secretary.',
    ],
  },
  {
    subject: 'Polity',
    topic: 'Preamble, Union & Territory, Fundamental Rights, DPSP & Duties',
    weightPriority: 'high',
    targetIn100Q: '4-5 Qs',
    sourceFile: 'photo_2026-09-30_15-50-28.jpg / कलमे.pdf',
    sourcePage: 'Handwritten Polity #6-9 & कलमे p.1-6',
    keyFacts: [
      'Objectives Resolution (13 Dec 1946 Nehru -> adopted 22 Jan 1947); 42nd Amendment 1976 added Socialist, Secular, Integrity to Preamble; Kesavananda Bharati (1973) basic structure.',
      'Union & States (Art 1-4): SK Dhar (1948), JVP (1948), Fazl Ali SRC (1953 -> States Reorganisation Act 1956, 7th Amendment abolished Part B/C).',
      'Fundamental Rights (Art 12-35): Equality 14-18, Freedoms 19-22 (Right to Education 21A via 86th CAA 2002), Exploitation 23-24, Religion 25-28, Cultural/Educational 29-30, Writs Art 32 (SC) vs 226 (HC). 44th CAA 1978 moved Right to Property from Art 31 to Art 300A.',
      'DPSP (Art 36-51) & Duties (Part IVA Art 51A, Swaran Singh Committee, 10 added by 42nd CAA 1976, 11th Duty by 86th CAA 2002). Schedules 1-12 (esp. 7th Lists, 8th Languages 22, 11th/12th).',
    ],
  },
  {
    subject: 'Polity',
    topic: 'Governor, State Legislature, Judiciary & Crucial Articles',
    weightPriority: 'high',
    targetIn100Q: '4 Qs',
    sourceFile: 'photo_2026-09-30_15-50-30.jpg / कलमे.pdf',
    sourcePage: 'Handwritten Polity #2,3,10 & कलमे p.10-16',
    keyFacts: [
      'Governor (Art 153-167): Executive power Art 154, Pardoning Art 161 (unlike Art 72 cannot pardon death sentence or court-martial), Ordinance Art 213 vs Pres 123, Advocate General Art 165 vs Attorney General Art 76 (speaks in House without voting rights).',
      'State Legislature (Art 168-212): Legislative Council max 1/3rd of Assembly & min 40 (6 states: MH, UP, Bihar, Karnataka, AP, Telangana); Art 198 Money Bill only in Assembly, Council can delay max 14 days.',
      'Judiciary: High Court Art 214-228 (Court of Record Art 215, Writs Art 226, Supervisory Art 227), Supreme Court (Court of Record Art 129, Writs Art 32), Lokpal/Lokayukta (Maharashtra 1st state to pass Lokayukta Act 1971).',
    ],
  },
  {
    subject: 'Polity',
    topic: 'Constitutional & Non-Constitutional Bodies & Centre-State Relations',
    weightPriority: 'medium',
    targetIn100Q: '3-4 Qs',
    sourceFile: 'photo_2026-09-30_15-50-30.jpg / 60+ Strategy.pdf',
    sourcePage: 'Handwritten Polity #4-5 & Strategy p.17',
    keyFacts: [
      'Bodies: ECI (Art 324), UPSC/MPSC (Art 315-323), CAG (Art 148), Finance Commission (Art 280), GST Council (Art 279A); Non-constitutional: NITI Aayog (1 Jan 2015), NHRC (1993), CIC (RTI 2005), NCW (1992).',
      'Centre-State Relations: Legislative Art 245-255 (Art 249 RS resolution, Art 252 consent of 2+ states, Art 253 treaties), Sarkaria Commission (1983), Punchhi Commission (2007), Inter-State Council (Art 263), River Water Disputes (Art 262).',
    ],
  },

  // ================= 4. ECONOMICS (15 Qs) =================
  {
    subject: 'Economics',
    topic: 'Public Finance, Budget, FRBM, GST & Finance Commissions',
    weightPriority: 'high',
    targetIn100Q: '4-5 Qs',
    sourceFile: '5_6338972971247347056.pdf / 60+ Strategy.pdf',
    sourcePage: 'Rayat Economics p.5-9 & Strategy p.13',
    keyFacts: [
      'Deficits: Revenue Deficit = Rev Exp - Rev Receipts; Fiscal Deficit = Total Exp - (Rev Rec + Non-debt Capital Rec); Primary Deficit = Fiscal Deficit - Interest Payments.',
      'FRBM Act 2003 (in force 5 July 2004; MH 2005): N.K. Singh Review Committee (2016) recommended 2.5% FD and 38.7% Central debt-to-GDP by 2023-24; Kelkar Working Groups (2003, 2012).',
      'GST Council (Art 279A, Sep 2016, chaired by Union FM; first conceptualized by Vijay Kelkar Task Force 2004; 1st state Assam, MH 10th on 29 Aug 2016). GST 2.0 effective 22 Sep 2025: 5%, 18%, 40% rates (12% & 28% discontinued). Angel Tax abolished 1 Apr 2025.',
      '15th FC (NK Singh, 2021-26, 41% devolution, MH share 6.31%), 16th FC (31 Dec 2023, Chair Arvind Panagariya, 2026-31, report 1 Feb 2026, 41% share), MH 6th State FC (18 Feb 2025, Chair Dr. Nitin Kareer, 2026-31).',
      'Parliamentary Committees: PAC (1921, 22 members: 15 LS + 7 RS, CAG friend/philosopher), Estimates Committee (1950, 30 LS only), CoPU (1964, Krishna Menon comm, 22: 15+7).',
    ],
  },
  {
    subject: 'Economics',
    topic: 'Government Schemes (Union & Maharashtra)',
    weightPriority: 'high',
    targetIn100Q: '2-3 Qs',
    sourceFile: '60+ Strategy.pdf / Day 01 Current Affairs',
    sourcePage: 'Strategy p.9, 13 & Rayat Fact Sheet',
    keyFacts: [
      'Financial Inclusion & Youth: PM Jan Dhan Yojana (28 Aug 2014, Overdraft facility up to Rs 10,000, zero balance), Atal Innovation Mission (NITI Aayog), Startup India (2016), Make in India 2.0.',
      'Rural & Agriculture: MGNREGA (Act Sep 2005, launched 2 Feb 2006), TRYSEM (1979) merged into SGSY, PM Fasal Bima Yojana (2016), PM Matsya Sampada Yojana, Annasurksha Abhiyan, Beti Bachao Beti Padhao (22 Jan 2015 Panipat).',
    ],
  },
  {
    subject: 'Economics',
    topic: 'Poverty, Unemployment & Development Indices',
    weightPriority: 'high',
    targetIn100Q: '2-3 Qs',
    sourceFile: '5_6338972971247347056.pdf / 60+ Strategy.pdf',
    sourcePage: 'Rayat Economics p.3-4, 25-27 & Strategy p.13',
    keyFacts: [
      'Poverty Committees: Alagh Task Force (1977-79, 2400/2100 kcal), Lakdawala (1989-93, CPI-AL/CPI-IW), Tendulkar (2005-09, 2011-12 all-India 21.9%: Rural 25.7% Rs 816, Urban 13.7% Rs 1000, URP -> MRP, dropped calorie norm), Rangarajan (2012-14, 29.5%: Rural 30.9% Rs 972, Urban 26.4% Rs 1407, MMRP).',
      'HDI (1990 UNDP, 3 dimensions: Longevity, Education, GNI per capita): India 2025 HDR rank 130 (HDI value 0.685); MPI (2010 UNDP + OPHI, 10 indicators); GGGI (WEF, 2006); WHI (2012 UNSDSN, India 118 in 2025); GHI (Concern Worldwide + Welthungerhilfe, 2025 India rank 102, score 25.8).',
    ],
  },
  {
    subject: 'Economics',
    topic: 'Banking, RBI, National Income, Inflation, Agriculture, Industry & Population',
    weightPriority: 'high',
    targetIn100Q: '4-5 Qs',
    sourceFile: '5_6338972971247347056.pdf / 60+ Strategy.pdf',
    sourcePage: 'Rayat Economics p.1-2, 10-24 & Strategy p.14-15',
    keyFacts: [
      'National Income: Dadabhai Naoroji (1867-68 Rs 20 PCI), V.K.R.V. Rao (1931-32 Rs 62 scientific), NIC (4 Aug 1949, Chair P.C. Mahalanobis); CSO (May 1951) + NSSO (1950) merged into NSO (23 May 2019); GDP base year changed to 2022-23 from 27 Feb 2026 (Biswanath Goldar panel); 2024-25 GVA shares Agri ~16%, Ind ~29%, Services ~55%.',
      'Inflation indices: WPI (Jan 1942, 697 goods only, base 2011-12, Eco Adviser Office Commerce Ministry) vs CPI (base revised 2023-24; CPI-IW 1946 base 2016; CPI-AL/RL Labour Bureau revised July 2025).',
      'RBI & Banking: MPC (Art 45ZB inserted 2016-17, 6 members: 3 RBI + 3 Govt, quorum 4), Tools Quantitative (CRR, SLR direct; Repo, Reverse Repo, OMO, Bank Rate, MSF, SDF indirect) & Qualitative; Nationalization 19 July 1969 (14 banks >=50 cr, L.K. Jha Gov) & 15 Apr 1980 (6 banks >=200 cr, I.G. Patel Gov -> 12 PSBs now); RRBs (Narasimham WG 1975, 2 Oct 1975 5 RRBs, One State One RRB 1 May 2025); Narasimham I (1991) & II (1997-98); FERA 1973 -> FEMA 1999.',
      'Industry & Trade: 1948/1956 (Schedules A 17, B 12)/1969 (Dutt Comm MRTP)/1991 Industrial Policies -> Competition Act 2002 (Raghavan Comm, CCI); SIDBI (2 Apr 1990 Lucknow); ICAR (16 July 1929), NAFED (2 Oct 1958), FCI (14 Jan 1965); Population Policies 1976 & 2000 (Swaminathan Comm 1993-94, stabilization target shifted 2045 -> 2070); IMF & World Bank Bretton Woods Twins (27 Dec 1945).',
    ],
  },

  // ================= 5. GENERAL SCIENCE (15 Qs: Bio 9 [Zoo 4, Bot 3, Hygiene 2] + Chem 3 + Phy 3) =================
  {
    subject: 'General Science',
    subSubject: 'Zoology (4 Qs)',
    topic: 'Animal Classification (Phyla, Symmetry & Vertebrate Classes)',
    weightPriority: 'high',
    targetIn100Q: '4 Qs',
    sourceFile: 'photo_2026-10-02_19-09-55.jpg / BIOLOGY NOTES / 60+ Strategy.pdf',
    sourcePage: 'Handwritten Science #1 & Strategy p.26',
    keyFacts: [
      'Carl Linnaeus (1735 Systema Naturae binomial taxonomy), R.H. Whittaker (1969 Five Kingdom: Monera, Protista, Fungi, Plantae, Animalia).',
      'Animal Phyla: Coelenterata/Cnidaria (Radial symmetry - Hydra), Echinodermata (Radial symmetry - Starfish), Mollusca (Haemocyanin copper pigment, soft body, Malacology), Arthropoda (Chitin exoskeleton, largest phylum, Malpighian tubules), Annelida (Nephridia), Cyclostomata (Jawless vertebrates), Amphibia (3-chambered heart, external skin+lung+buccal respiration), Pisces vs Reptiles vs Mammalia (Platypus egg-laying mammal, Bat flying mammal).',
    ],
  },
  {
    subject: 'General Science',
    subSubject: 'Botany (3 Qs)',
    topic: 'Plant Kingdom, Plant Diseases, Nutrients & Nitrogen Fixation',
    weightPriority: 'high',
    targetIn100Q: '3 Qs',
    sourceFile: 'photo_2026-10-02_19-09-55.jpg / 60+ Strategy.pdf',
    sourcePage: 'Handwritten Science #2 & Strategy p.26',
    keyFacts: [
      'Plant divisions (Eichler): Cryptogams (Thallophyta - Algae Chlamydomonas/Spirogyra/Chlorella & Fungi Mycology; Bryophyta - "Amphibians of plant kingdom" Riccia/Funaria; Pteridophyta - vascular seedless Ferns/Nephrolepis) vs Phanerogams (Gymnosperms naked seeds Cycas/Pinus; Angiosperms Dicot/Monocot).',
      'Plant Diseases & Nutrition: Tikka disease (fungal Leaf Spot of groundnut), Bacterial/Viral/Fungal crop diseases; Macronutrients (C, H, O, N, P, K, Ca, Mg, S) vs Micronutrients (Zn, B, Fe, Mn, Cu, Mo, Cl); Nitrogen fixation (Rhizobium symbiotic, Azotobacter free-living, Nostoc/Anabaena BGA); Hormones (Auxin, Gibberellin, Cytokinin, Abscisic Acid stress/dormancy, Ethylene fruit ripening).',
    ],
  },
  {
    subject: 'General Science',
    subSubject: 'Hygiene & Human Anatomy (2 Qs)',
    topic: 'Human Organ Systems, Blood Groups, Vitamins & Pathogens',
    weightPriority: 'high',
    targetIn100Q: '2 Qs',
    sourceFile: 'photo_2026-10-02_19-09-55.jpg / FINAL Biology ENGLISH NOTES',
    sourcePage: 'Handwritten Science #3 & Strategy p.26',
    keyFacts: [
      'Circulatory system: William Harvey (1628), Human Heart 4 chambers, Pacemaker SA Node, WBC Basophils lowest % / Neutrophils highest %, RBC biconcave non-nucleated, Platelets clotting.',
      'Nervous & Excretory: Brain + Spinal Cord; Nephron functional unit of kidney; Pathogens & Vitamins: Malaria (Plasmodium/female Anopheles), TB/Typhoid (Bacteria), Polio/Hepatitis/AIDS (Virus), Vitamin A (Night blindness), B1 (Beriberi), C (Scurvy), D (Rickets), K (Clotting/Haemorrhage).',
    ],
  },
  {
    subject: 'General Science',
    subSubject: 'Chemistry (3 Qs)',
    topic: 'Matter Classification, Periodic Table, Atomic Structure, Bonding & Carbon',
    weightPriority: 'high',
    targetIn100Q: '3 Qs',
    sourceFile: 'photo_2026-10-02_19-09-55.jpg / 60+ Strategy.pdf',
    sourcePage: 'Handwritten Science Chemistry & Strategy p.27',
    keyFacts: [
      'Matter classification (Metals, Non-metals, Metalloids Si/Ge/As), Alloys (Brass Cu+Zn, Bronze Cu+Sn, Solder Pb+Sn), Periodic Table Modern (Henry Moseley 1913 atomic number Z; 18 groups, 7 periods).',
      'Subatomic particles (Proton Rutherford/Goldstein +1, Neutron Chadwick 1932 0, Electron J.J. Thomson -1), Ionic vs Covalent bonding, Isotopes (C-14 dating), Acids/Bases/Salts & pH scale.',
    ],
  },
  {
    subject: 'General Science',
    subSubject: 'Physics (3 Qs)',
    topic: 'EM Spectrum, Radioactivity, Sound, Atmosphere & Electricity',
    weightPriority: 'high',
    targetIn100Q: '3 Qs',
    sourceFile: 'photo_2026-10-02_19-09-55.jpg / 60+ Strategy.pdf',
    sourcePage: 'Handwritten Science Physics & Strategy p.10, 27',
    keyFacts: [
      'EM Waves (Radio -> Micro -> IR -> Visible -> UV -> X-rays [Rontgen] -> Gamma highest frequency), Radioactivity (Alpha 2He4, Beta e-, Gamma; Nuclear fission in U-235 reactor), Sound waves (Longitudinal mechanical, speed Solid > Liquid > Gas, no vacuum travel), Atmosphere layers (Troposphere weather, Stratosphere Ozone, Ionosphere radio waves), Electricity (Ohm V=IR, Series/Parallel equivalent R, Power P=VI, kWh = 3.6 x 10^6 J).',
    ],
  },

  // ================= 6. MATHS & REASONING (20 Qs: Arithmetic 10 + Reasoning 10) =================
  {
    subject: 'Math & Reasoning',
    subSubject: 'Arithmetic (10 Qs)',
    topic: 'Number System, Percentage, Profit-Loss, Ratio, Work-Time, Speed, SI-CI & Mensuration',
    weightPriority: 'high',
    targetIn100Q: '10 Qs',
    sourceFile: 'WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg / 60+ Strategy.pdf',
    sourcePage: 'Handwritten Maths 1-19 & Strategy p.29',
    keyFacts: [
      'Arithmetic 19 syllabus topics: Revision, Number System, Divisibility tests (3, 4, 8, 9, 11), Squares/Roots, BODMAS, Fractions, Surds/Indices, Formula-based math, LCM-HCF (Product = LCM x HCF), Time & Work, Average, Ratio & Proportion, Age Problems, Speed-Time-Distance & Trains (5/18 km/h->m/s), Percentage, Profit & Loss, Simple & Compound Interest, Statistics (Mean/Median/Mode) & Mensuration (Triangle/Circle/Cylinder).',
    ],
  },
  {
    subject: 'Math & Reasoning',
    subSubject: 'Reasoning (10 Qs)',
    topic: 'Series, Coding, Blood Relations, Directions, Ranking, Syllogism, Clock & Calendar',
    weightPriority: 'high',
    targetIn100Q: '10 Qs',
    sourceFile: 'WhatsApp Image 2026-11-30 at 4.01.04 PM.jpeg / 60+ Strategy.pdf',
    sourcePage: 'Handwritten Reasoning 1-13 & Strategy p.29',
    keyFacts: [
      'Reasoning 13 syllabus topics: Blood Relations, Venn Diagrams, Syllogism & Conclusion, Comparative Coding, Matrix/Letter Coding-Decoding, Seating Arrangement (Linear/Circular), Direction Sense (Pythagoras), Counting Figures (Triangles/Squares), Alphabet Series, Clock (angle |30H - 11/2 M|), Calendar (Odd days, leap century /400), Number Series & Missing Term Puzzles.',
    ],
  },

  // ================= 7. CURRENT AFFAIRS (15 Qs — Last 12-18 Months) =================
  {
    subject: 'Current Affairs',
    topic: 'Awards, Appointments, Obituaries, Sports, Schemes, Indices, Defence & Space',
    weightPriority: 'high',
    targetIn100Q: '15 Qs',
    sourceFile: '60+ Strategy.pdf / Day 01 - विस्तृत विश्लेषण (2).pdf',
    sourcePage: 'Strategy p.27-29 & Day 01 Analysis p.1-57',
    keyFacts: [
      'Strategy p.27-29 & Day 01 verified current topics (12-18 month window):',
      'International/Environmental/Defence: EU CBAM (transition Oct 2023-Dec 2025, definitive 1 Jan 2026, Carbon Leakage), Russia Oreshnik IRBM hypersonic (>Mach 5, MIRV), ICGS Samudra Pratap (pollution control vessel), Pinaka MBRL, Operation Sindoor, INS Surat, Axiom-4 / Shubhanshu Shukla, NASA-ISRO NISAR, ESA Proba-3, ISRO 100th launch.',
      'India & States: Goa 3rd district Kushavati (notified 31 Dec 2025: Dharbandora, Sanguem, Quepem, Canacona), 2026 Year of Networking & Data Centricity / Krushak Kalyan, 8th Pay Commission, New MSME Classification (2025), 56th GST Council, Shaktipeeth Mahamarg & Missing Link Mumbai-Pune.',
      'Awards/Sports/Appointments/Indices: Maharashtra Bhushan, Sahitya Akademi, Nobel/Booker/Ramon Magsaysay, Padma Awards 2025, Women Cricket WC 2025, T20 WC 2026, Chess FIDE/Arjun/Gukesh/Vaishali, First AI-assisted Anganwadi in Nagpur.',
    ],
  },
];

export function buildSyllabusContextPromptForTrack(subjects: string[]): string {
  const relevant = SYLLABUS_REFERENCE_ENTRIES.filter((e) =>
    subjects.some((s) => s.toLowerCase() === e.subject.toLowerCase())
  );
  if (!relevant.length) return '';
  return relevant
    .map(
      (entry) =>
        `[${entry.subject}${entry.subSubject ? ` — ${entry.subSubject}` : ''} | Topic: ${entry.topic} | Priority: ${entry.weightPriority} (${entry.targetIn100Q}) | Ref: ${entry.sourceFile} (${entry.sourcePage})]\n` +
        entry.keyFacts.map((f) => `  - ${f}`).join('\n')
    )
    .join('\n\n');
}
