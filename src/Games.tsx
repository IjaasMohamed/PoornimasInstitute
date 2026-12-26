import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Volume2,
  VolumeX,
  Lightbulb,
  Medal,
  AudioLines,
  Check,
  ArrowRight,
  Atom,
  Pi,
} from "lucide-react";
import {
  letters,
  graphemes,
  shuffle,
  wordGames as words,
  paths,
  topicStarts,
} from "./data";
import { labs, levels, makeQuestion, slide, scramble, solved } from "./quiz";
import { read, save, useSettings } from "./settings";
import { speak, silence, bubble } from "./sound";
import { MoveTile } from "./MoveTile";
import { Trace, Restart } from "./Trace";

import { stages, ranges } from "./Medium";
const ChallengeRound = lazy(() => import("./ChallengeRound"));
const challengePaths = ["science", "maths"];
const workshops = [
  ["Label the cell", "Build the circuit", "Matter"],
  ["Match the formula", "Number & algebra", "Geometry & data"],
];
const icons = ["🎈", "✏️", "🃏", "🌟", "🧩", "🌀", "🪷", "🚀", "🪐", "🔭"];
const hints = [
  "Tap the balloon with the same letter.",
  "Draw over the letter. Keyboard players can hold Space.",
  "Match each letter to its picture. Tap a picture above the cards for a hint.",
  "Catch the star with the same letter.",
  "Tap the pieces or drag them to the spaces to spell the word.",
];
type Card = (typeof letters)[number];
type PlayProps = {
  win: () => void;
  miss: () => void;
  level: number;
  round: number;
  game: number;
  done: boolean;
};
function Picture({ card }: { card: Card }) {
  const bounds = [
    [0, 266, 522, 748, 1026, 1276, 1536],
    [0, 260, 492, 755, 1016, 1270, 1536],
    [0, 255, 501, 746, 1016, 1269, 1536],
    [0, 245, 488, 754, 1000, 1281, 1536],
  ];
  const row = Math.floor(card.i / 6),
    col = card.i % 6,
    b = bounds[row],
    x = b[col],
    w = b[col + 1] - x,
    y = [0, 260, 522, 768, 1024];
  return (
    <span className="picture" role="img" aria-label={card.alt}>
      <span
        style={{
          width: w / 2.8 + "%",
          height: (y[row + 1] - y[row]) / 2.8 + "%",
          backgroundImage: "var(--picture-sheet)",
          backgroundSize:
            153600 / w + "% " + 102400 / (y[row + 1] - y[row]) + "%",
          backgroundPosition:
            (100 * x) / (1536 - w) +
            "% " +
            (100 * y[row]) / (1024 - y[row + 1] + y[row]) +
            "%",
        }}
      />
    </span>
  );
}
function Match({
  card,
  win,
  miss,
}: {
  card: Card;
  win: () => void;
  miss: () => void;
}) {
  const { mute } = useSettings();
  const [deck] = useState(() =>
    shuffle(
      [card, letters[(card.i + 1) % 24], letters[(card.i + 2) % 24]].flatMap(
        (c) => [true, false].map((pic) => ({ c, pic })),
      ),
    ),
  );
  const [turned, turn] = useState<number[]>([]),
    [pairs, pair] = useState<number[]>([]);
  const [peek, highlight] = useState(-1);
  useEffect(() => {
    if (peek < 0) return;
    const timer = setTimeout(() => highlight(-1), 1550);
    return () => clearTimeout(timer);
  }, [peek]);
  useEffect(() => {
    if (turned.length === 2) {
      const timer = setTimeout(() => turn([]), 1100);
      return () => clearTimeout(timer);
    }
  }, [turned]);
  function pick(i: number) {
    if (turned.length === 2 || turned.includes(i)) return;
    highlight(-1);
    if (!mute) void speak(deck[i].c);
    if (!turned.length) return turn([i]);
    const j = turned[0];
    if (deck[i].c === deck[j].c) {
      pair([...pairs, i, j]);
      turn([]);
      if (pairs.length === 4) win();
    } else {
      turn([j, i]);
      miss();
    }
  }
  return (
    <>
      <div className="pair-cues">
        {[0, 1, 2].map((j) => {
          const c = letters[(card.i + j) % letters.length];
          return (
            <button
              key={c.i}
              lang="si"
              aria-label={c.letter + " " + c.word}
              onClick={() => {
                highlight(c.i);
                if (!mute) void speak(c);
              }}
            >
              <Picture card={c} />
              {c.letter}
            </button>
          );
        })}
      </div>
      <div className="memory" lang="si">
        {deck.map(({ c, pic }, i) => {
          const open = peek === c.i || turned.includes(i) || pairs.includes(i);
          return (
            <button
              key={i}
              className={open ? "turned" : ""}
              disabled={pairs.includes(i)}
              aria-label={open ? (pic ? c.word : c.letter) : "Card " + (i + 1)}
              onClick={() => pick(i)}
            >
              {!open ? (
                <Star />
              ) : pic ? (
                <>
                  <Picture card={c} />
                  <small lang="si">{c.word}</small>
                </>
              ) : (
                c.letter
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}
function Order({
  choices,
  answers,
  miss,
  win,
  planets = false,
}: {
  choices: string[];
  answers: string[];
  miss: () => void;
  win: () => void;
  planets?: boolean;
}) {
  const [used, useTiles] = useState<number[]>([]);
  function take(i: number) {
    if (choices[i] !== answers[used.length]) {
      miss();
      return;
    }
    useTiles([...used, i]);
    if (used.length + 1 === answers.length) win();
  }
  return (
    <>
      <div className="slots" lang={planets ? "en" : "si"} aria-live="polite">
        {answers.map((_, i) => (
          <b key={i}>{choices[used[i]] ?? "·"}</b>
        ))}
      </div>
      <div
        lang={planets ? "en" : "si"}
        className={"options movable " + (planets ? "planets" : "")}
      >
        {choices.map((c, i) => (
          <MoveTile key={i} play={() => take(i)} disabled={used.includes(i)}>
            {c}
          </MoveTile>
        ))}
      </div>
    </>
  );
}
function Letters({ game, round, done, win, miss }: PlayProps) {
  const card = letters[round % 24];
  const { mute, toggleMute } = useSettings();
  const [choices] = useState(() =>
    shuffle([card, ...shuffle(letters.filter((c) => c !== card)).slice(0, 2)]),
  );
  const [pieces] = useState(() => {
    const a = graphemes(card.word);
    const b = shuffle(a);
    if (b.join("") === card.word) b.reverse();
    return b;
  });
  useEffect(() => {
    if (!mute && game !== 2) void speak(card);
    return silence;
  }, [mute, card, game]);
  const [pulse, setPulse] = useState(false);
  return (
    <>
      <p className="instruction">{hints[game]}</p>
      {game !== 2 && (
        <div className="cue">
          <Picture card={card} />
          <strong
            lang="si"
            className={pulse ? "pulse" : ""}
            onAnimationEnd={() => setPulse(false)}
          >
            {card.letter} <span>{card.word}</span>
          </strong>
          <button
            aria-label="Hear this word or highlight it"
            className="listen"
            onClick={() => {
              setPulse(true);
              if (mute) toggleMute();
              else void speak(card);
            }}
          >
            <AudioLines />
          </button>
        </div>
      )}
      {game === 0 || game === 3 ? (
        <div className={game === 3 ? "choices falling" : "choices"}>
          {choices.map((c) => (
            <button
              key={c.i}
              disabled={done}
              onClick={() => (c === card ? win() : miss())}
              lang="si"
            >
              <span>{c.letter}</span>
            </button>
          ))}
        </div>
      ) : game === 1 ? (
        <Trace letter={card.letter} done={done} win={win} />
      ) : game === 2 ? (
        <Match card={card} win={win} miss={miss} />
      ) : (
        <Order
          choices={pieces}
          answers={graphemes(card.word)}
          miss={miss}
          win={win}
        />
      )}
    </>
  );
}
function Slide({ level, done, win }: PlayProps) {
  const [{ board, history }, update] = useState(() => scramble(level));
  const [hint, show] = useState(false);
  const n = level + 2;
  const gap = board.indexOf(n * n - 1);
  function direction(i: number) {
    const x = (gap % n) - (i % n),
      y = Math.floor(gap / n) - Math.floor(i / n);
    return Math.abs(x) + Math.abs(y) === 1 ? { x, y } : { x: 0, y: 0 };
  }
  function move(tile: number) {
    const next = slide(board, tile);
    if (next === board) return;
    const e = board.indexOf(n * n - 1);
    update({
      board: next,
      history: tile === history.at(-1) ? history.slice(0, -1) : [...history, e],
    });
    show(false);
    if (solved(next)) win();
  }
  return (
    <>
      <p className="instruction">
        Tap or slide a piece beside the gap to rebuild the lily.
      </p>
      <div className="slide-wrap">
        <div
          className="sliding"
          style={{ gridTemplateColumns: "repeat(" + n + ",1fr)" }}
        >
          {board.map((tile, i) => (
            <MoveTile
              step={direction(i)}
              aria-label={"Tile " + (tile + 1)}
              className={hint && i === history.at(-1) ? "hint" : ""}
              key={tile}
              play={() => move(i)}
              disabled={done || tile === n * n - 1}
              style={{
                backgroundSize: n * 100 + "% " + n * 100 + "%",
                backgroundPosition:
                  ((tile % n) * 100) / (n - 1) +
                  "% " +
                  (Math.floor(tile / n) * 100) / (n - 1) +
                  "%",
                visibility: tile === n * n - 1 && !done ? "hidden" : "visible",
              }}
            >
              <small>{tile + 1}</small>
            </MoveTile>
          ))}
        </div>
        <div>
          <img
            width="94"
            height="94"
            src="/sizes/puzzle-480.webp"
            alt="Complete lily"
          />{" "}
          <button className="chip" disabled={done} onClick={() => show(true)}>
            <Lightbulb size={17} /> Hint
          </button>
        </div>
      </div>
    </>
  );
}
function Brain(props: PlayProps) {
  const { game, level, round, miss, win, done } = props;
  const [q] = useState(() => makeQuestion(game, level, round % 24));
  const [choices] = useState(() => shuffle(q.choices));
  if (game === 1) return <Slide {...props} />;
  return (
    <>
      <h2>{q.prompt}</h2>
      {q.sequence.length > 0 && (
        <div className="sequence">
          {q.sequence.map((x, i) => (
            <span key={i}>{x}</span>
          ))}
          {game === 0 && <span>?</span>}
        </div>
      )}
      {game === 2 && level === 0 && (
        <div className="dots" aria-hidden="true">
          {q.sequence[0].split(" ").map((x, i) => (
            <span key={i}>{i === 1 ? " " + x + " " : "⭐".repeat(+x)}</span>
          ))}
        </div>
      )}
      {game === 3 ? (
        <Order
          planets
          choices={choices}
          answers={q.answers}
          miss={miss}
          win={win}
        />
      ) : (
        <div className="options">
          {choices.map((x, i) => (
            <button
              key={i}
              disabled={done}
              onClick={() => (x === q.answers[0] ? win() : miss())}
            >
              {x}
            </button>
          ))}
        </div>
      )}
      {done && <p className="explain">{q.why}</p>}
    </>
  );
}
function Bloom({ wins }: { wins: number }) {
  const count = wins && wins % 8 === 0 ? 8 : wins % 8;
  return (
    <div className="score">
      <svg width="54" height="54" viewBox="-26 -26 52 52" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + i * 45 + ")"}
            d="M0 0 Q-10 -12 0 -24 Q10 -12 0 0"
            fill={i < count ? "#76faff" : "#4e4886"}
            stroke="#a4a6ff"
          />
        ))}
      </svg>
      <div>
        <strong>{count} / 8 petals</strong>
        <small>
          {wins >= 8 ? (
            <>
              <Medal size={16} /> Full Bloom × {Math.floor(wins / 8)}
            </>
          ) : (
            "Grow your lily"
          )}
        </small>
      </div>
    </div>
  );
}
function savedRounds(): Record<string, number> {
  try {
    const data = JSON.parse(read("rounds") || "{}");
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {
    /* Ignore a malformed entry from an older browser session. */
  }
  return {};
}
function resume(key: string) {
  const n = savedRounds()[key];
  return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}
export default function Games() {
  const pathname = useLocation().pathname.toLowerCase().replace(/\/+$/, "");
  const id = useParams().id?.toLowerCase();
  const isSI = pathname.startsWith("/letters");
  const lobby = pathname === "/play";
  const track = !isSI ? challengePaths.indexOf(id || "") : -1;
  const special = track !== -1;
  const [search, setSearch] = useSearchParams();
  const initialLevel = special && search.get("stage") === "1" ? 1 : 0;
  const start = isSI ? 0 : 5;
  const game = paths.indexOf(id || "") - start;
  const { calm, mute, toggleMute } = useSettings();
  const [wins, setWins] = useState(() =>
    Math.max(0, parseInt(read("petals") || "0") || 0),
  );
  const [level, choose] = useState(initialLevel);
  const [focusCard, focus] = useState(-1);
  const roundKey = (i: number) => id + "." + i;
  const topic = search.get("topic") || "";
  const fromTopic = special && Object.hasOwn(topicStarts, topic);
  const [round, go] = useState(() =>
    fromTopic
      ? topicStarts[topic][initialLevel]
      : resume(roundKey(initialLevel)),
  );
  useEffect(() => {
    // Consume the topic once. A later refresh resumes the child's saved round.
    if (fromTopic)
      setSearch(
        { stage: String(initialLevel) },
        { replace: true, preventScrollReset: true },
      );
  }, [fromTopic, initialLevel, setSearch]);
  const [attempt, again] = useState(0);
  const [message, feedback] = useState("");
  const locked = useRef(false);
  const done = message === "win";
  const win = useCallback(() => {
    if (locked.current) return;
    locked.current = true;
    feedback("win");
    setWins((v) => v + 1);
    if (!isSI && !mute) void bubble();
    save(
      "rounds",
      JSON.stringify({ ...savedRounds(), [id + "." + level]: round + 1 }),
    );
    if (!calm)
      void import("canvas-confetti").then(({ default: fire }) =>
        fire({
          particleCount: 48,
          spread: 65,
          origin: { y: 0.68 },
          disableForReducedMotion: true,
        }),
      );
  }, [calm, mute, isSI, id, level, round]);
  useEffect(() => {
    save("petals", String(wins));
  }, [wins]);
  function reset(next = false) {
    locked.current = false;
    feedback("");
    again((a) => a + 1);
    if (next) go((r) => r + 1);
  }
  const base = isSI ? "/letters" : "/brain-lab";
  const titles = isSI ? words : labs;
  const title = special
    ? track === 0
      ? "Science challenges"
      : "Maths challenges"
    : lobby
      ? "Choose your world"
      : id
        ? titles[game]
        : isSI
          ? "අකුරු ලෝකය"
          : "Brain Lab";
  const props = {
    game,
    win,
    level,
    round,
    done,
    miss: () => {
      if (!locked.current) feedback("try");
    },
  };
  if (!special && id && (game < 0 || game > 4))
    return (
      <section className="space center page">
        <h1>Lost in orbit</h1>
        <Link className="primary" to="/play">
          Back to Play
        </Link>
      </section>
    );
  return (
    <section className="gamepage space">
      <div className="wrap">
        <div className="gamebar">
          <Link className="chip" to={id ? base : lobby ? "/" : "/play"}>
            <ChevronLeft size={18} />
            {id ? "Games" : lobby ? "Home" : "Play"}
          </Link>
          <Bloom wins={wins} />
          <button
            className="chip"
            aria-label={mute ? "Muted. Turn sound on" : "Sound on. Mute"}
            aria-pressed={!mute}
            onClick={toggleMute}
          >
            {mute ? <VolumeX /> : <Volume2 />}
            <span>{mute ? "Muted" : "Sound on"}</span>
          </button>
        </div>
        <h1 lang={isSI && !id ? "si" : "en"}>{title}</h1>
        {lobby ? (
          <div className="worlds grid md:grid-cols-2 gap-6">
            <Link to="/letters">
              <Picture card={letters[0]} />
              <h2 lang="si">අකුරු ලෝකය</h2>
              <p>Sinhala letters · Ages 4+</p>
              <b lang="si">
                සෙල්ලම් කරමු! <ArrowRight />
              </b>
            </Link>
            <Link to="/brain-lab">
              <img src="/sizes/lily-360.webp" width="225" height="150" alt="" />
              <h2>Brain Lab</h2>
              <p>Patterns, numbers and puzzles</p>
              <b>
                Start exploring <ArrowRight />
              </b>
            </Link>
          </div>
        ) : !id ? (
          <>
            <p className="center">
              {isSI ? (
                <span lang="si">සෙල්ලම් කරමු!</span>
              ) : (
                "Choose a puzzle, then pick a level."
              )}
            </p>
            <div className="gamegrid">
              {titles.map((t, i) => (
                <Link key={t} to={base + "/" + paths[start + i]}>
                  <span>{icons[start + i]}</span>
                  <strong>{t}</strong>
                  <ChevronRight />
                </Link>
              ))}
            </div>
            {!isSI && (
              <section className="labs-extra">
                <h2>English Medium · Edexcel</h2>
                <p>Choose your subject, then try either stage.</p>
                <div className="lab-links">
                  {["Science", "Maths"].map((subject, i) => (
                    <Link key={subject} to={base + "/" + challengePaths[i]}>
                      {i ? <Pi aria-hidden /> : <Atom aria-hidden />}
                      <span>
                        <strong>{subject}</strong>
                        <small>
                          {i
                            ? "Match the formula, solve equations and explore shapes."
                            : "Label a cell, build a circuit and explore matter."}
                        </small>
                      </span>
                      <ChevronRight />
                    </Link>
                  ))}
                </div>
              </section>
            )}
            {isSI && (
              <>
                <h2 className="center">Picture dictionary</h2>
                <div className="dictionary">
                  {letters.map((c) => (
                    <button
                      aria-pressed={focusCard === c.i}
                      key={c.i}
                      lang="si"
                      onClick={() => {
                        focus(c.i);
                        if (!mute) void speak(c);
                      }}
                    >
                      <Picture card={c} />
                      <b>{c.letter}</b>
                      {c.word}
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <>
            {!isSI && (
              <div className="levels">
                {(special ? stages : levels).map((l, i) => (
                  <button
                    aria-pressed={i === level}
                    key={l}
                    onClick={() => {
                      choose(i);
                      if (special)
                        setSearch(
                          { stage: String(i) },
                          { replace: true, preventScrollReset: true },
                        );
                      go(resume(roundKey(i)));
                      reset();
                    }}
                  >
                    {special
                      ? l
                      : l.split(" ").map((part, j) => (
                          <span key={part} className="level-word">
                            {j > 0 ? " " : ""}
                            {part}
                          </span>
                        ))}
                    {special && <small>{ranges[i]}</small>}
                  </button>
                ))}
              </div>
            )}
            <div className={"board" + (special ? " challenge-board" : "")}>
              {special && (
                <div
                  className="workshops"
                  role="group"
                  aria-label="Challenge topic"
                >
                  {workshops[track].map((name, i) => (
                    <button
                      type="button"
                      key={name}
                      aria-pressed={Math.floor((round % 24) / 8) === i}
                      onClick={() => {
                        go(i * 8);
                        reset();
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex justify-between items-center">
                <Restart reset={() => reset()} />
                <span className="counter">
                  {!isSI && game === 1
                    ? "Puzzle " + (round + 1)
                    : (round % 24) + 1 + " / 24"}
                </span>
                <button className="chip" onClick={() => reset(true)}>
                  Skip <ChevronRight size={16} />
                </button>
              </div>
              <div key={[id, level, attempt].join(".")} className="round">
                {special ? (
                  <Suspense
                    fallback={
                      <p className="task-loading" role="status">
                        Loading challenge…
                      </p>
                    }
                  >
                    <ChallengeRound
                      {...props}
                      clearMiss={() => feedback("")}
                      index={track}
                    />
                  </Suspense>
                ) : isSI ? (
                  <Letters {...props} />
                ) : (
                  <Brain {...props} />
                )}
              </div>
              <div
                role="status"
                className={"feedback " + message}
                lang={isSI ? "si" : "en"}
              >
                {done ? (
                  <>
                    <Check />{" "}
                    {wins % 8 === 0
                      ? "🏅 Full Bloom!"
                      : isSI
                        ? round % 2
                          ? "බොහොම හොඳයි!"
                          : "හරි!"
                        : "Great work!"}
                  </>
                ) : message ? (
                  isSI ? (
                    "නැවත උත්සාහ කරමු."
                  ) : (
                    "Try again. Take your time."
                  )
                ) : null}
              </div>
              {done && (
                <button
                  className="primary"
                  lang={isSI ? "si" : "en"}
                  autoFocus
                  onClick={() => reset(true)}
                >
                  {isSI ? "ඊළඟ." : "Next"} <ArrowRight />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
