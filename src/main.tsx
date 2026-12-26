import "@fontsource-variable/sora/wght.css";
import "@fontsource-variable/noto-sans-sinhala/wght.css";
import "@fontsource/caveat/latin-600.css";
import "lenis/dist/lenis.css";
import "./style.css";
import "./pathway.css";
import { MediumProvider, MediumSwitch } from "./Medium";
import {
  lazy,
  Suspense,
  useEffect,
  useState,
  useLayoutEffect,
  useRef,
} from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
  Link,
  NavLink,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { Moon, Menu, X, Sun } from "lucide-react";
import {
  Home,
  About,
  Classes,
  Journey,
  Join,
  FAQ,
  Contact,
  Privacy,
  Gift,
  Lost,
  JoinLink,
} from "./Pages";
import { games, menu, meta } from "./data";
import { read, save, Settings, useSettings } from "./settings";
import { silence } from "./sound";
import { useEffects } from "./Visuals";
const Edexcel = lazy(() => import("./Edexcel"));
const Games = lazy(() => import("./Games"));
function Brand() {
  return (
    <Link to="/" className="brand">
      <img src="/favicon.svg" width="50" height="50" alt="" />
      <span>
        Poornima’s<small>INSTITUTE</small>
      </span>
    </Link>
  );
}
function Header({ safe }: { safe: boolean }) {
  const [open, show] = useState(false);
  const { calm, toggleCalm } = useSettings();
  const button = useRef<HTMLButtonElement>(null);
  function dismiss() {
    show(false);
    requestAnimationFrame(() => button.current?.focus({ preventScroll: true }));
  }
  useLayoutEffect(() => {
    if (!open) return;
    const wide = matchMedia("(min-width: 1141px)");
    const resize = () => {
      if (wide.matches) show(false);
    };
    wide.addEventListener("change", resize);
    const background = document.querySelectorAll<HTMLElement>(
      "#content,footer,.mast .brand,.mast .tools,.skip",
    );
    background.forEach((el) => {
      el.inert = true;
    });
    document.documentElement.classList.add("menu-open");
    return () => {
      document.documentElement.classList.remove("menu-open");
      background.forEach((el) => {
        el.inert = false;
      });
      wide.removeEventListener("change", resize);
    };
  }, [open]);
  useEffect(() => {
    if (open)
      document
        .querySelector<HTMLElement>("#main-links a")
        ?.focus({ preventScroll: true });
    const close = (e: KeyboardEvent) => {
      if (open && e.key === "Escape") {
        dismiss();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  const entries = safe
    ? [
        ["/", "Home"],
        ["/letters", "අකුරු ලෝකය"],
        ["/brain-lab", "Brain Lab"],
        ["/parents", "Parents & Privacy"],
      ]
    : menu;
  return (
    <header className="mast">
      <div className="wrap">
        <Brand />
        {open && <div className="menu-shade" aria-hidden onClick={dismiss} />}
        <nav
          aria-label="Main"
          id="main-links"
          className={open ? "mobile-nav" : ""}
          onKeyDown={(event) => {
            if (!open || event.key !== "Tab") return;
            const controls =
              event.currentTarget.querySelectorAll<HTMLElement>(
                "a,button:enabled",
              );
            const first = controls[0],
              last = controls[controls.length - 1];
            if (
              (event.shiftKey && event.target === first) ||
              (!event.shiftKey && event.target === last)
            ) {
              event.preventDefault();
              (event.shiftKey ? last : first).focus();
            }
          }}
          onClick={(event) => {
            if ((event.target as Element).closest("a")) show(false);
          }}
        >
          {entries.map(([path, label]) => (
            <NavLink
              lang={path === "/letters" ? "si" : "en"}
              end={path === "/"}
              key={path}
              to={path}
              viewTransition={!calm}
            >
              {label}
            </NavLink>
          ))}
          {!safe && <MediumSwitch compact />}
          {open && !safe && (
            <Link className="nav-parents" to="/parents">
              Parents & Privacy
            </Link>
          )}
          {open && (
            <button type="button" className="nav-dismiss" onClick={dismiss}>
              <X aria-hidden size={18} /> Close menu
            </button>
          )}
        </nav>
        <div className="tools">
          <button
            className="calm"
            disabled={matchMedia("(prefers-reduced-motion: reduce)").matches}
            aria-pressed={calm}
            onClick={toggleCalm}
            aria-label="Calm mode"
            title="Calm mode"
          >
            {calm ? <Sun size={18} /> : <Moon size={18} />}
            <span>Calm mode</span>
          </button>
          {!safe && <JoinLink />}
          <button
            ref={button}
            className="hamburger"
            onClick={() => show(!open)}
            aria-expanded={open}
            aria-controls="main-links"
            aria-label="Menu"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
function App() {
  const { pathname } = useLocation();
  let decoded = pathname;
  try {
    decoded = decodeURI(pathname);
  } catch {
    /* Show the 404 for malformed links. */
  }
  const path = decoded.toLowerCase().replace(/\/+$/, "") || "/";
  const safe = games.includes("/" + path.split("/")[1]);
  const secret = path === "/for-poornima";
  const [reduced, reduce] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [quiet, setQuiet] = useState(() => read("calm") === "on");
  const calm = quiet || reduced;
  const [mute, setMute] = useState(() => read("mute") !== "off");
  useEffects(calm, path);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    function change() {
      reduce(m.matches);
    }
    m.addEventListener("change", change);
    return () => m.removeEventListener("change", change);
  }, []);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("calmMode", calm);
  }, [calm]);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    const title = meta[path];
    document.title = (title || "Page not found") + " | Poornima's Institute";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = secret || !title ? "noindex,nofollow" : "index,follow";
    document.head.append(robots);
    const canonical = document.createElement("link");
    canonical.rel = "canonical";
    canonical.href = location.origin + path;
    document.head.append(canonical);
    document.getElementById("content")?.focus({ preventScroll: true });
    return () => {
      silence();
      robots.remove();
      canonical.remove();
    };
  }, [path, secret]);
  return (
    <Settings.Provider
      value={{
        calm,
        mute,
        toggleCalm: () => {
          if (reduced) return;
          save("calm", calm ? "off" : "on");
          setQuiet(!calm);
        },
        toggleMute: () => {
          silence();
          save("mute", mute ? "on" : "off");
          setMute(!mute);
        },
      }}
    >
      <MediumProvider path={path}>
        <a className="skip" href="#content">
          Skip to content
        </a>
        {!secret && <Header key={"header" + path} safe={safe} />}
        <main id="content" tabIndex={-1} key={path}>
          <Suspense
            fallback={
              <div className="space page center route-loading" role="status">
                Loading…
              </div>
            }
          >
            <Routes>
              <Route index element={<Home />} />
              <Route path="/classes" element={<Classes />} />
              <Route path="/edexcel" element={<Edexcel />} />
              <Route path="/about" element={<About />} />
              <Route path="/journey" element={<Journey />} />
              <Route path="/join" element={<Join />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/parents" element={<Privacy />} />
              <Route path="/for-poornima" element={<Gift />} />
              <Route path="/play" element={<Games />} />
              <Route path="/letters/:id?" element={<Games />} />
              <Route path="/brain-lab/:id?" element={<Games />} />
              <Route path="*" element={<Lost />} />
            </Routes>
          </Suspense>
        </main>
        {!secret && (
          <footer>
            <div className="wrap">
              <Brand />
              <div className="flex flex-wrap gap-6">
                {!safe && (
                  <>
                    <Link to="/about">Teacher</Link>
                    <Link to="/faq">FAQ</Link>
                    <Link to="/contact">Contact</Link>
                  </>
                )}
                <Link to="/parents">Parents & Privacy</Link>
              </div>
            </div>
          </footer>
        )}
      </MediumProvider>
    </Settings.Provider>
  );
}
const router = createBrowserRouter([{ path: "*", element: <App /> }]);
createRoot(document.getElementById("root")!).render(
  <RouterProvider router={router} />,
);
