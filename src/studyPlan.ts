// Proposed starting points for tuition. Schools set their own order and exam entries.
// Each focus pairs a topic on the subject card with a short lesson example.
type Focus = readonly [topic: string, example: string];
type GradePlan = {
  science: Focus;
  maths: Focus;
  lesson: readonly [learn: string, practise: string, discuss: string];
};

export const studyPlan: readonly GradePlan[] = [
  {
    science: [
      "Biology",
      "Compare a leaf cell with an animal cell. Label the nucleus, cell membrane and cytoplasm, then look for a cell wall and chloroplasts.",
    ],
    maths: [
      "Number",
      "Use fractions to share a quantity. Find one part first, then work out how many parts you need.",
    ],
    lesson: [
      "Fold a strip of paper into four equal parts. Each part is one quarter of the strip.",
      "A strip is 20 cm long. How long are three quarters of it?",
      "One quarter is 5 cm, so three quarters measure 15 cm. Show both steps and include the unit.",
    ],
  },
  {
    science: [
      "Chemistry",
      "Sketch particles in ice and liquid water. Explain what changes when ice melts and what stays the same.",
    ],
    maths: [
      "Geometry",
      "Measure a rectangle and compare its perimeter with its area. Explain why one answer uses centimetres and the other uses square centimetres.",
    ],
    lesson: [
      "In solid ice, water molecules vibrate around fixed positions. In liquid water they can move past one another.",
      "Draw the same six water molecules before and after melting. What should stay the same?",
      "Keep six water molecules in both diagrams. Explain the change in their arrangement and movement.",
    ],
  },
  {
    science: [
      "Physics",
      "Trace a complete circuit with a cell and a lamp. Compare a single loop with branches and work out where to place an ammeter.",
    ],
    maths: [
      "Algebra",
      "Describe a growing pattern with an expression. Substitute a term number, then work backwards to find a missing term number.",
    ],
    lesson: [
      "Current is the flow of charge. In a single loop there is only one path for the charge.",
      "An ammeter reads 0.3 A just before a lamp. Predict the current just after it.",
      "The second reading is also 0.3 A. Explain how the lamp transfers energy while the current stays the same around the loop.",
    ],
  },
  {
    science: [
      "Biology",
      "Link cell structures to their functions. Use differences in concentration to explain diffusion across a cell membrane.",
    ],
    maths: [
      "Number",
      "Compare prices using percentage change and ratios. Work backwards from a discounted price to find the original amount.",
    ],
    lesson: [
      "A 20% discount leaves 80% of the original price. Write 80% as a multiplier.",
      "A bag costs Rs 1,600 after the discount. What was the original price?",
      "Divide 1,600 by 0.8 to get Rs 2,000. Check by taking 20% off that price. Why would adding 20% to the sale price give a different result?",
    ],
  },
  {
    science: [
      "Chemistry",
      "Use atomic and mass numbers to count protons, neutrons and electrons. Explain what changes when an atom becomes an ion.",
    ],
    maths: [
      "Geometry",
      "Mark the hypotenuse on a right-angled triangle. Use Pythagoras’ theorem to find a missing side and check if its length makes sense.",
    ],
    lesson: [
      "The atomic number counts protons. The mass number counts protons and neutrons together.",
      "A neutral sodium atom has atomic number 11 and mass number 23. It loses one electron. Describe the ion.",
      "The ion has 11 protons, 12 neutrons and 10 electrons. Explain why its charge is +1 and why its mass number stays at 23.",
    ],
  },
  {
    science: [
      "Physics",
      "Read a circuit diagram and choose the right equation for current, resistance or power. Check the units in each step of a mixed paper question.",
    ],
    maths: [
      "Algebra",
      "Connect a straight-line graph to its equation. Practise finding gradients, substituting coordinates and explaining each step in a paper question.",
    ],
    lesson: [
      "Gradient measures the change in y divided by the change in x. Keep the points in the same order for both differences.",
      "A line passes through (1, 4) and (5, 12). Find its gradient and write its equation.",
      "The gradient is (12 − 4) ÷ (5 − 1) = 2. Substituting (1, 4) gives y = 2x + 2. Check the second point and explain how you found the intercept.",
    ],
  },
];

export const gcseApproach = {
  science:
    "Start with the Paper 1 topics shared by Double Award and separate Biology, Chemistry and Physics in the linear course.",
  maths:
    "Start with Mathematics A skills shared by both tiers. Then choose Foundation or Higher practice to match your school.",
};

export const schoolRoutes = [
  {
    name: "School science route",
    label: "Science at school",
    options: [
      "Separate sciences",
      "Science (Double Award)",
      "Science (Single Award)",
      "Another science route",
    ],
  },
  {
    name: "School maths route",
    label: "Mathematics at school",
    options: [
      "Mathematics A · tier unsure",
      "Mathematics A · Foundation",
      "Mathematics A · Higher",
      "Mathematics B",
      "Another maths route",
    ],
  },
];

// Public links follow the existing zero-based Grade 6-11 convention.
export function selectedGrade(params: URLSearchParams) {
  const requested = params.get("grade");
  if (requested !== null && /^[0-5]$/.test(requested)) return Number(requested);
  return params.get("stage") === "1" ? 3 : 0;
}
