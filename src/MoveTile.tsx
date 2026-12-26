import { useRef, type ButtonHTMLAttributes, type PointerEvent } from "react";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> & {
  play: () => void;
  // Sliding tiles may only move along the axis to the adjacent empty square.
  step?: { x: number; y: number };
};

export function MoveTile({ play, step, ...button }: Props) {
  const origin = useRef<{
    x: number;
    y: number;
    pointer: number;
    box: DOMRect;
    bounds: DOMRect;
  } | null>(null);
  const moved = useRef(false);
  function clear(el: HTMLButtonElement) {
    origin.current = null;
    el.style.removeProperty("translate");
    el.classList.remove("moving");
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const start = origin.current;
    if (!start || e.pointerId !== start.pointer) return;
    const { box, bounds } = start;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) < 7 && !moved.current) return;
    moved.current = true;
    const x = step
      ? step.x * Math.min(box.width + 2, Math.max(0, dx * step.x))
      : Math.max(
          bounds.left - box.left,
          Math.min(dx, bounds.right - box.right),
        );
    const y = step
      ? step.y * Math.min(box.height + 2, Math.max(0, dy * step.y))
      : Math.max(
          bounds.top - box.top,
          Math.min(dy, bounds.bottom - box.bottom),
        );
    e.currentTarget.classList.add("moving");
    e.currentTarget.style.translate = x + "px " + y + "px";
  }
  return (
    <button
      {...button}
      type="button"
      draggable={false}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || origin.current) return;
        const el = e.currentTarget;
        moved.current = false;
        origin.current = {
          x: e.clientX,
          y: e.clientY,
          pointer: e.pointerId,
          box: el.getBoundingClientRect(),
          bounds: el.closest(".board")!.getBoundingClientRect(),
        };
        el.setPointerCapture(e.pointerId);
      }}
      onPointerMove={move}
      onPointerCancel={(e) => clear(e.currentTarget)}
      onLostPointerCapture={(e) => clear(e.currentTarget)}
      onPointerUp={(e) => {
        const start = origin.current;
        if (!start || start.pointer !== e.pointerId) return;
        const slots = e.currentTarget
          .closest(".round")
          ?.querySelector(".slots")
          ?.getBoundingClientRect();
        const drop = step
          ? (e.clientX - start.x) * step.x + (e.clientY - start.y) * step.y >
            start.box.width * 0.28
          : slots &&
            e.clientX >= slots.left &&
            e.clientX <= slots.right &&
            e.clientY >= slots.top - 12 &&
            e.clientY <= slots.bottom + 12;
        clear(e.currentTarget);
        if (moved.current && drop) play();
      }}
      onClick={(e) => {
        if (!moved.current || e.detail === 0) play();
      }}
    />
  );
}
