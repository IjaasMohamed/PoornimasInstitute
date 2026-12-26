import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Atom,
  BookOpen,
  MessagesSquare,
  PencilLine,
  Pi,
  Star,
} from "lucide-react";
import { Eyebrow, Fees, JoinLink } from "./Pages";
import { ranges, stages } from "./Medium";
import { grades, subjects, phone } from "./data";
import { gcseApproach, studyPlan, selectedGrade } from "./studyPlan";
import { Reveal } from "./Visuals";

const topics = [
  [
    [
      "Biology",
      "Look inside a leaf cell. Identify its structures and explain how chloroplasts help the plant make food.",
      "Connect cell structures with their functions. Explore how substances move across membranes by diffusion and osmosis.",
    ],
    [
      "Chemistry",
      "Use the particle model to explain melting and evaporation. Compare elements, compounds and mixtures.",
      "Use atomic and mass numbers to work out what an atom contains. Predict how gaining or losing electrons forms ions.",
    ],
    [
      "Physics",
      "Follow the current around a circuit. Compare a single loop with branches and decide where to put a meter.",
      "Link voltage, current and resistance. Use measurements to calculate power and the energy transferred in a circuit.",
    ],
  ],
  [
    [
      "Number",
      "Use fractions, ratios and percentages to share quantities and compare measurements.",
      "Work with percentage change, reverse percentages and proportional reasoning.",
    ],
    [
      "Algebra",
      "Turn a pattern into an expression. Substitute values and solve linear equations.",
      "Use gradients to describe graphs. Solve simultaneous equations and factorise quadratics.",
    ],
    [
      "Geometry",
      "Find perimeters, areas and volumes. Choose the correct units for the measurement.",
      "Use Pythagoras’ theorem and trigonometry to find missing lengths. Calculate the volume of a prism.",
    ],
  ],
];
function Subject({
  stage,
  index,
  grade,
}: {
  stage: number;
  index: number;
  grade: number;
}) {
  const subject = index ? "maths" : "science";
  const [initial, example] = studyPlan[grade][subject];
  const [topic, pick] = useState(() =>
    Math.max(
      0,
      topics[index].findIndex(([label]) => label === initial),
    ),
  );
  const [label, lower, upper] = topics[index][topic];
  const Icon = index ? Pi : Atom;
  return (
    <article className={"course course-" + index}>
      <div className="course-head">
        <span>
          <Icon size={34} aria-hidden />
        </span>
        <div>
          <h3>{subjects[index]}</h3>
          <span className="course-caption">
            {label === initial
              ? "Grade " + grades[grade] + " starting point"
              : "More from " + stages[stage]}
          </span>
        </div>
      </div>
      <div
        role="group"
        aria-label={subjects[index] + " topics"}
        className="topics"
      >
        {topics[index].map(([label], i) => (
          <button
            key={label}
            aria-pressed={topic === i}
            onClick={() => pick(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <p key={topic}>{label === initial ? example : stage ? upper : lower}</p>
      </div>
      {stage === 1 && <div className="route-note">{gcseApproach[subject]}</div>}
      <div className="course-links">
        <Link
          to={
            "/brain-lab/" +
            (index ? "maths" : "science") +
            "?stage=" +
            stage +
            "&topic=" +
            label.toLowerCase()
          }
        >
          Try {label} <ArrowRight size={17} />
        </Link>
        <Link to={"/join?medium=1&subject=" + index + "&grade=" + grade}>
          Join {subjects[index]} <ArrowRight size={17} />
        </Link>
      </div>
    </article>
  );
}
function SkyPath({
  stage,
  select,
}: {
  stage: number;
  select: (i: number) => void;
}) {
  return (
    <div className="sky-path" role="group" aria-label="Choose your stage">
      <svg viewBox="0 0 510 300" preserveAspectRatio="none" aria-hidden>
        <path
          className="sky-flow"
          d="M8 260 108 194 196 208 247 153 320 139 396 67 503 37"
        />
        <path
          d="M108 194 82 124 156 84 247 153 M320 139 382 222 471 206 396 67"
          stroke="#b4ddff"
          strokeDasharray="2 6"
          opacity=".68"
          fill="none"
        />
        {[
          [8, 260],
          [196, 208],
          [247, 153],
          [320, 139],
          [503, 37],
          [82, 124],
          [156, 84],
          [382, 222],
          [471, 206],
        ].map(([x, y], i) => (
          <g key={i} transform={"translate(" + x + " " + y + ")"}>
            <circle r={i % 3 === 0 ? 3 : 2} fill="white" />
            <circle
              className="star-halo"
              r="10"
              fill="#97e8ff"
              style={{ animationDelay: i * 0.11 + "s" }}
            />
          </g>
        ))}
      </svg>
      {stages.map((s, i) => (
        <button
          key={s}
          className="sky-stop"
          aria-pressed={i === stage}
          onClick={() => select(i)}
        >
          <span className="sky-star">
            <Star aria-hidden fill="currentColor" />
          </span>
          <small>{ranges[i]}</small>
          <strong>{s}</strong>
        </button>
      ))}
    </div>
  );
}

export default function Edexcel() {
  const [params, update] = useSearchParams();
  const grade = selectedGrade(params);
  const stage = Math.floor(grade / 3);
  const steps = studyPlan[grade].lesson;
  function showGrade(i: number) {
    update(
      { stage: String(Math.floor(i / 3)), grade: String(i) },
      { replace: true, preventScrollReset: true },
    );
  }
  return (
    <>
      <section className="space ed-sky">
        <div className="wrap ed-grid">
          <div>
            <Eyebrow>2027 intake · Grades 6–11</Eyebrow>
            <h1>
              English Medium
              <br />
              <span>Edexcel syllabus</span>
            </h1>
            <p>
              Study Science and Mathematics with Poornima Abeedeera. Choose
              group or individual classes at Siyathra, Angunakolapelessa, with
              theory and daily paper discussion.
            </p>
            <div className="actions">
              <JoinLink
                label="Join a class"
                query={"?medium=1&grade=" + grade}
              />
              <Link className="secondary" to="/brain-lab">
                Brain Lab <ArrowRight size={18} />
              </Link>
            </div>
          </div>
          <div className="sky-box">
            <SkyPath
              stage={stage}
              select={(i) => {
                if (stage !== i) showGrade(i * 3);
              }}
            />
            <p>Choose a star to explore the stage</p>
          </div>
        </div>
      </section>
      <section className="wrap page ed-subjects">
        <div className="plan-heading">
          <div aria-live="polite" aria-atomic="true">
            <Eyebrow>{"Pearson Edexcel · Grade " + grades[grade]}</Eyebrow>
            <h2>{stages[stage]}</h2>
          </div>
          <div
            role="group"
            className="grade-choices"
            aria-label="Choose your grade"
          >
            {grades.map((n, i) => (
              <button
                type="button"
                key={n}
                onClick={() => showGrade(i)}
                aria-pressed={grade === i}
              >
                Grade {n}
              </button>
            ))}
          </div>
        </div>
        <p className="plan-intro">
          Choose a grade to see a sample lesson. If your school covers topics in
          a different order, start with your current chapter.
        </p>
        <div className="grid md:grid-cols-2 gap-6 course-grid">
          {[0, 1].map((i) => (
            <Subject
              grade={grade}
              index={i}
              key={grade + "-" + i}
              stage={stage}
            />
          ))}
        </div>
      </section>
      <section className="ed-method">
        <div className="wrap page">
          <Eyebrow>{"Grade " + grades[grade] + " · Sample lesson"}</Eyebrow>
          <h2>
            Learn <span>→</span> Practise <span>→</span> Discuss Papers
          </h2>
          <div className="grid md:grid-cols-3 gap-6" key={grade}>
            {[BookOpen, PencilLine, MessagesSquare].map((Icon, i) => (
              <Reveal key={i}>
                <article>
                  <Icon aria-hidden />
                  <h3>{["Learn", "Practise", "Discuss Papers"][i]}</h3>
                  <p>{steps[i]}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <div className="wrap ed-fees">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2>Join the 2027 intake</h2>
            <a className="stage-link" href="tel:+94769274356">
              Call Poornima · {phone}
            </a>
          </div>
          <JoinLink query={"?medium=1&grade=" + grade} />
        </div>
        <Fees />
      </div>
    </>
  );
}
