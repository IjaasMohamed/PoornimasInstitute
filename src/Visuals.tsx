import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { lowPower, touchDevice, useSettings } from "./settings";
const Flower = lazy(() => import("./Flower"));
class SafeScene extends Component<
  { children: ReactNode; onFail: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export function Reveal({ children }: { children: ReactNode }) {
  const { calm } = useSettings();
  const node = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = node.current;
    if (!el || calm || !window.IntersectionObserver) return;
    let cancelled = false;
    let stop = () => {};
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (touchDevice() || lowPower()) {
        el.classList.add("revealing");
        return;
      }
      void import("motion/mini")
        .then(({ animate }) => {
          if (cancelled) return;
          const controls = animate(
            el,
            {
              opacity: [0, 1],
              transform: ["translateY(16px)", "translateY(0)"],
            },
            { duration: 0.46 },
          );
          stop = () => controls.cancel();
        })
        .catch(() => {
          /* Content is already visible without motion. */
        });
    });
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
      stop();
      el.classList.remove("revealing");
    };
  }, [calm]);
  return <div ref={node}>{children}</div>;
}
export function LilyScene({ gift = false }: { gift?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, set] = useState(false),
    [live, ready] = useState(false),
    [enable, start] = useState(false);
  const { calm } = useSettings();
  useEffect(() => {
    if (calm) ready(false);
    const ob = new IntersectionObserver(([e]) => {
      set(e.isIntersecting);
      if (
        e.isIntersecting &&
        !enable &&
        !calm &&
        !lowPower() &&
        "WebGL2RenderingContext" in window
      ) {
        const c = document.createElement("canvas"),
          gl = (() => {
            try {
              return c.getContext("webgl2");
            } catch {
              return null;
            }
          })();
        if (gl) {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
          start(true);
        }
      }
    });
    ob.observe(ref.current!);
    return () => ob.disconnect();
  }, [calm, enable]);
  return (
    <div
      ref={ref}
      className={
        "lilyscene " + (active ? "active " : "") + (live && !calm ? "live" : "")
      }
      role="img"
      aria-label="A blue water lily opening in starlight"
    >
      <img
        alt=""
        src={gift || active ? "/sizes/lily-640.webp" : "/sizes/lily-360.webp"}
        width="720"
        height="480"
        loading={gift ? "eager" : "lazy"}
      />
      {enable && !calm && (
        <SafeScene onFail={() => ready(false)}>
          <Suspense fallback={null}>
            <Flower
              active={active}
              gift={gift}
              onReady={() => ready(true)}
              onLost={() => ready(false)}
            />
          </Suspense>
        </SafeScene>
      )}
    </div>
  );
}
export function Stars({ name = false }: { name?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { calm } = useSettings();
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!;
    const weak = lowPower() || touchDevice();
    const dots: number[][] = [];
    if (name) {
      const mask = document.createElement("canvas");
      mask.width = 830;
      mask.height = 176;
      const pen = mask.getContext("2d")!;
      pen.font = "bold 147px Georgia";
      pen.fillStyle = "white";
      pen.textAlign = "center";
      pen.fillText("Poornima", 415, 132);
      const data = pen.getImageData(0, 0, 830, 176).data;
      for (let y = 0; y < 176; y += weak ? 6 : 4)
        for (let x = 0; x < 830; x += weak ? 6 : 4)
          if (data[(830 * y + x) * 4 + 3] > 70)
            dots.push([
              x + Math.random() * 3 - 1.5,
              y + Math.random() * 3 - 1.5,
            ]);
    }
    let active = false,
      raf = 0,
      t0 = performance.now(),
      last = 0;
    const points = Array.from(
      { length: name ? dots.length : weak ? 34 : 134 },
      (_, i) => [Math.random(), Math.random(), Math.random() * 5, i % 3],
    );
    function resize() {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      if (calm) paint(t0 + 3500);
    }
    function paint(now: number) {
      const w = canvas.width,
        h = canvas.height;
      const t = (now - t0) * 0.001;
      ctx.clearRect(0, 0, w, h);
      const k = calm ? 1 : Math.min(t / 2, 1);
      const scale = Math.min((0.98 * w) / 830, 1);
      points.forEach(([rx, ry, r, j], i) => {
        let x = rx * w,
          y = ry * h;
        if (name) {
          const [a, b] = dots[i];
          x += ((a - 415) * scale + w / 2 - x) * (1 - (1 - k) ** 3);
          y += ((b - 83) * scale + h * 0.5 - y) * (1 - (1 - k) ** 3);
        } else {
          const theta = i * 0.309 + t * 0.16,
            phi = j * 2.09 + t * 0.04;
          const u = Math.cos(theta) * 51,
            v = Math.sin(theta) * 18;
          const type = Math.floor(t / 5) % 4;
          const strength = calm ? 1 : Math.min(1, t % 5, 5 - (t % 5));
          const z = Math.min(Math.max(w / 1120, 0.48), 1);
          let dx = u * Math.cos(phi) - v * Math.sin(phi),
            dy = u * Math.sin(phi) + v * Math.cos(phi);
          if (type === 1) {
            dx = j ? u * 1.35 : Math.cos(theta) * 29;
            dy = j ? v * 0.8 - u * 0.23 : Math.sin(theta) * 29;
          }
          if (type === 2) {
            dx = j === 0 ? u * 0.8 : j === 1 ? -19 + v * 0.17 : 19 + v * 0.17;
            dy = j === 0 ? -29 : u * 0.59;
          }
          if (type === 3) {
            const pts = [
              [-40, 0],
              [-21, 26],
              [9, -31],
              [41, -31],
            ];
            dx = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * rx;
            dy = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * rx;
          }
          x += (w * 0.565 + dx * z - x) * strength;
          y += (h * 0.27 + dy * z - y) * strength;
        }
        ctx.globalAlpha = 0.54 + 0.36 * Math.sin(t * 1.5 + r);
        ctx.fillStyle = j === 0 ? "#ffcfb2" : j === 1 ? "#8af8ff" : "#ffffff";
        ctx.beginPath();
        ctx.arc(
          x,
          y,
          name ? Math.max(0.7, scale * (0.92 + 0.21 * r)) : r * 0.18 + 0.46,
          0,
          7,
        );
        ctx.fill();
      });
    }
    function frame(now: number) {
      if (!active || calm) return;
      if (now - last > (weak ? 52 : 28)) {
        paint(now);
        last = now;
      }
      raf = requestAnimationFrame(frame);
    }
    const ob = new IntersectionObserver(([e]) => {
      active = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (active && !calm) raf = requestAnimationFrame(frame);
    });
    ob.observe(canvas);
    resize();
    window.addEventListener("resize", resize);
    return () => {
      ob.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [name, calm]);
  return <canvas ref={ref} aria-hidden className="stars" />;
}
// A short particle reveal layered over the original portrait.
export function Stardust() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext("2d")!;
    const w = (el.width = el.clientWidth),
      h = (el.height = el.clientHeight);
    const points = Array.from(
      { length: lowPower() ? 50 : touchDevice() ? 105 : 460 },
      () => {
        const y = Math.random(),
          x = 0.47 + (Math.random() - 0.5) * (0.33 + 0.56 * y);
        return [
          x,
          y,
          Math.random() * 6.28,
          Math.random() * 0.36,
          Math.random() * 1.45 + 0.7,
        ];
      },
    );
    let id = 0,
      first = 0;
    function draw(now: number) {
      first ||= now;
      const t = (now - first) / 1000;
      ctx.clearRect(0, 0, w, h);
      points.forEach(([x, y, angle, delay, size], i) => {
        const k = Math.min(1, Math.max(0, (t - delay) * 1.45));
        if (!k || k === 1) return;
        const r = (1 - k) ** 2 * 0.42;
        ctx.globalAlpha = Math.sin(k * Math.PI) * 0.92;
        ctx.fillStyle = ["#fff0cd", "#94fff9", "#e3caff"][i % 3];
        ctx.beginPath();
        ctx.arc(
          (x + Math.cos(angle) * r) * w,
          (y + Math.sin(angle) * r) * h,
          size,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      });
      if (t < 1.1) id = requestAnimationFrame(draw);
    }
    const timer = setTimeout(() => {
      id = requestAnimationFrame(draw);
    }, 780);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(id);
    };
  }, []);
  return <canvas aria-hidden ref={ref} className="dust" />;
}
export function Intro({ onEnd }: { onEnd: () => void }) {
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    const timer = setTimeout(() => end.current(), 1550);
    const skip = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Tab") end.current();
    };
    const scroll = () => end.current();
    window.addEventListener("keydown", skip);
    window.addEventListener("scroll", scroll, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return (
    <div className="intro">
      <div className="seed" />
      <img src="/sizes/lily-360.webp" width="720" height="480" alt="" />
      <b>Poornima Abeedeera</b>
      <button onClick={onEnd}>Skip intro →</button>
    </div>
  );
}
export function useEffects(calm: boolean, path: string) {
  useEffect(() => {
    if (calm) return;
    let destroy: () => void = () => {},
      gone = false;
    const pointerFX =
      !touchDevice() && matchMedia("(pointer:fine) and (hover:hover)").matches;
    if (!lowPower() && pointerFX) {
      void import("lenis").then(({ default: Lenis }) => {
        if (gone) return;
        const scroll = new Lenis({
          autoRaf: true,
          duration: 0.85,
          anchors: true,
          prevent: (e) => e.closest(".board,.mobile-nav") !== null,
        });
        destroy = () => scroll.destroy();
      });
    }
    const pause = new IntersectionObserver((entries) =>
      entries.forEach((e) =>
        e.target.classList.toggle("paused", !e.isIntersecting),
      ),
    );
    document
      .querySelectorAll(".lake-lily,.choices")
      .forEach((el) => pause.observe(el));
    let last = 0;
    function pointer(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const target = (e.target as Element).closest<HTMLElement>(
        ".tilt,.magnetic",
      );
      if (target && e.pointerType === "mouse") {
        const b = target.getBoundingClientRect(),
          x = (e.clientX - b.left) / b.width - 0.5,
          y = (e.clientY - b.top) / b.height - 0.5;
        target.style.transform = target.matches(".tilt")
          ? "perspective(850px) rotateY(" +
            x * 8 +
            "deg) rotateX(" +
            -y * 8 +
            "deg)"
          : "translate(" + x * 8 + "px," + y * 7 + "px)";
        target.onpointerleave = () => (target.style.transform = "");
      }
      if (
        performance.now() - last < 42 ||
        lowPower() ||
        !(e.target as Element).closest(".space") ||
        (e.target as Element).closest(".board")
      )
        return;
      last = performance.now();
      burst(e, false);
    }
    function burst(e: PointerEvent, ripple = true) {
      if (
        (e.target as Element).closest(
          "input,select,canvas,.board,.mobile-nav",
        ) ||
        lowPower()
      )
        return;
      const dot = document.createElement("i");
      dot.className = ripple ? "ripple" : "trail";
      dot.style.left = e.clientX + "px";
      dot.style.top = e.clientY + "px";
      document.body.append(dot);
      dot.animate(
        [
          { opacity: 0.68, transform: "scale(1)" },
          {
            opacity: 0,
            transform: ripple ? "scale(5)" : "translateY(-12px) scale(.2)",
          },
        ],
        { duration: 500 },
      ).onfinish = () => dot.remove();
    }
    let revert = () => {};
    if (pointerFX && !lowPower())
      void import("gsap").then(({ gsap }) => {
        if (gone) return;
        const group = gsap.context(() => {
          if (document.querySelector(".notice,.top h1"))
            gsap.from(
              ".notice, .hero-copy h1, .hero-copy p, .hero-copy .actions, .top h1, .top p",
              {
                duration: 0.65,
                y: 14,
                opacity: 0,
                stagger: 0.07,
                ease: "power3.out",
                clearProps: "all",
              },
            );
        });
        revert = () => group.revert();
      });
    if (pointerFX)
      window.addEventListener("pointermove", pointer, { passive: true });
    window.addEventListener("pointerdown", burst, { passive: true });
    return () => {
      gone = true;
      pause.disconnect();
      destroy();
      revert();
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("pointerdown", burst);
    };
  }, [calm, path]);
}
