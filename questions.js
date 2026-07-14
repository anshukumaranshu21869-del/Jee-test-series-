/* ============================================================
   JEEVerse Pro — Demo Question Bank & Test Bank
   Plain JS globals (no modules, no build step).
   Add more questions to QUESTION_BANK and more tests to
   TEST_BANK to extend the app — nothing else needs to change.
   ============================================================ */

const QUESTION_BANK = {
  physics: [
    {
      id: "p1", subject: "physics", chapter: "Kinematics", type: "mcq",
      marks: 4, negMarks: 1, difficulty: "Medium",
      question: "A particle moves in a straight line with initial velocity 10 m/s and uniform acceleration 2 m/s². The distance travelled in the 5th second is:",
      options: ["17 m", "18 m", "19 m", "20 m"], correctOption: 2,
      explanation: "Distance in nth second = u + (a/2)(2n−1) = 10 + 1×(9) = 19 m."
    },
    {
      id: "p2", subject: "physics", chapter: "Laws of Motion", type: "numerical",
      marks: 4, negMarks: 1, difficulty: "Easy",
      question: "A block of mass 2 kg rests on a frictionless surface. A horizontal force of 10 N is applied to it. Find the acceleration produced (in m/s²).",
      correctValue: 5, tolerance: 0.1,
      explanation: "a = F/m = 10/2 = 5 m/s²."
    },
    {
      id: "p3", subject: "physics", chapter: "Work, Energy & Power", type: "mcq",
      marks: 4, negMarks: 1, difficulty: "Easy",
      question: "A body of mass 1 kg falls freely from a height of 5 m. Its kinetic energy just before hitting the ground is (g = 10 m/s²):",
      options: ["25 J", "40 J", "50 J", "60 J"], correctOption: 2,
      explanation: "KE = mgh = 1×10×5 = 50 J (energy conservation, no air resistance)."
    },
    {
      id: "p4", subject: "physics", chapter: "Current Electricity", type: "mcq",
      marks: 4, negMarks: 1, difficulty: "Medium",
      question: "Three resistors of 2 Ω, 3 Ω and 5 Ω are connected in series with a 20 V battery. Find the current in the circuit.",
      options: ["1 A", "2 A", "4 A", "5 A"], correctOption: 1,
      explanation: "R_total = 2+3+5 = 10 Ω. I = V/R = 20/10 = 2 A."
    },
    {
      id: "p5", subject: "physics", chapter: "Dual Nature of Matter", type: "numerical",
      marks: 4, negMarks: 1, difficulty: "Hard",
      question: "An electron is accelerated through a potential difference of 100 V. Its de Broglie wavelength is nearest to __ × 10⁻¹⁰ m (enter the nearest integer).",
      correctValue: 1, tolerance: 0.5,
      explanation: "λ = 12.27/√V Å = 12.27/10 ≈ 1.23 Å ≈ 1 × 10⁻¹⁰ m (nearest integer)."
    }
  ],
  chemistry: [
    {
      id: "c1", subject: "chemistry", chapter: "Mole Concept", type: "mcq",
      marks: 4, negMarks: 1, difficulty: "Easy",
      question: "The number of moles of oxygen atoms present in 3.6 g of water (molar mass 18 g/mol) is:",
      options: ["0.1", "0.2", "0.3", "0.4"], correctOption: 1,
      explanation: "Moles of H₂O = 3.6/18 = 0.2. Each molecule has 1 O atom, so moles of O = 0.2."
    },
    {
      id: "c2", subject: "chemistry", chapter: "Periodic Table", type: "mcq",
      marks: 4, negMarks: 1, difficulty: "Medium",
      question: "Which of the following has the smallest atomic radius?",
      options: ["Na", "Mg", "Al", "Si"], correctOption: 3,
      explanation: "Across a period, effective nuclear charge increases and atomic radius decreases, so Si (rightmost) is smallest."
    },
    {
      id: "c3", subject: "chemistry", chapter: "Thermodynamics", type: "numerical",
      marks: 4, negMarks: 1, difficulty: "Hard",
      question: "For a reaction, ΔH = −150 kJ/mol and ΔS = −100 J/K/mol at 300 K. Calculate ΔG (in kJ/mol).",
      correctValue: -120, tolerance: 1,
      explanation: "ΔG = ΔH − TΔS = −150 − 300×(−0.1) = −150 + 30 = −120 kJ/mol."
    },
    {
      id: "c4", subject: "chemistry", chapter: "Chemical Bonding", type: "mcq",
      marks: 4, negMarks: 1, difficulty: "Easy",
      question: "The hybridization of the carbon atom in CH₄ is:",
      options: ["sp", "sp²", "sp³", "sp³d"], correctOption: 2,
      explanation: "Carbon forms 4 sigma bonds with no lone pairs, giving sp³ hybridization (tetrahedral)."
    },
    {
      id: "c5", subject: "chemistry", chapter: "Chemical Equilibrium", type: "mcq",
      marks: 4, negMarks: 1, difficulty: "Medium",
      question: "For N₂ + 3H₂ ⇌ 2NH₃, if the concentration of N₂ is doubled at equilibrium (others constant), the reaction will:",
      options: ["Shift forward", "Shift backward", "Show no effect", "Cannot be determined"], correctOption: 0,
      explanation: "By Le Chatelier's principle, increasing a reactant shifts equilibrium toward the products (forward)."
    }
  ],
  maths: [
    {
      id: "m1", subject: "maths", chapter: "Quadratic Equations", type: "mcq",
      marks: 4, negMarks: 1, difficulty: "Easy",
      question: "If α and β are roots of x² − 5x + 6 = 0, then α² + β² equals:",
      options: ["11", "12", "13", "14"], correctOption: 2,
      explanation: "α+β=5, αβ=6. α²+β² = (α+β)² − 2αβ = 25 − 12 = 13."
    },
    {
      id: "m2", subject: "maths", chapter: "Trigonometry", type: "numerical",
      marks: 4, negMarks: 1, difficulty: "Easy",
      question: "Find the value of sin²30° + cos²60°.",
      correctValue: 0.5, tolerance: 0.02,
      explanation: "sin30° = 0.5 → 0.25; cos60° = 0.5 → 0.25. Sum = 0.5."
    },
    {
      id: "m3", subject: "maths", chapter: "Limits & Derivatives", type: "mcq",
      marks: 4, negMarks: 1, difficulty: "Easy",
      question: "The value of lim(x→0) (sin x)/x is:",
      options: ["0", "1", "∞", "Undefined"], correctOption: 1,
      explanation: "This is a standard limit result: lim(x→0) sin(x)/x = 1."
    },
    {
      id: "m4", subject: "maths", chapter: "Differentiation", type: "mcq",
      marks: 4, negMarks: 1, difficulty: "Medium",
      question: "The derivative of x³ at x = 2 is:",
      options: ["8", "10", "12", "14"], correctOption: 2,
      explanation: "d/dx(x³) = 3x². At x=2, value = 3×4 = 12."
    },
    {
      id: "m5", subject: "maths", chapter: "Probability", type: "numerical",
      marks: 4, negMarks: 1, difficulty: "Medium",
      question: "A fair die is rolled once. Find the probability of getting a number greater than 4 (as a decimal, e.g. 0.33).",
      correctValue: 0.33, tolerance: 0.02,
      explanation: "Numbers greater than 4: {5,6} → 2 favourable outcomes out of 6 → 2/6 ≈ 0.33."
    }
  ]
};

