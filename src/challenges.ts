// Original practice questions. The text and diagrams are independent of exam materials.
export type Kind =
  | "cell"
  | "series"
  | "parallel"
  | "resistor"
  | "matter"
  | "formula"
  | "number"
  | "geometry";
export type Challenge = {
  kind: Kind;
  prompt: string;
  answer: string;
  options: string[];
  why: string;
  supply?: number;
};
type Item = [string, string, string, string, string];
function pack(kind: Kind, rows: Item[]): Challenge[] {
  return rows.map(([prompt, answer, b, c, why]) => ({
    kind,
    prompt,
    answer,
    options: [answer, b, c],
    why,
  }));
}

// One shared illustration, with an animal cell for the final lower-stage label.
const cells = [
  pack("cell", [
    [
      "Name the round structure that directs the cell’s activities.",
      "Nucleus",
      "Cell wall",
      "Chloroplast",
      "The nucleus contains genetic information and controls cell activities.",
    ],
    [
      "Label the green oval that absorbs light for photosynthesis.",
      "Chloroplast",
      "Cytoplasm",
      "Mitochondrion",
      "Chlorophyll inside chloroplasts absorbs light.",
    ],
    [
      "Label the large space filled with cell sap.",
      "Permanent vacuole",
      "Cell wall",
      "Nucleus",
      "Water in the permanent vacuole helps a leaf cell stay firm.",
    ],
    [
      "Which part forms the stiff outer layer?",
      "Cell wall",
      "Cell membrane",
      "Cytoplasm",
      "The plant cell wall provides support.",
    ],
    [
      "Name the thin layer just inside the wall that controls what enters and leaves.",
      "Cell membrane",
      "Cell wall",
      "Nucleus",
      "The cell membrane lets some substances through more easily than others.",
    ],
    [
      "Label the jelly-like material surrounding the structures.",
      "Cytoplasm",
      "Chloroplast",
      "Permanent vacuole",
      "Many chemical reactions take place in the cytoplasm.",
    ],
    [
      "Which bean-shaped structure carries out aerobic respiration?",
      "Mitochondrion",
      "Chloroplast",
      "Cell membrane",
      "Mitochondria release energy through aerobic respiration.",
    ],
    [
      "Find the structure containing chromosomes in this animal cell.",
      "Nucleus",
      "Mitochondrion",
      "Cell wall",
      "A typical animal cell has a nucleus but no cell wall.",
    ],
  ]),
  pack("cell", [
    [
      "Which structure contains most of the DNA of this plant cell?",
      "Nucleus",
      "Ribosome",
      "Vacuole",
      "Most of the DNA is in chromosomes in the nucleus.",
    ],
    [
      "Where is light energy captured for making sugars?",
      "Chloroplast",
      "Mitochondrion",
      "Ribosome",
      "Chlorophyll in chloroplasts absorbs the light used in photosynthesis.",
    ],
    [
      "Which compartment expands as water enters and turgor increases?",
      "Permanent vacuole",
      "Nucleus",
      "Cell wall",
      "The vacuole swells as water enters the cell by osmosis.",
    ],
    [
      "Which cellulose structure resists the pressure of the cell contents?",
      "Cell wall",
      "Cell membrane",
      "Cytoplasm",
      "The strong cellulose wall helps prevent the cell bursting.",
    ],
    [
      "Identify the partially permeable barrier around the cytoplasm.",
      "Cell membrane",
      "Cell wall",
      "Nucleus",
      "Water can cross this barrier by osmosis.",
    ],
    [
      "Which material is the site of many enzyme-controlled reactions?",
      "Cytoplasm",
      "Cell wall",
      "Cell membrane",
      "The cytoplasm contains enzymes that catalyse many reactions.",
    ],
    [
      "Where is most ATP produced during aerobic respiration?",
      "Mitochondrion",
      "Ribosome",
      "Permanent vacuole",
      "Mitochondria are the main sites of aerobic ATP production.",
    ],
    [
      "Label a tiny dot where amino acids are joined to make proteins.",
      "Ribosome",
      "Nucleus",
      "Chloroplast",
      "Ribosomes are the sites of protein synthesis.",
    ],
  ]),
];
function part(kind: "series" | "parallel", item: Item) {
  return pack(kind, [item])[0];
}
const basicCircuits = [
  part("series", [
    "Complete the loop so that the lamp lights.",
    "Closed switch",
    "Open switch",
    "Air gap",
    "Closing the switch gives the current a complete path.",
  ]),
  part("series", [
    "Fit the meter that measures current through the lamp.",
    "Ammeter",
    "Voltmeter",
    "Open switch",
    "An ammeter goes in series and measures current in amperes.",
  ]),
  part("parallel", [
    "Measure the potential difference across the lamp.",
    "Voltmeter",
    "Second lamp",
    "Open switch",
    "A voltmeter connects across the lamp and reads in volts.",
  ]),
  part("series", [
    "Bridge the gap with a conductor to light the lamp.",
    "Copper wire",
    "Rubber strip",
    "Dry plastic",
    "In a copper wire, electrons can move through the metal.",
  ]),
  part("parallel", [
    "Choose a component so there are two separate paths that both produce light.",
    "Second lamp",
    "Voltmeter",
    "Open switch",
    "In parallel, each lamp has its own path between the same two junctions.",
  ]),
  part("series", [
    "The lamp takes 0.35 A. Fit the series ammeter showing the correct reading.",
    "0.35 A",
    "0.7 A",
    "0.175 A",
    "In a single loop the same current passes through each component.",
  ]),
  part("parallel", [
    "A lamp has 4.5 V across it. Fit the parallel voltmeter with the correct reading.",
    "4.5 V",
    "2.25 V",
    "9 V",
    "Parallel branches share the same potential difference.",
  ]),
  part("parallel", [
    "The supply delivers 0.8 A. The lamp takes 0.3 A. Fit the branch carrying the rest.",
    "0.5 A",
    "1.1 A",
    "0.3 A",
    "The two branch currents add up to 0.8 A, so the other branch takes 0.5 A.",
  ]),
];
const circuits: Challenge[][] = [
  basicCircuits,
  pack("resistor", [
    [
      "Fit a resistor to draw 0.5 A from a 6 V supply.",
      "12 Ω",
      "3 Ω",
      "6 Ω",
      "R = V ÷ I = 6 ÷ 0.5 = 12 Ω.",
    ],
    [
      "A 9 V supply should deliver 0.3 A. Choose the resistor.",
      "30 Ω",
      "3 Ω",
      "27 Ω",
      "9 ÷ 0.3 = 30 Ω.",
    ],
    [
      "Limit the current from 12 V to exactly 2 A.",
      "6 Ω",
      "24 Ω",
      "10 Ω",
      "12 V ÷ 2 A = 6 Ω.",
    ],
    [
      "Choose a resistor that transfers 8 W at 4 V.",
      "2 Ω",
      "4 Ω",
      "32 Ω",
      "I = P ÷ V = 2 A, so R = 4 ÷ 2 = 2 Ω.",
    ],
    [
      "A 5 V supply must transfer 10 C in 4 s. Which resistor fits?",
      "2 Ω",
      "8 Ω",
      "12.5 Ω",
      "I = Q ÷ t = 2.5 A. Divide 5 V by 2.5 A.",
    ],
    [
      "Choose a resistor that transfers 18 J in 6 s at 3 V.",
      "3 Ω",
      "6 Ω",
      "9 Ω",
      "P = 18 ÷ 6 = 3 W, so I = 1 A and R = 3 Ω.",
    ],
    [
      "At 12 V, which resistor draws exactly 250 mA?",
      "48 Ω",
      "3 Ω",
      "4.8 Ω",
      "250 mA is 0.25 A. Divide 12 by 0.25.",
    ],
    [
      "A 10 Ω resistor draws 0.8 A at 8 V. Replace it to halve the current.",
      "20 Ω",
      "5 Ω",
      "40 Ω",
      "At constant voltage, doubling resistance halves the current.",
    ],
  ]).map((q, i) => ({ ...q, supply: [6, 9, 12, 4, 5, 3, 12, 8][i] })),
];
const matter = [
  pack("matter", [
    [
      "A solid ice bead becomes a liquid drop. Name this change.",
      "Melting",
      "Condensation",
      "Freezing",
      "Melting changes a solid to a liquid.",
    ],
    [
      "What change takes liquid water from the surface of a puddle into the air?",
      "Evaporation",
      "Condensation",
      "Freezing",
      "Particles escape the liquid surface as water vapour.",
    ],
    [
      "Small drops form on the outside of a cold glass. What happened to the water vapour?",
      "Condensation",
      "Melting",
      "Evaporation",
      "Water vapour cooled and changed into liquid water.",
    ],
    [
      "Which sample contains just one type of atom?",
      "Pure copper",
      "Pure water",
      "Air",
      "Copper is an element. A copper sample contains copper atoms.",
    ],
    [
      "Which is a compound made of two different elements chemically joined?",
      "Carbon dioxide",
      "Oxygen gas",
      "A mixture of sand and salt",
      "Carbon and oxygen atoms are chemically bonded in carbon dioxide.",
    ],
    [
      "An air sample contains nitrogen and oxygen gases. How do we classify the sample?",
      "Mixture",
      "Element",
      "Single compound",
      "The gases are mixed together without being chemically bonded to one another.",
    ],
    [
      "Which particle has a negative electric charge?",
      "Electron",
      "Proton",
      "Neutron",
      "Electrons are negative, protons positive and neutrons neutral.",
    ],
    [
      "A neutral atom contains eight protons. How many electrons does it have?",
      "8",
      "4",
      "16",
      "The negative charges balance all eight positive charges.",
    ],
  ]),
  pack("matter", [
    [
      "An atom has 12 protons and 13 neutrons. Find its mass number.",
      "25",
      "12",
      "13",
      "Mass number counts protons and neutrons together.",
    ],
    [
      "An atom has mass number 31 and atomic number 15. How many neutrons are present?",
      "16",
      "15",
      "46",
      "Subtract the proton number from the mass number.",
    ],
    [
      "An ion has 11 protons and 10 electrons. Find its charge.",
      "+1",
      "−1",
      "+2",
      "There is one more positive charge than negative charge.",
    ],
    [
      "An atom gains two electrons. What is its new charge?",
      "−2",
      "+2",
      "0",
      "Each extra electron contributes one negative charge.",
    ],
    [
      "Two atoms both have 17 protons but different numbers of neutrons. What are they?",
      "Isotopes",
      "Different elements",
      "Positive ions",
      "Isotopes have the same atomic number and different mass numbers.",
    ],
    [
      "A neutral atom has atomic number 13. Choose its electron arrangement.",
      "2, 8, 3",
      "2, 7, 4",
      "2, 8, 2",
      "Thirteen electrons fill the first two shells with 2 and 8, leaving 3.",
    ],
    [
      "An element has 75% atoms of mass 20 and 25% of mass 22. Find the relative atomic mass.",
      "20.5",
      "21",
      "21.5",
      "The weighted mean is 0.75 × 20 + 0.25 × 22.",
    ],
    [
      "How many electrons does a neutral atom with the arrangement 2, 8, 7 need to gain for a full outer shell?",
      "1",
      "2",
      "7",
      "One more electron completes the outer set of eight.",
    ],
  ]),
];
export const science = cells.map((set, stage) => [
  ...set,
  ...circuits[stage],
  ...matter[stage],
]);
export const maths = [
  [
    ...pack("formula", [
      [
        "A rectangle has length L and width w. Match its perimeter.",
        "2(L + w)",
        "Lw",
        "L + w",
        "The two lengths and two widths add to 2L + 2w.",
      ],
      [
        "Match the area of a triangle with base b and perpendicular height h.",
        "bh ÷ 2",
        "bh",
        "2(b + h)",
        "Two identical triangles fit together to form a parallelogram of area bh.",
      ],
      [
        "A square tile has side s. Match its area.",
        "s²",
        "4s",
        "s³",
        "Multiply the side length by itself.",
      ],
      [
        "Match the volume of a cuboid with length L, width w and height h.",
        "Lwh",
        "Lw + h",
        "2(L + w + h)",
        "The base area Lw is multiplied by the height.",
      ],
      [
        "Which expression gives the mean of a, b and c?",
        "(a + b + c) ÷ 3",
        "a + b + c",
        "(a + b + c) ÷ 2",
        "Add the three values and divide by three.",
      ],
      [
        "A parallelogram has base b and perpendicular height h. Match its area.",
        "bh",
        "bh ÷ 2",
        "b + h",
        "Moving a triangular end forms a rectangle with the same base and height.",
      ],
      [
        "Match the surface area of a closed cube with side s.",
        "6s²",
        "s³",
        "4s²",
        "The cube has six square faces, each with area s².",
      ],
      [
        "A trapezium has parallel sides a and b, separated by height h. Match its area.",
        "(a + b)h ÷ 2",
        "(a + b)h",
        "abh",
        "Multiply the mean of the two parallel lengths by the height.",
      ],
    ]),
    ...pack("number", [
      [
        "There are 36 paper stars. How many are in three quarters of the set?",
        "27",
        "9",
        "24",
        "One quarter is 9. Three quarters is 3 × 9.",
      ],
      ["Find 15% of 80.", "12", "8", "16", "Add 10% of 80 to 5% of 80."],
      [
        "The ratio of blue to gold beads is 3 : 5. There are 40 beads. How many are blue?",
        "15",
        "25",
        "8",
        "There are eight parts of five beads each. Blue takes three parts.",
      ],
      [
        "Solve 4x + 7 = 35.",
        "7",
        "8",
        "28",
        "Subtract 7 and divide the remaining 28 by 4.",
      ],
      [
        "Evaluate 3n − 4 when n = 6.",
        "14",
        "18",
        "10",
        "Substitute 6 to get 3 × 6 − 4.",
      ],
      [
        "An arithmetic sequence starts 3, 8, 13. Find its sixth term.",
        "28",
        "23",
        "33",
        "Start at 3 and add 5 five times.",
      ],
      [
        "The temperature rises from −4 °C to 9 °C. Find the rise.",
        "13 °C",
        "5 °C",
        "−13 °C",
        "It rises 4 degrees to zero and 9 more after that.",
      ],
      [
        "Simplify 5p + 2q − 3p.",
        "2p + 2q",
        "4pq",
        "8p + 2q",
        "Collect the p terms and keep the q term.",
      ],
    ]),
    ...pack("geometry", [
      [
        "A triangle has angles 38° and 72°. Find the third angle.",
        "70°",
        "110°",
        "80°",
        "Angles in a triangle total 180°. Subtract 110°.",
      ],
      [
        "Find the area of a 9 cm by 7 cm rectangle.",
        "63 cm²",
        "32 cm²",
        "16 cm²",
        "Multiply 9 cm by 7 cm.",
      ],
      [
        "A square has perimeter 44 cm. How long is one side?",
        "11 cm",
        "22 cm",
        "4 cm",
        "Divide the perimeter by four equal sides.",
      ],
      [
        "A cuboid measures 3 cm by 5 cm by 4 cm. Find its volume.",
        "60 cm³",
        "12 cm³",
        "20 cm³",
        "Multiply all three lengths to find the volume.",
      ],
      [
        "Find the median of 7, 2, 14, 6 and 9.",
        "7",
        "6",
        "9",
        "In order the numbers are 2, 6, 7, 9 and 14. The middle number is 7.",
      ],
      [
        "Find the range of 11, 16, 7 and 21.",
        "14",
        "10",
        "28",
        "The highest value minus the lowest is 21 − 7.",
      ],
      [
        "A bag holds three red and seven blue counters. One is picked at random. Find the probability of red.",
        "3/10",
        "3/7",
        "7/10",
        "Three of the ten equally likely counters are red.",
      ],
      [
        "Convert 1.75 km to metres.",
        "1,750 m",
        "175 m",
        "17,500 m",
        "A kilometre is 1,000 metres. Multiply 1.75 by 1,000.",
      ],
    ]),
  ],
  [
    ...pack("formula", [
      [
        "Match the gradient for a line with vertical change Δy and non-zero horizontal change Δx.",
        "Δy ÷ Δx",
        "Δx ÷ Δy",
        "Δx + Δy",
        "Gradient is the vertical change per unit horizontal change.",
      ],
      [
        "A right-angled triangle has shorter sides a and b. Match the hypotenuse length.",
        "√(a² + b²)",
        "a² + b²",
        "√(a² − b²)",
        "By Pythagoras’ theorem the square of the hypotenuse is a² + b².",
      ],
      [
        "Match the volume of a cylinder with radius r and height h.",
        "πr²h",
        "2πrh",
        "πrh²",
        "Multiply the circular base area by the height.",
      ],
      [
        "Match the circumference of a circle of radius r.",
        "2πr",
        "πr²",
        "πr",
        "The circumference is π times the diameter.",
      ],
      [
        "In a right-angled triangle, match sin θ for an acute angle θ.",
        "Opposite ÷ hypotenuse",
        "Adjacent ÷ hypotenuse",
        "Opposite ÷ adjacent",
        "Sine compares the opposite side to the hypotenuse.",
      ],
      [
        "A prism has cross-sectional area A and length L perpendicular to that section. Match its volume.",
        "AL",
        "A + L",
        "AL ÷ 2",
        "Multiply the constant cross-sectional area by the length.",
      ],
      [
        "An object has mass m and volume V. Match its density.",
        "m ÷ V",
        "V ÷ m",
        "mV",
        "Density measures mass per unit volume.",
      ],
      [
        "A line has gradient m and y-intercept c. Match its equation.",
        "y = mx + c",
        "y = cx + m",
        "y = m(x − c)",
        "When x is zero, y is c. Each extra unit of x adds m to y.",
      ],
    ]),
    ...pack("number", [
      [
        "A length is 68 cm after a 15% reduction. Find its original length.",
        "80 cm",
        "78.2 cm",
        "57.8 cm",
        "The new length is 85% of the original. Divide 68 by 0.85.",
      ],
      [
        "Factorise x² + 7x + 12.",
        "(x + 3)(x + 4)",
        "(x + 2)(x + 6)",
        "(x − 3)(x − 4)",
        "The factors of 12 that add to 7 are 3 and 4.",
      ],
      [
        "Solve 5(2x − 1) = 35.",
        "4",
        "3",
        "7",
        "Divide by 5, add 1 and divide by 2.",
      ],
      [
        "If 2x + y = 19 and x − y = 2, find x.",
        "7",
        "5",
        "9",
        "Adding the equations gives 3x = 21.",
      ],
      [
        "An arithmetic sequence begins 11, 18, 25. Find its nth term, starting at n = 1.",
        "7n + 4",
        "7n + 11",
        "4n + 7",
        "The step is 7. To give 11 when n = 1, add 4.",
      ],
      [
        "Simplify (3a²)³.",
        "27a⁶",
        "9a⁵",
        "27a⁵",
        "Cube 3 and multiply the powers 2 and 3.",
      ],
      [
        "Write 0.00072 in standard form.",
        "7.2 × 10⁻⁴",
        "7.2 × 10⁴",
        "7.2 × 10⁻³",
        "The decimal point moves four places to the right to give 7.2.",
      ],
      [
        "A value rises by 20% and then falls by 20%. What is the overall change?",
        "4% decrease",
        "No change",
        "4% increase",
        "1.2 × 0.8 = 0.96, leaving 96% of the starting value.",
      ],
    ]),
    ...pack("geometry", [
      [
        "A line passes through (2, 3) and (6, 15). Find its gradient.",
        "3",
        "4",
        "12",
        "The rise is 12 and the run is 4. Divide 12 by 4.",
      ],
      [
        "A right-angled triangle has shorter sides of 8 cm and 15 cm. Find the hypotenuse.",
        "17 cm",
        "23 cm",
        "289 cm",
        "Take the square root of 8² + 15².",
      ],
      [
        "A cylinder has radius 3 cm and height 5 cm. Find its exact volume.",
        "45π cm³",
        "15π cm³",
        "30π cm³",
        "Multiply π × 3² by 5.",
      ],
      [
        "Find the exterior angle of a regular 15-sided polygon.",
        "24°",
        "12°",
        "156°",
        "The exterior angles total 360°. Divide by 15.",
      ],
      [
        "A fair six-sided die is rolled once. Find the probability of a score greater than 4.",
        "1/3",
        "2/3",
        "1/6",
        "Two of six outcomes, 5 and 6, are greater than 4.",
      ],
      [
        "Five measurements have mean 12. Add a sixth measurement of 24. Find the new mean.",
        "14",
        "18",
        "16",
        "The new total is 5 × 12 + 24 = 84. Divide by 6.",
      ],
      [
        "An object has mass 54 g and volume 6 cm³. Find its density.",
        "9 g/cm³",
        "324 g/cm³",
        "48 g/cm³",
        "Divide the mass by the volume.",
      ],
      [
        "A triangle has sides 4 cm, 6 cm and 8 cm. A similar triangle has shortest side 10 cm. Find its longest side.",
        "20 cm",
        "16 cm",
        "14 cm",
        "The scale factor is 10 ÷ 4 = 2.5. Multiply the longest side by 2.5.",
      ],
    ]),
  ],
];
export const labSets = [science, maths];
