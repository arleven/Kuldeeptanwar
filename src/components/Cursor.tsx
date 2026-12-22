"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";

type Mode = "default" | "hover" | "label";

/** Dot + trailing ring. Any element with data-cursor="Label" turns the ring into a labelled disc. */
export default function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 260, damping: 26, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 260, damping: 26, mass: 0.6 });
  const [mode, setMode] = useState<Mode>("default");
  const [label, setLabel] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    document.body.classList.add("has-cursor");
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement | null;
      const labelled = t?.closest<HTMLElement>("[data-cursor]");
      if (labelled) { setMode("label"); setLabel(labelled.dataset.cursor ?? ""); }
      else if (t?.closest("a, button, [role=button]")) setMode("hover");
      else setMode("default");
    };
    addEventListener("pointermove", move);
    return () => { removeEventListener("pointermove", move); document.body.classList.remove("has-cursor"); };
  }, [x, y]);

  if (!enabled) return null;
  const size = mode === "label" ? 96 : mode === "hover" ? 64 : 38;

  return (
    <>
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[200] size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white mix-blend-difference"
        style={{ x, y }}
      />
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[199] grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-xs font-semibold text-black"
        style={{ x: rx, y: ry }}
        animate={{
          width: size,
          height: size,
          backgroundColor: mode === "label" ? "rgba(255,255,255,1)" : mode === "hover" ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0)",
          borderColor: mode === "default" ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0)",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        initial={false}
      >
        <motion.span animate={{ opacity: mode === "label" ? 1 : 0, scale: mode === "label" ? 1 : 0.5 }}>{label}</motion.span>
      </motion.div>
    </>
  );
}