/* Extendable test catalogue. To add a new mock test, push another
   object here — the app will pick it up automatically. */
const TEST_BANK = [
  {
    id: "full-mock-1", type: "full", section: "Full Syllabus Tests",
    title: "JEE Main Full Syllabus Mock Test — 01",
    description: "Covers Physics, Chemistry & Mathematics across all included chapters.",
    subjects: ["physics", "chemistry", "maths"], duration: 1500, difficulty: "Mixed"
  },
  {
    id: "phy-chapter-1", type: "chapter", section: "Chapter-wise Tests",
    title: "Physics — Chapter Practice Set",
    description: "Kinematics, Laws of Motion, Work-Energy-Power, Current Electricity, Dual Nature of Matter.",
    subjects: ["physics"], duration: 480, difficulty: "Medium"
  },
  {
    id: "chem-chapter-1", type: "chapter", section: "Chapter-wise Tests",
    title: "Chemistry — Chapter Practice Set",
    description: "Mole Concept, Periodic Table, Thermodynamics, Chemical Bonding, Chemical Equilibrium.",
    subjects: ["chemistry"], duration: 480, difficulty: "Medium"
  },
  {
    id: "maths-chapter-1", type: "chapter", section: "Chapter-wise Tests",
    title: "Mathematics — Chapter Practice Set",
    description: "Quadratic Equations, Trigonometry, Limits & Derivatives, Differentiation, Probability.",
    subjects: ["maths"], duration: 480, difficulty: "Medium"
  },
  {
    id: "pyp-2024", type: "pyp", section: "Previous Year Papers",
    title: "JEE Main 2024 — Practice Paper (Demo)",
    description: "A previous-year style paper covering Physics, Chemistry & Mathematics.",
    subjects: ["physics", "chemistry", "maths"], duration: 1200, difficulty: "Hard"
  }
];

