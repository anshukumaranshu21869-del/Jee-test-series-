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

function buildFlatQuestions(test) {
  return test.subjects.flatMap((s) => QUESTION_BANK[s]);
}
