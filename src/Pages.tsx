import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  Compass,
  Gamepad2,
  GraduationCap,
  MapPin,
  MessageCircle,
  Orbit,
  Phone,
  Pi,
  Send,
  Sparkles,
  Star,
  Users,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import {
  formats,
  grades,
  media,
  notice,
  papers,
  phone,
  promise,
  sinhalaVenue,
  subjects,
  venue,
  wa,
} from "./data";
import { LilyScene, Stars, Intro, Reveal, Stardust } from "./Visuals";
import { save, useSettings } from "./settings";
import { MediumSwitch, Doorways, useMedium, stages } from "./Medium";
import { studyPlan, schoolRoutes, selectedGrade } from "./studyPlan";
export function JoinLink({
  query = "",
  label = "Join 2027",
}: {
  query?: string;
  label?: string;
}) {
  const { calm } = useSettings();
  const { english } = useMedium();
  const { pathname, search } = useLocation();
  const defaultQuery =
    pathname === "/edexcel"
      ? "?medium=1&grade=" + selectedGrade(new URLSearchParams(search))
      : english
        ? "?medium=1"
        : "";
  return (
    <Link
      viewTransition={!calm}
      to={"/join" + (query || defaultQuery)}
      className="primary magnetic"
    >
      {label} <ArrowUpRight size={19} />
    </Link>
  );
}
export function Message({ label = "Message us" }: { label?: string }) {
  return (
    <a
      className="primary magnetic"
      href={wa}
      target="_blank"
      rel="noreferrer"
      aria-label={label + " on WhatsApp"}
    >
      <MessageCircle size={19} />
      {label}
    </a>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div
      className="eyebrow"
      lang={
        typeof children === "string" && /[\u0d80-\u0dff]/.test(children)
          ? "si"
          : "en"
      }
    >
      <Sparkles size={16} />
      {children}
    </div>
  );
}
function Page({
  title,
  label,
  sub,
  children,
}: {
  title: string;
  label: string;
  sub?: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className="space top">
        <div className="wrap">
          <Eyebrow>{label}</Eyebrow>
          <h1>{title}</h1>
          {sub && <p>{sub}</p>}
        </div>
      </div>
      <section className="wrap page">{children}</section>
    </>
  );
}
export function TeacherImage() {
  return (
    <picture>
      <source
        type="image/webp"
        srcSet="/sizes/teacher-400.webp 400w, /sizes/teacher-640.webp 640w, /sizes/teacher-900.webp 900w, /sizes/teacher-1200.webp 1200w, /teacher.webp 2000w"
        sizes="(min-width: 1240px) 555px, (min-width: 741px) 44vw, min(82vw, 380px)"
      />
      <img
        className="teacher"
        fetchPriority="high"
        src="/poornima.png"
        width="2000"
        height="2243"
        alt="Teacher Poornima Abeedeera wearing her cream saree"
      />
    </picture>
  );
}
const facts = [
  { icon: BookOpen, title: "Theory classes", si: promise[2], path: "/classes" },
  {
    icon: CalendarDays,
    title: "Daily paper discussion",
    si: papers,
    path: "/classes",
  },
  {
    icon: Users,
    title: "Group & individual",
    si: "Grades 6–11",
    path: "/journey",
  },
  { icon: MapPin, title: "Siyathra", si: sinhalaVenue, path: "/contact" },
];
export function Home() {
  const [intro, show] = useState(!opened);
  const { calm } = useSettings();
  useEffect(() => {
    opened = true;
    if (calm) show(false);
  }, [calm]);
  return (
    <>
      <section className="hero space">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <Link className="notice" to="/join">
              <Sparkles size={17} />
              <span lang="si">{notice}</span>
            </Link>
            <h1>
              Science <em>&amp;</em>
              <br />
              <span>Mathematics</span>
            </h1>
            <p className="grades">
              <GraduationCap /> <span>Grades 6–11</span> <i />{" "}
              <span>Group &amp; individual classes</span>
            </p>
            <Doorways />
            <div className="actions">
              <JoinLink label="Join a class" />
              <Link
                viewTransition={!calm}
                to="/play"
                className="secondary magnetic"
              >
                <Gamepad2 size={22} /> Play games
              </Link>
            </div>
          </div>
          <div className="portrait">
            <div className="orbit-ring" />
            <TeacherImage />
            {intro && !calm && <Stardust />}
            <div className="autograph">
              <span>TEACHER</span>
              <b>Poornima Abeedeera</b>
            </div>
          </div>
          <div className="lake-lily">
            <img src="/sizes/lily-360.webp" width="720" height="480" alt="" />
          </div>
          <Stars />
        </div>
        <div className="wrap facts">
          {facts.map(({ icon: Icon, si, title, path }) => (
            <Link to={path} key={title}>
              <Icon />
              <div>
                <b>{title}</b>
                <small lang={si.startsWith("Grades") ? "en" : "si"}>{si}</small>
              </div>
            </Link>
          ))}
        </div>
        {intro && !calm && <Intro onEnd={() => show(false)} />}
      </section>
      <section className="wrap page explore">
        <Reveal>
          <Eyebrow>Find your path</Eyebrow>
          <h2>Learn with Poornima</h2>
        </Reveal>
        <div className="grid md:grid-cols-2 gap-6">
          {["Science", "Mathematics"].map((s, i) => (
            <Link
              className={"subject tilt s" + i}
              key={s}
              to={"/classes?subject=" + i}
            >
              <span className="subjectIcon">{i ? <Pi /> : <Atom />}</span>
              <span className="kicker">Grades 6 – 11</span>
              <h3>{s}</h3>
              <p lang="si">{i ? "ගණිතය" : "විද්‍යාව"}</p>
              <b>
                Explore classes <ArrowRight />
              </b>
            </Link>
          ))}
        </div>
      </section>
      <section className="story space">
        <div className="wrap story-grid">
          <LilyScene />
          <div>
            <Eyebrow>නිල් මානෙල්</Eyebrow>
            <h2>
              One small step.
              <br />A little more light.
            </h2>
            <div className="promise">
              {promise.map((t) => (
                <Reveal key={t}>
                  <p lang="si">
                    <Check size={20} />
                    {t}
                  </p>
                </Reveal>
              ))}
            </div>
            <Link className="secondary" to="/journey">
              Learning journey <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
      <section className="wrap page playcall">
        <div>
          <Eyebrow>Play & discover</Eyebrow>
          <h2 lang="si">සෙල්ලම් කරමු!</h2>
          <p>Explore Sinhala letters or solve puzzles in the Brain Lab.</p>
          <div className="actions">
            <Link className="primary" to="/letters" lang="si">
              අකුරු ලෝකය <ArrowRight />
            </Link>
            <Link className="quiet" to="/brain-lab">
              Brain Lab <ArrowRight />
            </Link>
          </div>
        </div>
        <div className="elephant" role="img" aria-label="Blue elephant" />
      </section>
    </>
  );
}
let opened = false;
export function About() {
  return (
    <Page label="Meet your teacher" title="Poornima Abeedeera">
      <div className="about">
        <div className="teacher-panel space">
          <TeacherImage />
        </div>
        <article>
          <Eyebrow>Science & Mathematics</Eyebrow>
          <h2 lang="si">{promise[0]}</h2>
          <p>
            Poornima teaches Science and Mathematics for Grades 6–11 at {venue}.
            Her classes pair theory with daily paper discussion, starting with
            the foundations and then working through questions.
          </p>
          <p>
            Choose group or individual lessons in Sinhala medium or English
            Medium. English Medium classes follow the Edexcel syllabus.
          </p>
          <div className="promise">
            {promise.slice(1).map((p) => (
              <p lang="si" key={p}>
                <Check size={19} />
                {p}
              </p>
            ))}
          </div>
          <JoinLink />
        </article>
      </div>
    </Page>
  );
}
function Selector({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="picks">
        {options.map((o, i) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === i}
            onClick={() => onChange(i)}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
const choice = (v: string | null, max: number) =>
  Math.max(0, Math.min(max, Number.isInteger(Number(v)) ? Number(v) : 0));
export function Classes() {
  const { english } = useMedium();
  const m = Number(english);
  const [search] = useSearchParams();
  const [s, subject] = useState(choice(search.get("subject"), 1)),
    [g, grade] = useState(choice(search.get("grade"), 5)),
    [f, format] = useState(0);
  return (
    <Page
      title="Find your class"
      label="Grades 6–11"
      sub="Choose a subject, medium and class format. Bring your choices to the enrolment form."
    >
      <div className="columns">
        <div className="picker">
          <div className="grid grid-cols-2 gap-3">
            {subjects.slice(0, 2).map((v, i) => (
              <button
                key={v}
                className="subject-choice tilt"
                aria-pressed={i === s}
                onClick={() => subject(i)}
              >
                {i ? <Pi /> : <Atom />}
                {v}
              </button>
            ))}
          </div>
          <fieldset>
            <legend>Medium</legend>
            <MediumSwitch />
          </fieldset>
          <Selector
            label="Grade"
            value={g}
            options={grades.map(String)}
            onChange={grade}
          />
          <Selector
            label="Class type"
            value={f}
            options={formats}
            onChange={format}
          />
        </div>
        <aside className="summary space">
          <Eyebrow>Your class</Eyebrow>
          <Reveal key={[s, m, g, f].join()}>
            <h2>{subjects[s]}</h2>
            <strong>
              Grade {grades[g]} · {formats[f]}
            </strong>
            <p>{media[m]}</p>
            {english ? (
              <>
                <Link
                  className="stage-link"
                  to={"/edexcel?stage=" + (g < 3 ? 0 : 1) + "&grade=" + g}
                >
                  {stages[g < 3 ? 0 : 1]} <ArrowRight size={17} />
                </Link>
                <div className="example-focus">
                  <b>
                    {g > 2 && s ? "Mathematics A" : "Sample topic"} ·{" "}
                    {studyPlan[g][s ? "maths" : "science"][0]}
                  </b>
                  <p>{studyPlan[g][s ? "maths" : "science"][1]}</p>
                </div>
              </>
            ) : (
              <p lang="si">{papers}</p>
            )}
          </Reveal>
          <p>
            <BookOpen size={20} /> Theory classes
          </p>
          <p>
            <CalendarDays size={20} /> Daily paper discussion
          </p>
          <JoinLink
            label="Join this class"
            query={
              "?subject=" + s + "&grade=" + g + "&medium=" + m + "&format=" + f
            }
          />
        </aside>
      </div>
      <Fees />
    </Page>
  );
}
export function Fees() {
  return (
    <div className="fee">
      <b>Fees & timetable</b>
      <Message />
    </div>
  );
}
export function Journey() {
  const { english } = useMedium();
  const [current, select] = useState(0);
  return (
    <section className="space journey">
      <div className="wrap">
        <Eyebrow>Learning journey</Eyebrow>
        <h1>Follow your star</h1>
        <p>Pick a grade to explore your next class.</p>
        <MediumSwitch />
        <div className="path">
          <svg
            className="small-path"
            viewBox="0 0 300 210"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M50 36 Q100 3 150 36 T250 36 C302 36 300 91 252 91 H49 C-2 91 -4 145 50 145 Q100 112 150 145 T250 145"
              stroke="#a4dbff"
              fill="none"
              strokeDasharray="3 5"
            />
          </svg>
          <svg
            className="wide-path"
            viewBox="0 0 1000 170"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              stroke="#a4dbff"
              d="M0 104 Q100 -14 200 46 T400 110 T600 43 T800 103 T1000 41"
              fill="none"
              strokeDasharray="4 6"
            />
          </svg>
          {grades.map((n, i) => (
            <button
              key={n}
              aria-pressed={i === current}
              onClick={() => select(i)}
            >
              <Star />
              Grade {n}
            </button>
          ))}
        </div>
        <div className="grade-card glass">
          <Reveal key={current + Number(english) * 6}>
            <h2>Grade {grades[current]}</h2>
            {english ? (
              <Link
                className="stage-link"
                to={
                  "/edexcel?stage=" +
                  (current < 3 ? 0 : 1) +
                  "&grade=" +
                  current
                }
              >
                Edexcel · {stages[current < 3 ? 0 : 1]} <ArrowRight size={16} />
              </Link>
            ) : (
              <p lang="si">{media[0]}</p>
            )}
            {english && (
              <p>
                Try {studyPlan[current].science[0]} and{" "}
                {studyPlan[current].maths[0]} in Grade {grades[current]}.
              </p>
            )}
            <p>Science & Mathematics · Theory and daily paper discussion</p>
          </Reveal>
          <JoinLink
            label={"Join Grade " + grades[current]}
            query={"?grade=" + current + "&medium=" + Number(english)}
          />
          <Link className="secondary" to={"/classes?grade=" + current}>
            Class options <ArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
function clean(s: FormDataEntryValue | null) {
  return String(s ?? "")
    .trim()
    .replace(/[\r\n]+/g, " ");
}
function SchoolOptions({ subject }: { subject: number }) {
  return (
    <fieldset className="school-options">
      <legend>School exam details (optional)</legend>
      <p>
        Choose what your child studies at school. You can leave ‘Not sure yet’
        selected and bring their textbook to class.
      </p>
      {schoolRoutes.map(({ name, label, options }, index) =>
        subject === index || subject === 2 ? (
          <label key={name}>
            {label}
            <select name={name} defaultValue="">
              <option value="">Not sure yet</option>
              {options.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        ) : null,
      )}
    </fieldset>
  );
}
function useKeyboardSpace() {
  useEffect(() => {
    const viewport = window.visualViewport;
    const form = document.querySelector<HTMLElement>(".joinform");
    if (!viewport || !form) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const field = document.activeElement;
        const typing =
          field instanceof HTMLInputElement && form.contains(field);
        const inset = typing
          ? Math.max(
              0,
              window.innerHeight - viewport.height - viewport.offsetTop,
            )
          : 0;
        form.style.setProperty("--keyboard", inset + "px");
        if (typing) {
          const top = viewport.offsetTop + 32;
          const bottom = viewport.offsetTop + viewport.height - 84;
          const rect = field.getBoundingClientRect();
          if (rect.top < top || rect.bottom > bottom)
            window.scrollBy({
              top:
                rect.top -
                Math.max(viewport.offsetTop, (top + bottom - rect.height) / 2),
              behavior: "instant",
            });
        }
      });
    };
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    form.addEventListener("focusin", update);
    form.addEventListener("focusout", update);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      form.removeEventListener("focusin", update);
      form.removeEventListener("focusout", update);
    };
  }, []);
}
export function Join() {
  useKeyboardSpace();
  const { english } = useMedium();
  const [search] = useSearchParams();
  const [choices, setChoices] = useState(() => ({
    grade: choice(search.get("grade"), grades.length - 1),
    medium: Number(english),
    subject: choice(search.get("subject"), subjects.length - 1),
    format: choice(search.get("format"), formats.length - 1),
  }));
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(false);
    setError("");
    setChoices((previous) => ({ ...previous, medium: Number(english) }));
  }, [english]);
  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = clean(data.get("student")),
      number = clean(data.get("phone"));
    if (!name || !/[\p{L}]/u.test(name)) {
      setError("Please enter the student’s name.");
      return;
    }
    if (!/^(?:\+?94|0)\d{9}$/.test(number.replace(/[\s()-]/g, ""))) {
      setError("Enter a Sri Lankan phone number starting with 0 or +94.");
      return;
    }
    const message = [
      "Hello Teacher Poornima, I would like to ask about joining your 2027 classes.",
      "Student: " + name,
      ...["Grade", "Medium", "Subject", "Class type"].map(
        (f) => f + ": " + clean(data.get(f)),
      ),
      ...schoolRoutes.flatMap(({ name }) =>
        data.get(name) ? [name + ": " + clean(data.get(name))] : [],
      ),
      "Parent’s phone: " + number,
      "Please share the fees and timetable.",
    ].join("\n");
    window.open(
      wa + "?text=" + encodeURIComponent(message),
      "_blank",
      "noopener,noreferrer",
    );
    setReady(true);
    setError("");
  }
  const fields = [
    ["Grade", grades.map(String), "grade"],
    ["Medium", media, "medium"],
    ["Subject", subjects, "subject"],
    ["Class type", formats, "format"],
  ] as const;
  return (
    <Page
      label={notice}
      title="Join 2027"
      sub="For parents and guardians. Review the message in WhatsApp before sending it to Teacher Poornima."
    >
      <div className="columns">
        <form
          className="joinform"
          autoComplete="off"
          onSubmit={send}
          onInput={() => {
            setError("");
            setReady(false);
          }}
        >
          <label>
            Student name
            <input
              required
              maxLength={80}
              name="student"
              inputMode="text"
              autoCapitalize="words"
              enterKeyHint="next"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  e.currentTarget.form
                    ?.querySelector<HTMLSelectElement>("[name=Grade]")
                    ?.focus();
                }
              }}
              autoComplete="off"
              placeholder="Student’s name"
            />
          </label>
          <div className="grid form-choices gap-5">
            {fields.map(([label, items, key]) => (
              <label key={label}>
                {label}
                <select
                  name={label}
                  value={items[choices[key]]}
                  onChange={(event) => {
                    const index = event.currentTarget.selectedIndex;
                    setChoices((previous) => ({ ...previous, [key]: index }));
                  }}
                >
                  {items.map((item) => (
                    <option key={item} value={item}>
                      {key === "medium" && item === media[1]
                        ? "English · Edexcel"
                        : item}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {choices.medium === 1 && choices.grade >= 3 && (
            <SchoolOptions subject={choices.subject} />
          )}
          <label>
            Parent’s phone
            <input
              required
              type="tel"
              inputMode="tel"
              enterKeyHint="send"
              maxLength={22}
              autoComplete="off"
              name="phone"
              placeholder="07X XXX XXXX"
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <div className="form-submit">
            <button className="primary" type="submit">
              Continue to WhatsApp <Send size={18} />
            </button>
          </div>
          {ready && (
            <p role="status">
              Send the draft in WhatsApp to complete your enquiry. If it didn’t
              open, allow pop-ups or call {phone}.
            </p>
          )}
          <small>
            This site doesn’t store the form. Continuing passes the details to
            WhatsApp, where the link may remain in your browser history.
          </small>
        </form>
        <aside className="summary space">
          <ShieldCheck />
          <h2>For families</h2>
          <p>{venue}</p>
          <p lang="si">{sinhalaVenue}</p>
          <a href="tel:+94769274356">{phone}</a>
          <p>Fees & timetable</p>
          <Message />
        </aside>
      </div>
    </Page>
  );
}
const faqs = [
  [
    "Which subjects and grades can I join?",
    "Science and Mathematics are available for Grades 6–11.",
  ],
  [
    "Which languages are available?",
    "Choose Sinhala medium or English Medium. English Medium classes follow the Edexcel syllabus.",
  ],
  [
    "What do the classes include?",
    "Theory classes and daily paper discussion.",
  ],
  [
    "Can I choose an individual class?",
    "Yes. Group and individual classes are available.",
  ],
  ["Where are the classes?", venue + " · " + sinhalaVenue],
  [
    "How do I join the 2027 classes?",
    "A parent or guardian can complete the Join 2027 form and send the prepared WhatsApp message to Teacher Poornima.",
  ],
  ["What are the fees and timetable?", ""],
];
export function FAQ() {
  const { english } = useMedium();
  const questions = english
    ? [
        [
          "Which Edexcel stage is right for my grade?",
          "Poornima’s classes follow Pearson Edexcel iLowerSecondary for Grades 6–8 and International GCSE for Grades 9–11.",
        ],
        [
          "Which subjects can I study in English?",
          "Science and Mathematics. Explore Biology, Chemistry and Physics in Science.",
        ],
        [
          "Does my child need to choose a Science route to start?",
          "No. For International GCSE we start with topics common to Double Award and separate Biology, Chemistry and Physics. In the linear course, these are the Paper 1 topics. For separate sciences, use the school’s subject specification to guide further Paper 2 practice.",
        ],
        [
          "Which Mathematics course and tier should I choose?",
          "Our starting point is International GCSE Mathematics A. We begin with skills shared by Foundation and Higher. If your school has set a tier, select it on the join form. If you’re unsure, choose ‘Not sure yet’ and bring the current textbook or topic list.",
        ],
        ...faqs.slice(2),
      ]
    : faqs;
  return (
    <Page title="Frequently asked questions" label="For families">
      <div className="faq">
        <MediumSwitch />
        <div className="medium-faq" key={Number(english)}>
          {english ? (
            <Link className="stage-link" to="/edexcel">
              Explore English Medium · Edexcel <ArrowRight size={18} />
            </Link>
          ) : (
            <p lang="si">{media[0]}</p>
          )}
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <ChevronDown />
              </summary>
              {a ? <p>{a}</p> : <Message />}
            </details>
          ))}
        </div>
        <JoinLink />
      </div>
    </Page>
  );
}
export function Contact() {
  return (
    <Page
      title="Contact Poornima"
      label="Class enquiries"
      sub="Call or send a WhatsApp message about joining a class."
    >
      <div className="contact grid md:grid-cols-3 gap-5">
        <a href="tel:+94769274356">
          <Phone />
          <h2>{phone}</h2>Call Teacher Poornima <ArrowUpRight />
        </a>
        <a href={wa} rel="noreferrer" target="_blank">
          <MessageCircle />
          <h2>WhatsApp</h2>Message us <ArrowUpRight />
        </a>
        <a
          href="https://www.google.com/maps/search/?api=1&query=Siyathra%20Angunakolapelessa"
          target="_blank"
          rel="noreferrer"
        >
          <MapPin />
          <h2>{venue}</h2>
          <p lang="si">{sinhalaVenue}</p>Search Google Maps <ArrowUpRight />
        </a>
      </div>
      <Fees />
    </Page>
  );
}
export function Privacy() {
  const [cleared, set] = useState(false);
  return (
    <Page title="Parents & privacy" label="A space for families">
      <article className="prose">
        <h2>Play together</h2>
        <p>
          Children can play without an account. The games have no advertising,
          analytics, messaging or external links. Use Calm mode for less motion.
          Sound starts muted. Where available, the games use teacher recordings
          or a local Sinhala voice on your device. No microphone is used.
        </p>
        <h2>What stays here</h2>
        <p>
          This browser saves game progress and your preferences for class
          medium, sound and motion. They stay on this device. Every eight petals
          earn a Full Bloom badge. Clearing browser storage removes them. If
          storage is blocked, progress may reset when you leave.
        </p>
        <button
          className="quiet"
          disabled={cleared}
          onClick={() => {
            save("petals", "0");
            save("rounds", "{}");
            set(true);
          }}
        >
          {cleared ? "Progress cleared" : "Clear game progress on this device"}
        </button>
        <h2>When a parent gets in touch</h2>
        <p>
          Only a parent or guardian should fill in the join form. This site does
          not save the form or submit it to a school server. Continuing to
          WhatsApp sends the entered details to WhatsApp in a link. You decide
          whether to send the draft to the teacher. The link may be kept in
          browser history.
        </p>
        <p>
          Calling, WhatsApp and Google Maps use separate services with their own
          privacy settings. The website host may process technical request data
          such as IP addresses to serve these pages. This website has no
          tracking scripts or tracking cookies.
        </p>
      </article>
    </Page>
  );
}
export function Lost() {
  return (
    <section className="space center lost">
      <Orbit />
      <h1>404</h1>
      <h2>A little off course</h2>
      <p>Let’s find a familiar star.</p>
      <Link className="primary" to="/">
        Back home <Compass />
      </Link>
    </section>
  );
}
export function Gift() {
  const [key, replay] = useState(0);
  return (
    <section className="space gift" key={key}>
      <Stars name />
      <h1>Poornima</h1>
      <LilyScene gift />
      <blockquote>
        You help so many others shine. This little universe was made for you.{" "}
        <span>— Ijaas</span>
      </blockquote>
      <button className="chip" onClick={() => replay(key + 1)}>
        <RotateCcw size={17} /> Replay
      </button>
    </section>
  );
}