/* ============================================================
   CHAPTER-WISE PYQ SYSTEM — 2019 to 2026
   Original demo data + scalable PYQ architecture
============================================================ */

const PYQ_BANK = [
  {
    id: "pyq-2024-phy-kin-001",
    year: 2024,
    session: "January",
    shift: "Demo Shift",
    subject: "physics",
    chapter: "Kinematics",
    type: "mcq",
    marks: 4,
    negMarks: 1,
    difficulty: "Medium",
    sourceType: "PYQ-style original demo",
    question:
      "A particle starts from rest and moves with uniform acceleration 2 m/s². The distance covered in the 4th second is:",
    options: ["5 m", "6 m", "7 m", "8 m"],
    correctOption: 2,
    explanation:
      "Distance in nth second is sₙ = u + (a/2)(2n−1). Here u = 0, a = 2, n = 4, so s₄ = 1×7 = 7 m."
  },
  {
    id: "pyq-2023-phy-nlm-001",
    year: 2023,
    session: "April",
    shift: "Demo Shift",
    subject: "physics",
    chapter: "Laws of Motion",
    type: "numerical",
    marks: 4,
    negMarks: 1,
    difficulty: "Easy",
    sourceType: "PYQ-style original demo",
    question:
      "A force of 24 N acts on a body of mass 6 kg. Find the acceleration in m/s².",
    correctValue: 4,
    tolerance: 0.01,
    explanation:
      "Using Newton's second law, F = ma. Therefore, a = F/m = 24/6 = 4 m/s²."
  },
  {
    id: "pyq-2022-phy-current-001",
    year: 2022,
    session: "June",
    shift: "Demo Shift",
    subject: "physics",
    chapter: "Current Electricity",
    type: "mcq",
    marks: 4,
    negMarks: 1,
    difficulty: "Medium",
    sourceType: "PYQ-style original demo",
    question:
      "Two resistors 6 Ω and 3 Ω are connected in parallel. Their equivalent resistance is:",
    options: ["2 Ω", "3 Ω", "6 Ω", "9 Ω"],
    correctOption: 0,
    explanation:
      "For parallel combination, 1/R = 1/6 + 1/3 = 1/6 + 2/6 = 3/6 = 1/2. Hence R = 2 Ω."
  },
  {
    id: "pyq-2021-chem-mole-001",
    year: 2021,
    session: "March",
    shift: "Demo Shift",
    subject: "chemistry",
    chapter: "Mole Concept",
    type: "mcq",
    marks: 4,
    negMarks: 1,
    difficulty: "Easy",
    sourceType: "PYQ-style original demo",
    question:
      "Number of moles present in 11 g of CO₂ is:",
    options: ["0.25 mol", "0.50 mol", "1.00 mol", "2.00 mol"],
    correctOption: 0,
    explanation:
      "Molar mass of CO₂ = 44 g/mol. Moles = given mass / molar mass = 11/44 = 0.25 mol."
  },
  {
    id: "pyq-2020-chem-bonding-001",
    year: 2020,
    session: "September",
    shift: "Demo Shift",
    subject: "chemistry",
    chapter: "Chemical Bonding",
    type: "mcq",
    marks: 4,
    negMarks: 1,
    difficulty: "Medium",
    sourceType: "PYQ-style original demo",
    question:
      "The shape of BF₃ molecule is:",
    options: ["Linear", "Trigonal planar", "Tetrahedral", "Trigonal pyramidal"],
    correctOption: 1,
    explanation:
      "BF₃ has three bond pairs around boron and no lone pair, so its shape is trigonal planar."
  },
  {
    id: "pyq-2019-chem-periodic-001",
    year: 2019,
    session: "January",
    shift: "Demo Shift",
    subject: "chemistry",
    chapter: "Periodic Table",
    type: "mcq",
    marks: 4,
    negMarks: 1,
    difficulty: "Easy",
    sourceType: "PYQ-style original demo",
    question:
      "Across a period from left to right, atomic radius generally:",
    options: ["Increases", "Decreases", "Remains same", "First increases then decreases"],
    correctOption: 1,
    explanation:
      "Across a period effective nuclear charge increases, so atomic radius generally decreases."
  },
  {
    id: "pyq-2025-maths-quad-001",
    year: 2025,
    session: "January",
    shift: "Demo Shift",
    subject: "maths",
    chapter: "Quadratic Equations",
    type: "mcq",
    marks: 4,
    negMarks: 1,
    difficulty: "Easy",
    sourceType: "PYQ-style original demo",
    question:
      "If roots of x² − 7x + 10 = 0 are α and β, then α + β equals:",
    options: ["5", "7", "10", "17"],
    correctOption: 1,
    explanation:
      "For ax² + bx + c = 0, sum of roots = −b/a. Here α + β = 7."
  },
  {
    id: "pyq-2024-maths-limits-001",
    year: 2024,
    session: "April",
    shift: "Demo Shift",
    subject: "maths",
    chapter: "Limits & Derivatives",
    type: "mcq",
    marks: 4,
    negMarks: 1,
    difficulty: "Easy",
    sourceType: "PYQ-style original demo",
    question:
      "The value of lim x→0 (tan x)/x is:",
    options: ["0", "1", "2", "Does not exist"],
    correctOption: 1,
    explanation:
      "This is a standard trigonometric limit. lim x→0 tan x / x = 1."
  },
  {
    id: "pyq-2026-maths-diff-001",
    year: 2026,
    session: "January",
    shift: "Demo Shift",
    subject: "maths",
    chapter: "Differentiation",
    type: "numerical",
    marks: 4,
    negMarks: 1,
    difficulty: "Medium",
    sourceType: "PYQ-style original demo",
    question:
      "If f(x) = x² + 3x, find f'(2).",
    correctValue: 7,
    tolerance: 0.01,
    explanation:
      "f'(x) = 2x + 3. At x = 2, f'(2) = 4 + 3 = 7."
  }
];

