"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { DemoCard } from "../AppShowcase";

const INKS = ["#7c3aed", "#ef4444", "#16a34a", "#2563eb", "#f59e0b", "#111827"];

/** A real drawing page: sketch with your finger or mouse, flip to a new page, record narration. */
export default function MyStoryDemo() {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const inView = useInView(wrap, { once: true, margin: "-20% 0px" });
  const [ink, setInk] = useState(INKS[0]);
  const [page, setPage] = useState(1);
  const [flipping, setFlipping] = useState(false);
  const [rec, setRec] = useState(false);
  const [secs, setSecs] = useState(0);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const drewOnce = useRef(false);

  const ctx = () => cv.current!.getContext("2d")!;
  const fit = () => {
    const c = cv.current!; const dpr = Math.min(devicePixelRatio, 2);
    c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr;
    const x = ctx(); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.lineCap = "round"; x.lineJoin = "round"; x.lineWidth = 4;
  };
  useEffect(() => { fit(); addEventListener("resize", fit); return () => removeEventListener("resize", fit); }, []);

  // Auto-sketch a little sun + "Hi!" so the page is alive before anyone touches it
  useEffect(() => {
    if (!inView || drewOnce.current) return;
    drewOnce.current = true;
    const x = ctx(); const W = cv.current!.clientWidth;
    const cx = W - 60, cy = 50, strokes: [number, number][][] = [];
    strokes.push(Array.from({ length: 40 }, (_, i) => [cx + Math.cos((i / 39) * Math.PI * 2) * 22, cy + Math.sin((i / 39) * Math.PI * 2) * 22]));
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; strokes.push([[cx + Math.cos(a) * 30, cy + Math.sin(a) * 30], [cx + Math.cos(a) * 42, cy + Math.sin(a) * 42]]); }
    // "Hi!" as simple strokes
    const hx = 26, hy = 40;
    strokes.push([[hx, hy], [hx, hy + 44]], [[hx, hy + 22], [hx + 24, hy + 22]], [[hx + 24, hy], [hx + 24, hy + 44]], [[hx + 40, hy + 18], [hx + 40, hy + 44]], [[hx + 40, hy + 8], [hx + 40, hy + 9]], [[hx + 56, hy], [hx + 56, hy + 30]], [[hx + 56, hy + 42], [hx + 56, hy + 43]]);
    let s = 0, p = 1, raf = 0;
    const step = () => {
      if (s >= strokes.length) return;
      const st = strokes[s];
      x.strokeStyle = s < 9 ? "#f59e0b" : "#7c3aed";
      x.beginPath(); x.moveTo(st[p - 1][0], st[p - 1][1]); x.lineTo(st[Math.min(p, st.length - 1)][0], st[Math.min(p, st.length - 1)][1]); x.stroke();
      p++; if (p >= st.length) { s++; p = 1; }
      raf = requestAnimationFrame(step);
    };
    const t = setTimeout(() => (raf = requestAnimationFrame(step)), 600);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); };
  }, [inView]);

  useEffect(() => {
    if (!rec) return;
    setSecs(0);
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [rec]);

  const pos = (e: React.PointerEvent) => { const r = cv.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const down = (e: React.PointerEvent) => { drawing.current = true; last.current = pos(e); cv.current!.setPointerCapture(e.pointerId); };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current || !last.current) return;
    const p = pos(e), x = ctx();
    x.strokeStyle = ink; x.beginPath(); x.moveTo(last.current.x, last.current.y);
    x.quadraticCurveTo(last.current.x, last.current.y, (p.x + last.current.x) / 2, (p.y + last.current.y) / 2); x.lineTo(p.x, p.y); x.stroke();
    last.current = p;
  };
  const up = () => { drawing.current = false; last.current = null; };

  const flip = () => {
    if (flipping) return;
    setFlipping(true);
    setTimeout(() => { const c = cv.current!; ctx().clearRect(0, 0, c.width, c.height); setPage((p) => p + 1); }, 450);
    setTimeout(() => setFlipping(false), 900);
  };

  return (
    <div ref={wrap}>
      <DemoCard title={`My book · page ${page}`} hint="✏️ draw on the page">
        <div className="relative [perspective:1200px]">
          <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-xl bg-[#e9dfc4]" />
          <motion.div
            className="relative origin-left rounded-xl bg-[#fdf6e3] shadow-[inset_0_0_0_3px_var(--c1)] [transform-style:preserve-3d]"
            animate={flipping ? { rotateY: [0, -100, 0], x: [0, -10, 0] } : { rotateY: 0 }}
            transition={{ duration: 0.9, ease: [0.7, 0, 0.2, 1] }}
          >
            <div className="pointer-events-none absolute inset-0 rounded-xl [background:repeating-linear-gradient(transparent_0_27px,rgba(37,99,235,.12)_27px_28px)]" />
            <div className="pointer-events-none absolute left-3 top-2 font-display text-[11px] font-bold text-[#7c3aed]/60">MY STORY · by you</div>
            <canvas
              ref={cv}
              data-lenis-prevent
              data-cursor="Draw"
              className="relative block h-[150px] w-full touch-none rounded-xl"
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}
            />
            <div className="pointer-events-none absolute bottom-1.5 right-3 text-[10px] text-black/40">{page}</div>
          </motion.div>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          {INKS.map((c) => (
            <motion.button key={c} whileTap={{ scale: 0.8 }} onClick={() => setInk(c)} className="size-6 rounded-full ring-offset-2 ring-offset-[#101016] transition" style={{ background: c, boxShadow: ink === c ? `0 0 0 2px #101016, 0 0 0 4px ${c}` : "none" }} aria-label={`ink ${c}`} />
          ))}
          <motion.button whileTap={{ scale: 0.9 }} onClick={flip} className="ml-auto rounded-full border border-white/15 px-3 py-1 text-xs font-semibold">Flip page ↷</motion.button>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setRec(!rec)}
            className={`grid size-9 shrink-0 place-items-center rounded-full ${rec ? "bg-red-500 animate-pulse-ring text-red-500/60" : "bg-white/10"}`}
            aria-label="Record narration"
          >
            <span className="text-white">🎙️</span>
          </motion.button>
          <div className="flex h-7 flex-1 items-center gap-[3px]">
            {Array.from({ length: 28 }).map((_, i) => (
              <span key={i} className={`w-[3px] flex-1 origin-center rounded-full bg-white/80 ${rec ? "animate-eq" : ""}`} style={{ height: rec ? "100%" : "18%", animationDuration: `${0.3 + ((i * 37) % 10) / 20}s`, animationDelay: `${-((i * 13) % 10) / 10}s` }} />
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.span key={String(rec)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="w-24 text-right text-[11px] tabular-nums text-fog">
              {rec ? `● Narrating 0:${String(secs).padStart(2, "0")}` : "Tap to narrate"}
            </motion.span>
          </AnimatePresence>
        </div>
      </DemoCard>
    </div>
  );
}
