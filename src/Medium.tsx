import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { read, save, useSettings } from "./settings";

export const stages = ["iLowerSecondary", "International GCSE"];
export const ranges = ["Grades 6–8", "Grades 9–11"];
const Medium = createContext({
  english: false,
  select: (_english: boolean) => {},
});
export const useMedium = () => useContext(Medium);

export function MediumProvider({
  path,
  children,
}: {
  path: string;
  children: ReactNode;
}) {
  const [preference, remember] = useState(() => read("medium") === "english");
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const routeValue =
    path === "/edexcel"
      ? "1"
      : ["/classes", "/join"].includes(path)
        ? params.get("medium")
        : null;
  const english = routeValue === "1" || (routeValue !== "0" && preference);
  useEffect(() => {
    if (routeValue === "0" || routeValue === "1") {
      remember(english);
      save("medium", english ? "english" : "sinhala");
    }
  }, [english, routeValue]);
  function select(next: boolean) {
    save("medium", next ? "english" : "sinhala");
    remember(next);
    if (path === "/edexcel" && !next) navigate("/classes?medium=0");
    else if (routeValue !== null && path !== "/edexcel") {
      const copy = new URLSearchParams(params);
      copy.set("medium", next ? "1" : "0");
      setParams(copy, { replace: true, preventScrollReset: true });
    }
  }
  return (
    <Medium.Provider value={{ english, select }}>{children}</Medium.Provider>
  );
}

export function MediumSwitch({ compact = false }: { compact?: boolean }) {
  const { english, select } = useMedium();
  return (
    <div
      role="group"
      aria-label="Class medium"
      className={"medium-toggle " + (compact ? "mini" : "")}
      data-english={english}
    >
      {["Sinhala", "English · Edexcel"].map((name, i) => (
        <button
          type="button"
          key={name}
          aria-pressed={english === (i === 1)}
          onClick={() => select(i === 1)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

export function Doorways() {
  const { calm } = useSettings();
  return (
    <div className="doorways" aria-label="Choose your class medium">
      {[
        ["සිංහල මාධ්‍ය", "/classes?medium=0"],
        ["English Medium · Edexcel", "/edexcel"],
      ].map(([title, to], i) => (
        <Link key={to} viewTransition={!calm} to={to} className="door tilt">
          <span lang={i ? "en" : "si"}>{title}</span>
          <ArrowUpRight size={19} aria-hidden />
        </Link>
      ))}
    </div>
  );
}