/* Add PYQ questions into main question bank */
PYQ_BANK.forEach((q) => {
  if (!QUESTION_BANK[q.subject]) QUESTION_BANK[q.subject] = [];
  const alreadyExists = QUESTION_BANK[q.subject].some((old) => old.id === q.id);
  if (!alreadyExists) QUESTION_BANK[q.subject].push(q);
});

/* Chapter-wise PYQ test cards */
const PYQ_TESTS = [
  {
    id: "pyq-phy-kinematics-2019-2026",
    type: "pyq-chapter",
    section: "Previous Year Papers",
    title: "PYQ 2019–2026: Physics — Kinematics",
    description: "Chapter-wise PYQ practice set for Kinematics from JEE Main 2019–2026 pattern.",
    subjects: ["physics"],
    chapter: "Kinematics",
    yearFrom: 2019,
    yearTo: 2026,
    duration: 900,
    difficulty: "PYQ"
  },
  {
    id: "pyq-phy-laws-2019-2026",
    type: "pyq-chapter",
    section: "Previous Year Papers",
    title: "PYQ 2019–2026: Physics — Laws of Motion",
    description: "Chapter-wise PYQ practice set for Laws of Motion.",
    subjects: ["physics"],
    chapter: "Laws of Motion",
    yearFrom: 2019,
    yearTo: 2026,
    duration: 900,
    difficulty: "PYQ"
  },
  {
    id: "pyq-phy-current-2019-2026",
    type: "pyq-chapter",
    section: "Previous Year Papers",
    title: "PYQ 2019–2026: Physics — Current Electricity",
    description: "Chapter-wise PYQ practice set for Current Electricity.",
    subjects: ["physics"],
    chapter: "Current Electricity",
    yearFrom: 2019,
    yearTo: 2026,
    duration: 900,
    difficulty: "PYQ"
  },
  {
    id: "pyq-chem-mole-2019-2026",
    type: "pyq-chapter",
    section: "Previous Year Papers",
    title: "PYQ 2019–2026: Chemistry — Mole Concept",
    description: "Chapter-wise PYQ practice set for Mole Concept.",
    subjects: ["chemistry"],
    chapter: "Mole Concept",
    yearFrom: 2019,
    yearTo: 2026,
    duration: 900,
    difficulty: "PYQ"
  },
  {
    id: "pyq-chem-bonding-2019-2026",
    type: "pyq-chapter",
    section: "Previous Year Papers",
    title: "PYQ 2019–2026: Chemistry — Chemical Bonding",
    description: "Chapter-wise PYQ practice set for Chemical Bonding.",
    subjects: ["chemistry"],
    chapter: "Chemical Bonding",
    yearFrom: 2019,
    yearTo: 2026,
    duration: 900,
    difficulty: "PYQ"
  },
  {
    id: "pyq-chem-periodic-2019-2026",
    type: "pyq-chapter",
    section: "Previous Year Papers",
    title: "PYQ 2019–2026: Chemistry — Periodic Table",
    description: "Chapter-wise PYQ practice set for Periodic Table.",
    subjects: ["chemistry"],
    chapter: "Periodic Table",
    yearFrom: 2019,
    yearTo: 2026,
    duration: 900,
    difficulty: "PYQ"
  },
  {
    id: "pyq-maths-quadratic-2019-2026",
    type: "pyq-chapter",
    section: "Previous Year Papers",
    title: "PYQ 2019–2026: Maths — Quadratic Equations",
    description: "Chapter-wise PYQ practice set for Quadratic Equations.",
    subjects: ["maths"],
    chapter: "Quadratic Equations",
    yearFrom: 2019,
    yearTo: 2026,
    duration: 900,
    difficulty: "PYQ"
  },
  {
    id: "pyq-maths-limits-2019-2026",
    type: "pyq-chapter",
    section: "Previous Year Papers",
    title: "PYQ 2019–2026: Maths — Limits & Derivatives",
    description: "Chapter-wise PYQ practice set for Limits & Derivatives.",
    subjects: ["maths"],
    chapter: "Limits & Derivatives",
    yearFrom: 2019,
    yearTo: 2026,
    duration: 900,
    difficulty: "PYQ"
  },
  {
    id: "pyq-maths-differentiation-2019-2026",
    type: "pyq-chapter",
    section: "Previous Year Papers",
    title: "PYQ 2019–2026: Maths — Differentiation",
    description: "Chapter-wise PYQ practice set for Differentiation.",
    subjects: ["maths"],
    chapter: "Differentiation",
    yearFrom: 2019,
    yearTo: 2026,
    duration: 900,
    difficulty: "PYQ"
  }
];

/* Push PYQ tests into TEST_BANK */
PYQ_TESTS.forEach((test) => {
  const alreadyExists = TEST_BANK.some((old) => old.id === test.id);
  if (!alreadyExists) TEST_BANK.push(test);
});

/* Updated smart question builder */
function buildFlatQuestions(test) {
  let questions = test.subjects.flatMap((s) => QUESTION_BANK[s] || []);

  if (test.type === "pyq-chapter") {
    questions = questions.filter((q) => {
      const sameChapter = q.chapter === test.chapter;
      const hasYear = typeof q.year === "number";
      const inYearRange =
    hasYear && q.year >= test.yearFrom && q.year <= test.yearTo;
      return sameChapter && inYearRange;
    });
  }

  return questions;
}
