import assert from "node:assert/strict";
import {
  bank,
  slide,
  scramble,
  solved,
  neighbors,
  levels,
  labs,
} from "../src/quiz.ts";
import { letters, graphemes, shuffle } from "../src/data.ts";

assert.equal(letters.length, 24);
assert.equal(new Set(letters.map((c) => c.letter)).size, 24);
for (const card of letters) {
  assert(card.word.startsWith(card.letter));
  const pieces = graphemes(card.word);
  assert.equal(pieces.join(""), card.word);
  assert(pieces.every((tile) => !/^\p{M}/u.test(tile)));
  assert.deepEqual(shuffle(pieces).sort(), [...pieces].sort());
}

function arithmetic(expr: string) {
  const [x, op, y, op2, z] = expr.split(/ +/);
  if (x.startsWith("√")) return Math.sqrt(Number(x.slice(1)));
  if (x.endsWith("²")) return Number(x.slice(0, -1)) ** 2 - Number(y);
  if (x.endsWith("x")) return (Number(z) - Number(y)) / Number(x.slice(0, -1));
  if (x.endsWith("%")) return (Number(x.slice(0, -1)) * Number(y)) / 100;
  if (op2 === "×") return Number(x) + Number(y) * Number(z);
  if (op === "+") return Number(x) + Number(y);
  if (op === "−") return Number(x) - Number(y);
  if (op === "×") return Number(x) * Number(y);
  if (op === "÷") return Number(x) / Number(y);
  throw Error("Unexpected question " + expr);
}
for (const level of [0, 1, 2]) {
  for (const game of [0, 2, 3, 4]) {
    const questions = bank(game, level);
    assert.equal(questions.length, 24);
    const seen = new Set<string>();
    questions.forEach(({ prompt, sequence, choices, answers, why }, i) => {
      const key = [prompt, ...sequence, ...choices].join("|");
      assert(!seen.has(key), key);
      seen.add(key);
      assert(
        answers.length > 0 && answers.every((ans) => choices.includes(ans)),
      );
      assert(
        choices.length >= 3 && !key.includes("undefined") && why.length > 0,
      );
      if (!(game === 4 && level === 0))
        assert.equal(new Set(choices).size, choices.length);
      const result = answers[0];
      if (game === 0) {
        if (!level) {
          const p =
            sequence[0] === sequence[2] && sequence[1] === sequence[3] ? 2 : 3;
          assert.equal(result, sequence[5 - p]);
          assert.equal(sequence[4], sequence[4 - p]);
        } else {
          const [a, b, c, d] = sequence.map(Number);
          const mode = i % 4;
          const predicted =
            level === 1
              ? mode === 3
                ? d + 2 * (d - c)
                : d + (d - c)
              : mode % 2
                ? d * (d / c)
                : d + (d - c) + (c - b - (b - a));
          assert.equal(Number(result), predicted);
        }
      }
      if (game === 2) assert.equal(Number(result), arithmetic(sequence[0]));
      if (game === 3) {
        const sorted = choices.map(Number).sort((a, b) => a - b);
        if (prompt === "Biggest to smallest") sorted.reverse();
        assert.deepEqual(answers, sorted.map(String));
      }
      if (game === 4) {
        if (!level)
          assert.deepEqual(
            choices.filter(
              (x) => choices.indexOf(x) === choices.lastIndexOf(x),
            ),
            answers,
          );
        else {
          const factor = Number(prompt.match(/\d+/)?.[0]);
          assert.deepEqual(
            choices.filter((x) => Number(x) % factor !== 0),
            answers,
          );
        }
      }
    });
    console.log(levels[level], labs[game], seen.size, "verified");
  }
  for (let trial = 0; trial < 100; trial++) {
    let { board, history } = scramble(level);
    const n = level + 2;
    assert(!solved(board));
    assert.equal(new Set(board).size, n * n);
    for (const tile of history.reverse()) {
      const empty = board.indexOf(n * n - 1);
      assert.equal(
        Math.abs((tile % n) - (empty % n)) +
          Math.abs(Math.floor(tile / n) - Math.floor(empty / n)),
        1,
      );
      assert(neighbors(empty, n).includes(tile));
      assert.equal(slide(board, empty), board);
      board = slide(board, tile);
    }
    assert(solved(board));
  }
}
console.log(
  "Passed 24 word checks, 288 quiz checks and 300 reversible Sliding Lily shuffles.",
);
