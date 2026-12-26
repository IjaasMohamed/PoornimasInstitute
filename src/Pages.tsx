import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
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
export function JoinLink({
  query = "",
  label = "Join 2027",
}: {
  query?: string;
  label?: string;
}) {
  const { calm } = useSettings();
  return (
    <Link
      viewTransition={!calm}
      to={"/join" + query}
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
function Eyebrow({ children }: { children: ReactNode }) {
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
      <source srcSet="/teacher.webp" type="image/webp" />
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
              <GraduationCap /> Grades 6–11 <i />{" "}
              <span lang="si">සිංහල මාධ්‍ය</span>{" "}
              <span className="amp">&amp;</span> English Medium
            </p>
            <p className="syllabus">Edexcel syllabus for English Medium</p>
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
            <img src="/lily.webp" width="720" height="480" alt="" />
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
  const [search] = useSearchParams();
  const [s, subject] = useState(choice(search.get("subject"), 1)),
    [m, medium] = useState(0),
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
          <Selector
            label="Medium"
            value={m}
            options={media}
            onChange={medium}
          />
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
function Fees() {
  return (
    <div className="fee">
      <b>Fees & timetable</b>
      <Message />
    </div>
  );
}
export function Journey() {
  const [current, select] = useState(0);
  return (
    <section className="space journey">
      <div className="wrap">
        <Eyebrow>Learning journey</Eyebrow>
        <h1>Follow your star</h1>
        <p>Pick a grade to explore your next class.</p>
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
          <Reveal key={current}>
            <h2>Grade {grades[current]}</h2>
            <p>Science & Mathematics · Theory and daily paper discussion</p>
          </Reveal>
          <JoinLink
            label={"Join Grade " + grades[current]}
            query={"?grade=" + current}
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
export function Join() {
  const [search] = useSearchParams();
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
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
              autoComplete="off"
              placeholder="Student’s name"
            />
          </label>
          <div className="grid sm:grid-cols-2 gap-5">
            {fields.map(([label, items, key]) => (
              <label key={label}>
                {label}
                <select
                  name={label}
                  defaultValue={
                    items[choice(search.get(key), items.length - 1)]
                  }
                >
                  {items.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <label>
            Parent’s phone
            <input
              required
              type="tel"
              inputMode="tel"
              maxLength={22}
              autoComplete="off"
              name="phone"
              placeholder="07X XXX XXXX"
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="primary" type="submit">
            Continue to WhatsApp <Send size={18} />
          </button>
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
  return (
    <Page title="Frequently asked questions" label="For families">
      <div className="faq">
        {faqs.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <ChevronDown />
            </summary>
            {a ? <p>{a}</p> : <Message />}
          </details>
        ))}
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
          This browser keeps your petal count, the next round of each game and
          sound and motion preferences. Every eight petals earn a Full Bloom
          badge. They do not sync across devices. Clearing browser storage
          removes them. If storage is blocked, progress may reset when you
          leave.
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
