import { shuffle } from "./data";
export const levels = ["Little Stars", "Grades 6–8", "Grades 9–11"];
export { labs } from "./data";
export type Question = {
  prompt: string;
  sequence: string[];
  answers: string[];
  choices: string[];
  why: string;
};
const number = (n: number) => String(+n.toFixed(3));
function question(
  prompt: string,
  sequence: string[],
  answer: string,
  options: string[],
  why: string,
): Question {
  const choices = [...new Set([answer, ...options])].slice(0, 4);
  return { prompt, sequence, answers: [answer], choices, why };
}
const calc = (n: number, expr: string, why: string) =>
  question(
    "Find the answer",
    [expr],
    number(n),
    [n + 1, n === 0 ? 2 : n - 1, n + 3].map(number),
    why,
  );
export function makeQuestion(game: number, l: number, i: number): Question {
  const n = i + 1,
    a = (i % 6) + 2,
    b = Math.floor(i / 6) + 2;
  if (game === 0) {
    if (!l) {
      const symbols = ["🌟", "🌙", "🪐", "🚀", "🌸", "☀️"];
      const [x, y, z] = [
        symbols[i % 6],
        symbols[(i + 1) % 6],
        symbols[(i + 2) % 6],
      ];
      const cycle = [
        [x, y],
        [x, x, y],
        [x, y, z],
        [x, y, y],
      ][Math.floor(i / 6)];
      return question(
        "What comes next?",
        Array.from({ length: 5 }, (_, k) => cycle[k % cycle.length]),
        cycle[5 % cycle.length],
        [x, y, z],
        "Repeat " + cycle.join(" "),
      );
    }
    const kind = i % 4;
    const seq = Array.from({ length: 5 }, (_, k) =>
      l === 1
        ? [n + k * b, 50 + n - k * a, n * (k + 1), n + 2 ** k][kind]
        : [n + k * k, n * 2 ** k, n + k * (k + 1), n * (-2) ** k][kind],
    );
    const why = (
      l === 1
        ? ["Add " + b, "Subtract " + a, "Add " + n, "Add 1, 2, 4, then 8"]
        : [
            "Add consecutive odd numbers",
            "Multiply by 2",
            "Add 2, 4, 6, then 8",
            "Multiply by −2",
          ]
    )[kind];
    const ans = seq[4];
    return question(
      "What comes next?",
      seq.slice(0, 4).map(String),
      String(ans),
      [ans + 2, ans - 1, ans + b + 1].map(String),
      why,
    );
  }
  if (game === 2) {
    if (!l) {
      if (i < 12)
        return calc(
          (i % 4) + Math.floor(i / 4) + 2,
          (i % 4) + 1 + " + " + (Math.floor(i / 4) + 1),
          "Count both groups together.",
        );
      return calc(
        a + b - 2 - b,
        a + b - 2 + " − " + b,
        "Count back " + b + " steps.",
      );
    }
    if (l === 1)
      return [
        () =>
          calc(
            a * b,
            a + " × " + b,
            "Add " + a + " a total of " + b + " times.",
          ),
        () => calc(a, a * b + " ÷ " + b, b + " × " + a + " = " + a * b),
        () =>
          calc(n + b * 3, n + " + " + b + " × 3", "Multiply first, then add."),
        () => calc(5 * n, "25% of " + 20 * n, "Divide by 4."),
      ][i % 4]();
    return [
      () =>
        calc(
          n,
          a + "x + " + b + " = " + (n * a + b) + "   ·   x = ?",
          "Subtract " + b + ", then divide by " + a + ".",
        ),
      () => calc(n * n - b, n + "² − " + b, "Square " + n + " first."),
      () => calc(n, "√" + n * n, n + " × " + n + " = " + n * n),
      () =>
        calc(n * 3, "15% of " + 20 * n, "Find 10% and add half that amount."),
    ][i % 4]();
  }
  if (game === 3) {
    const vals = !l
      ? [a - 1, a + b - 1, a + b + 1]
      : l === 1
        ? [-n, 0, n + b, 2 * n + b]
        : [-n / 10, 1 / n, 1 + n / 4, 0, n / 5];
    const order = vals.sort((x, y) => x - y).map(number);
    if (i % 2) order.reverse();
    return {
      prompt: i % 2 ? "Biggest to smallest" : "Smallest to biggest",
      choices: order,
      sequence: [],
      answers: order,
      why: order.join(" → "),
    };
  }
  if (!l) {
    const icons = ["🌞", "🌙", "⭐", "🐘", "🐇", "🌷", "🐢", "🦋"],
      x = icons[i % 8],
      y = icons[(i + 1 + Math.floor(i / 8)) % 8];
    return {
      prompt: "Find the different picture",
      sequence: [],
      answers: [y],
      choices: [x, x, y, x],
      why: "Look for " + y,
    };
  }
  const factor = l === 1 ? a : n + 2;
  const base = factor * b;
  return question(
    "Which is NOT a multiple of " + factor + "?",
    [],
    String(base + 1),
    [base, base + factor, base + 2 * factor].map(String),
    "Divide by " + factor + ". The odd one leaves 1.",
  );
}
export const bank = (g: number, l: number) =>
  Array.from({ length: 24 }, (_, i) => makeQuestion(g, l, i));
export function neighbors(empty: number, n: number) {
  return [empty - 1, empty + 1, empty - n, empty + n].filter(
    (k) =>
      k >= 0 &&
      k < n * n &&
      Math.abs(Math.floor(k / n) - Math.floor(empty / n)) +
        Math.abs((k % n) - (empty % n)) ===
        1,
  );
}
export const solved = (board: number[]) => board.every((v, i) => v === i);
export function slide(board: number[], tile: number) {
  const a = board.slice(),
    e = a.indexOf(a.length - 1);
  if (!neighbors(e, Math.sqrt(a.length)).includes(tile)) return board;
  [a[e], a[tile]] = [a[tile], a[e]];
  return a;
}
export function scramble(level: number) {
  const n = level + 2;
  let board = Array.from({ length: n * n }, (_, i) => i),
    last = -1;
  const history: number[] = [];
  for (let i = 0; i < [3, 11, 23][level] || solved(board); i++) {
    const empty = board.indexOf(n * n - 1),
      next = shuffle(neighbors(empty, n).filter((t) => t !== last))[0];
    history.push(empty);
    board = slide(board, next);
    last = empty;
  }
  return { board, history };
}
