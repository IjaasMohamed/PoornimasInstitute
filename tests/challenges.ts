import assert from "node:assert/strict";
import { science, maths, labSets, type Challenge } from "../src/challenges.ts";

// An independent key, including calculations, for the four original sets.
const sharedStructures = [
  "Nucleus",
  "Chloroplast",
  "Permanent vacuole",
  "Cell wall",
  "Cell membrane",
  "Cytoplasm",
  "Mitochondrion",
];
const lowerPhysics = [
  "Closed switch",
  "Ammeter",
  "Voltmeter",
  "Copper wire",
  "Second lamp",
  "0.35 A",
  "4.5 V",
  0.8 - 0.3 + " A",
];
const calculatedResistance = [
  6 / 0.5,
  9 / 0.3,
  12 / 2,
  4 ** 2 / 8,
  (5 * 4) / 10,
  (3 ** 2 * 6) / 18,
  12 / 0.25,
  8 / (0.8 / 2),
];
const scienceKey = [
  [
    ...sharedStructures,
    "Nucleus",
    ...lowerPhysics,
    "Melting",
    "Evaporation",
    "Condensation",
    "Pure copper",
    "Carbon dioxide",
    "Mixture",
    "Electron",
    8,
  ],
  [
    ...sharedStructures,
    "Ribosome",
    ...calculatedResistance.map((r) => r + " Ω"),
    12 + 13,
    31 - 15,
    "+" + (11 - 10),
    "−2",
    "Isotopes",
    "2, 8, " + (13 - 10),
    20 * 0.75 + 22 * 0.25,
    8 - 7,
  ],
];
const mathsKey = [
  [
    "2(L + w)",
    "bh ÷ 2",
    "s²",
    "Lwh",
    "(a + b + c) ÷ 3",
    "bh",
    "6s²",
    "(a + b)h ÷ 2",
    (36 * 3) / 4,
    80 * 0.15,
    (40 * 3) / (3 + 5),
    (35 - 7) / 4,
    3 * 6 - 4,
    3 + 5 * 5,
    9 - -4 + " °C",
    "2p + 2q",
    180 - 38 - 72 + "°",
    9 * 7 + " cm²",
    44 / 4 + " cm",
    3 * 5 * 4 + " cm³",
    [2, 6, 7, 9, 14][2],
    21 - 7,
    "3/10",
    (1.75 * 1000).toLocaleString("en-GB") + " m",
  ],
  [
    "Δy ÷ Δx",
    "√(a² + b²)",
    "πr²h",
    "2πr",
    "Opposite ÷ hypotenuse",
    "AL",
    "m ÷ V",
    "y = mx + c",
    68 / 0.85 + " cm",
    "(x + 3)(x + 4)",
    (35 / 5 + 1) / 2,
    (19 + 2) / 3,
    "7n + 4",
    3 ** 3 + "a⁶",
    "7.2 × 10⁻⁴",
    Math.round((1 - 1.2 * 0.8) * 100) + "% decrease",
    (15 - 3) / (6 - 2),
    Math.hypot(8, 15) + " cm",
    3 ** 2 * 5 + "π cm³",
    360 / 15 + "°",
    "1/3",
    (5 * 12 + 24) / 6,
    54 / 6 + " g/cm³",
    (8 * 10) / 4 + " cm",
  ],
];
const prompts = new Set();
function verify(bank: Challenge[][], key: (string | number)[][]) {
  assert.equal(bank.length, 2);
  bank.forEach((stage, i) => {
    assert.equal(stage.length, 24);
    assert.deepEqual(
      stage.map((q) => q.answer),
      key[i].map(String),
    );
    for (const q of stage) {
      assert(!prompts.has(q.prompt));
      prompts.add(q.prompt);
      assert(q.why.trim().length > 12);
      assert(q.options.includes(q.answer));
      assert.equal(new Set(q.options).size, 3);
    }
  });
}
verify(science, scienceKey);
verify(maths, mathsKey);
assert.equal(labSets.length, 2);
assert.deepEqual(
  science[1].filter((q) => q.kind === "resistor").map((q) => q.supply),
  [6, 9, 12, 4, 5, 3, 12, 8],
);
for (const block of science)
  assert.equal(block.filter((q) => q.kind === "cell").length, 8);
for (const block of maths)
  assert.equal(block.filter((q) => q.kind === "formula").length, 8);
console.log(
  "Verified",
  prompts.size,
  "distinct Edexcel practice questions and keys across four subject/stage sets.",
);
