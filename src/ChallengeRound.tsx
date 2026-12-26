import { useState } from "react";
import { Power, CheckCircle2 } from "lucide-react";
import { shuffle } from "./data";
import { labSets, type Challenge } from "./challenges";

// Coordinates correspond to the centre of the labelled structure in the SVG.
const labels: Record<string, [number, number, string]> = {
  Nucleus: [80, 87, "large purple disc"],
  Chloroplast: [219, 38, "green oval with stacked lines"],
  "Permanent vacuole": [178, 93, "large pale blue compartment"],
  "Cell wall": [111, 13, "thick outer layer"],
  "Cell membrane": [144, 22, "thin inner boundary"],
  Cytoplasm: [248, 89, "pale background between the structures"],
  Mitochondrion: [123, 142, "orange bean with internal folds"],
  Ribosome: [74, 39, "small dot near the nucleus"],
};
function Cell({
  question: q,
  animal,
  done,
}: {
  question: Challenge;
  animal: boolean;
  done: boolean;
}) {
  const [x, y, description] = labels[q.answer];
  const lead = x < 140 ? x + 38 : x - 38;
  const text = done ? q.answer : "?";
  return (
    <svg
      className="cell-model"
      viewBox="0 0 320 210"
      role="img"
      aria-label={
        (animal ? "Animal" : "Plant") +
        " cell. The pointer marks the " +
        description +
        (done ? ". " + text : "")
      }
    >
      {animal ? (
        <ellipse
          cx="152"
          cy="88"
          rx="131"
          ry="77"
          fill="#e9e5ff"
          stroke="#6051a1"
          strokeWidth="3"
        />
      ) : (
        <>
          <rect
            x="32"
            y="12"
            width="256"
            height="151"
            rx="42"
            fill="#adf3e0"
            stroke="#268067"
            strokeWidth="8"
          />
          <rect
            x="42"
            y="22"
            width="236"
            height="131"
            rx="32"
            fill="#e0fff2"
            stroke="#18648d"
            strokeWidth="2.5"
          />
          <rect
            x="121"
            y="53"
            width="112"
            height="73"
            rx="30"
            fill="#b2e8fe"
            stroke="#428fca"
            strokeWidth="2"
          />
          <path
            d="M134 78q5-14 23-14"
            stroke="white"
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {[
            [219, 38],
            [238, 131],
            [80, 132],
            [132, 36],
          ].map(([a, b]) => (
            <g key={a} transform={"translate(" + a + " " + b + ")"}>
              <ellipse
                rx="18"
                ry="9"
                fill="#77dc89"
                stroke="#277448"
                strokeWidth="2"
              />
              <path
                stroke="#267443"
                strokeWidth="3"
                d="M-10 -4v8M-5 -4v8M0 -4v8M5 -4v8M10 -4v8"
              />
            </g>
          ))}
        </>
      )}
      <circle
        cx="80"
        cy="87"
        r="25"
        fill="#bba6fb"
        stroke="#6554ae"
        strokeWidth="2"
      />
      <circle cx="75" cy="80" r="9" fill="#7154c8" />
      {[
        [123, 142],
        [250, 64],
        ...(animal
          ? [
              [140, 42],
              [204, 120],
            ]
          : []),
      ].map(([a, b]) => (
        <g key={a} transform={"translate(" + a + " " + b + ") rotate(-12)"}>
          <path
            d="M-15 0 Q-10 -14 2 -8 C22 -9 18 8 9 8 Q-4 4 -9 8 Q-15 8 -15 0"
            fill="#ffbd78"
            stroke="#ac5519"
            strokeWidth="2"
          />
          <path
            d="M-10 0l5 -5 3 8 5 -8 2 8 5 -4"
            fill="none"
            stroke="#ab4c27"
            strokeWidth="2"
          />
        </g>
      ))}
      {[
        [74, 39],
        [82, 43],
        [87, 35],
        [113, 115],
        [106, 122],
        [203, 143],
        [169, 38],
        [179, 34],
        [263, 105],
        [254, 112],
      ].map(([a, b]) => (
        <circle key={a} cx={a} cy={b} r="2.8" fill="#20547a" />
      ))}
      <path
        d={"M" + x + " " + y + " L" + lead + " 174 H160 V187"}
        stroke="white"
        strokeWidth="5"
        fill="none"
      />
      <path
        d={"M" + x + " " + y + " L" + lead + " 174 H160 V187"}
        stroke="#5a34ab"
        strokeWidth="2.5"
        fill="none"
      />
      <circle
        cx={x}
        cy={y}
        r="6"
        fill="#5a27b6"
        stroke="white"
        strokeWidth="2"
      />
      <rect x="67" y="180" width="186" height="28" rx="14" fill="#41278a" />
      <text
        x="160"
        y="199"
        textAnchor="middle"
        fill="white"
        fontSize="14"
        fontWeight="600"
      >
        {text}
      </text>
    </svg>
  );
}
function Lamp({ y, on }: { y: number; on: boolean }) {
  return (
    <g transform={"translate(160 " + y + ")"} stroke="#283e75" strokeWidth="3">
      <circle r="17" fill={on ? "#ffde63" : "white"} />
      <path d="M-12 -12l24 24M12 -12l-24 24" fill="none" />
      {on && (
        <path
          d="M-12 -22l-5 -7 M0 -24v-9 M12 -22l5 -7"
          stroke="#a86f00"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}
function Circuit({ q, part, on }: { q: Challenge; part: string; on: boolean }) {
  const branch = q.kind === "parallel",
    resistor = q.kind === "resistor";
  const top = branch ? 20 : 45,
    bottom = 139,
    cy = 90;
  const wire = on ? "#11755d" : "#43557d";
  const slot = part || "?";
  const symbol = part === "Ammeter" ? "A" : part === "Voltmeter" ? "V" : null;
  return (
    <figure className="circuit-model">
      <svg
        viewBox="0 0 320 174"
        role="img"
        aria-label={
          (branch
            ? "Parallel circuit with a lamp"
            : resistor
              ? q.supply + " volt supply in a single loop"
              : "Series circuit with a lamp") +
          ". Socket: " +
          slot +
          (on ? ". Circuit complete." : ". Power off.")
        }
      >
        <g fill="none" stroke={wire} strokeWidth="3" strokeLinejoin="round">
          <path
            d={"M32 82 V" + top + " H92 M228 " + top + " H288 V139 H32 V95"}
          />
          <path d="M12 82H52M22 95H42" strokeWidth="4" />
          {branch && <path d="M78 139V20M242 139V20" />}
        </g>
        <text x="43" y="74" fill={wire} fontSize="18">
          +
        </text>
        {resistor && (
          <text x="46" y={cy + 24} fill={wire} fontSize="14">
            {q.supply} V
          </text>
        )}
        <g transform={"translate(160 " + top + ")"}>
          {part === "Second lamp" ? (
            <>
              <path d="M-68 0H68" stroke={wire} strokeWidth="3" />
              <g transform="translate(-160 0)">
                <Lamp y={0} on={on} />
              </g>
            </>
          ) : symbol ? (
            <>
              <path d="M-68 0H68" stroke={wire} strokeWidth="3" />
              <circle r="17" fill="white" stroke={wire} strokeWidth="3" />
              <text y="6" fill={wire} fontSize="16" textAnchor="middle">
                {symbol}
              </text>
            </>
          ) : (
            <>
              <rect
                x="-68"
                y="-17"
                width="136"
                height="34"
                rx={resistor ? 2 : 12}
                fill={on ? "#c5fee9" : "#f2eeff"}
                stroke={part ? wire : "#6a4ac8"}
                strokeDasharray={part ? "none" : "5 3"}
                strokeWidth="2"
              />
              <text
                textAnchor="middle"
                y="5"
                fill="#3a2580"
                fontWeight="600"
                fontSize="14"
              >
                {slot}
              </text>
            </>
          )}
        </g>
        {!resistor && <Lamp y={bottom} on={on} />}
      </svg>
      <figcaption>
        {on
          ? "Circuit complete"
          : part
            ? "Component fitted · Power off"
            : "Choose a component for the gap"}
      </figcaption>
    </figure>
  );
}

export default function ChallengeRound({
  index,
  level,
  round,
  win,
  miss,
  done,
  clearMiss,
}: {
  clearMiss: () => void;
  index: number;
  level: number;
  round: number;
  win: () => void;
  miss: () => void;
  done: boolean;
}) {
  const q = labSets[index][level][round % 24];
  const [options] = useState(() => shuffle(q.options));
  const [part, fit] = useState("");
  const circuit = ["series", "parallel", "resistor"].includes(q.kind);
  const [tested, test] = useState(false);
  function check(answer: string) {
    test(true);
    if (answer === q.answer) win();
    else miss();
  }
  return (
    <div className="task">
      <h2>{q.prompt}</h2>
      {q.kind === "cell" && (
        <Cell
          question={q}
          done={done}
          animal={level === 0 && round % 24 === 7}
        />
      )}
      {circuit && <Circuit q={q} part={part} on={done} />}
      {q.kind === "formula" && (
        <div className="formula-slot">{part || "?"}</div>
      )}
      <div
        className={
          "task-options" +
          (options.some((a) => a.split(" ").some((w) => w.length > 11))
            ? " vertical"
            : "")
        }
      >
        {options.map((answer) => (
          <button
            key={answer}
            type="button"
            disabled={done}
            aria-pressed={part === answer}
            className={
              part === answer && tested ? (done ? "correct" : "retry") : ""
            }
            onClick={() => {
              fit(answer);
              test(false);
              if (!circuit) check(answer);
              else clearMiss();
            }}
          >
            {answer}
          </button>
        ))}
      </div>
      {circuit && !done && (
        <button
          type="button"
          className="primary test-circuit"
          disabled={!part}
          onClick={() => check(part)}
        >
          <Power size={18} /> Test circuit
        </button>
      )}
      {done && (
        <p className="reason">
          <CheckCircle2 size={20} />
          {q.why}
        </p>
      )}
    </div>
  );
}
