import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useSettings } from "./settings";
export function Trace({
  letter,
  win,
  done,
}: {
  letter: string;
  win: () => void;
  done: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [percent, set] = useState(0);
  const { calm } = useSettings();
  const live = useRef({ calm, done, win });
  live.current = { calm, done, win };
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext("2d", { willReadFrequently: true })!;
    let disposed = false,
      ready = false,
      ink: ImageData,
      points: number[] = [],
      prev: number[] | null = null;
    let x = 180,
      y = 180,
      finished = false,
      painted = 0;
    const visited = new Set<number>();
    async function start() {
      await document.fonts
        .load('700 220px "Noto Sans Sinhala Variable"', letter)
        .catch(() => []);
      if (disposed) return;
      ctx.clearRect(0, 0, 360, 360);
      set(0);
      ctx.font = '700 220px "Noto Sans Sinhala Variable"';
      const t = ctx.measureText(letter);
      const k =
        292 /
        Math.max(
          t.actualBoundingBoxRight + t.actualBoundingBoxLeft,
          t.actualBoundingBoxAscent + t.actualBoundingBoxDescent,
        );
      ctx.save();
      ctx.translate(180, 180);
      ctx.scale(k, k);
      ctx.fillStyle = "#cbd8fa";
      ctx.fillText(
        letter,
        (t.actualBoundingBoxLeft - t.actualBoundingBoxRight) / 2,
        (t.actualBoundingBoxAscent - t.actualBoundingBoxDescent) / 2,
      );
      ctx.restore();
      ink = ctx.getImageData(0, 0, 360, 360);
      for (let j = 3; j < 360; j += 6)
        for (let i = 3; i < 360; i += 6)
          if (ink.data[(j * 360 + i) * 4 + 3] > 100) points.push(j * 360 + i);
      if (points.length) {
        x = points[0] % 360;
        y = Math.floor(points[0] / 360);
        ready = true;
      }
    }
    function mark(px: number, py: number) {
      if (
        !ready ||
        finished ||
        live.current.done ||
        px < 0 ||
        px >= 360 ||
        py < 0 ||
        py >= 360
      )
        return;
      const on = ink.data[4 * (Math.floor(py) * 360 + Math.floor(px)) + 3] > 60;
      if (on) {
        ctx.fillStyle = "#6545d9";
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fill();
        if (!live.current.calm && painted % 6 === 0) {
          ctx.fillStyle = "#fff1a2";
          ctx.font = "17px sans-serif";
          ctx.fillText("✦", px - 6, py + 5);
        }
        painted++;
        for (const p of points)
          if (Math.hypot((p % 360) - px, Math.floor(p / 360) - py) < 22)
            visited.add(p);
      } else return;
      const score = visited.size / points.length;
      set(Math.min(100, Math.floor((100 * score) / 0.76)));
      if (score >= 0.76) {
        finished = true;
        set(100);
        live.current.win();
      }
    }
    function pointer(e: PointerEvent) {
      if (!e.isPrimary || !el.hasPointerCapture(e.pointerId)) return;
      const box = el.getBoundingClientRect();
      x = ((e.clientX - box.left) * 360) / box.width;
      y = ((e.clientY - box.top) * 360) / box.height;
      const [a, b] = prev ?? [x, y],
        steps = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 6));
      for (let j = 1; j <= steps; j++)
        mark(a + ((x - a) * j) / steps, b + ((y - b) * j) / steps);
      prev = [x, y];
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      el.setPointerCapture(e.pointerId);
      prev = null;
      pointer(e);
    }
    function release(e: PointerEvent) {
      if (e.isPrimary) prev = null;
    }
    function key(e: KeyboardEvent) {
      if ((e.key !== " " && e.key !== "Enter") || !ready) return;
      e.preventDefault();
      const next = points.find((p) => !visited.has(p));
      if (next !== undefined) mark(next % 360, Math.floor(next / 360));
    }
    void start();
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", pointer);
    el.addEventListener("lostpointercapture", release);
    el.addEventListener("keydown", key);
    return () => {
      disposed = true;
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", pointer);
      el.removeEventListener("lostpointercapture", release);
      el.removeEventListener("keydown", key);
    };
  }, [letter]);
  return (
    <div className="trace">
      <canvas
        ref={ref}
        width="360"
        height="360"
        tabIndex={0}
        aria-label={"Trace " + letter + " or press Space to follow the letter"}
      />
      <progress value={percent} max={100} aria-label="Tracing progress" />
      <span>{percent}%</span>
    </div>
  );
}
export function Restart({ reset }: { reset: () => void }) {
  return (
    <button className="chip" onClick={reset}>
      <RotateCcw size={17} /> Restart
    </button>
  );
}
