"use client";

import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { APPS, icon } from "@/lib/apps";
import { Button } from "./ui";

const EASE = [0.16, 1, 0.3, 1] as const;
const WORDS = ["best apps.", "AI apps.", "unicorns."];

/** Constellation of particles that drift, link up, and get pushed away by the pointer. */
function ParticleField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, visible = true;
    const dpr = Math.min(devicePixelRatio, 2);
    const mouse = { x: -9999, y: -9999 };
    type P = { x: number; y: number; vx: number; vy: number; r: number };
    let ps: P[] = [];
    const resize = () => {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(110, (w * h) / 14000));
      ps = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: Math.random() * 1.6 + 0.4 }));
    };
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 140 * 140) { const f = (1 - Math.sqrt(d2) / 140) * 0.6; p.vx += (dx / 140) * f; p.vy += (dy / 140) * f; }
        p.vx *= 0.96; p.vy *= 0.96;
        p.vx += (Math.random() - 0.5) * 0.02; p.vy += (Math.random() - 0.5) * 0.02;
        p.x += p.vx + 0.05; p.y += p.vy;
        if (p.x < 0) p.x += w; if (p.x > w) p.x -= w; if (p.y < 0) p.y += h; if (p.y > h) p.y -= h;
      }
      for (let i = 0; i < ps.length; i++) {
        for (let j = i + 1; j < ps.length; j++) {
          const a = ps[i], b = ps[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
          if (d < 110 * 110) {
            ctx.strokeStyle = `rgba(160,140,255,${(1 - Math.sqrt(d) / 110) * 0.22})`;
            ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const p of ps) { ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
      if (visible && !reduce) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) tick(); });
    resize(); tick(); io.observe(cv);
    addEventListener("resize", resize); addEventListener("pointermove", onMove);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", resize); removeEventListener("pointermove", onMove); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 size-full [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />;
}

function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2600); return () => clearInterval(t); }, []);
  return (
    <span className="relative inline-grid overflow-hidden pb-[0.08em] align-top">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={WORDS[i]}
          className="text-grad col-start-1 row-start-1 whitespace-nowrap"
          initial={{ y: "100%", rotateX: -80, opacity: 0 }}
          animate={{ y: "0%", rotateX: 0, opacity: 1 }}
          exit={{ y: "-100%", rotateX: 80, opacity: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          {WORDS[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Portrait({ ready }: { ready: boolean }) {
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rX = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), { stiffness: 120, damping: 14 });
  const rY = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), { stiffness: 120, damping: 14 });
  const glare = useTransform([mx, my], ([x, y]: number[]) => `radial-gradient(circle at ${50 + x * 60}% ${50 + y * 60}%, rgba(255,255,255,.28), transparent 50%)`);

  useEffect(() => {
    const move = (e: PointerEvent) => { mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5); };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, [mx, my]);

  return (
    <motion.div
      className="relative mx-auto aspect-square w-[min(420px,78vw)] [perspective:1200px]"
      initial={{ opacity: 0, scale: 0.7, rotate: 8 }}
      animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : {}}
      transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
    >
      {/* Orbit ring with app icons */}
      <div className="absolute -inset-[16%] z-20 animate-spin-slow rounded-full border border-dashed border-white/10 pointer-events-none [&>a]:pointer-events-auto">
        {APPS.map((a, i) => {
          const ang = (i / APPS.length) * Math.PI * 2 - Math.PI / 4;
          return (
            <motion.a
              key={a.id}
              href={`#app-${a.id}`}
              className="absolute size-[clamp(48px,7vw,70px)] -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${50 + Math.cos(ang) * 50}%`, top: `${50 + Math.sin(ang) * 50}%` }}
              initial={{ scale: 0 }}
              animate={ready ? { scale: 1 } : {}}
              transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.8 + i * 0.12 }}
              whileHover={{ scale: 1.2 }}
              data-cursor={a.name}
            >
              <Image src={icon(a.id)} alt={a.name} width={140} height={140} className="size-full animate-[spin_18s_linear_infinite_reverse] rounded-[22%] shadow-[0_20px_40px_rgba(0,0,0,.55)] ring-1 ring-white/15" />
            </motion.a>
          );
        })}
      </div>

      <motion.div className="relative size-full" style={{ rotateX: rX, rotateY: rY }}>
        <div className="absolute -inset-3 animate-ang rounded-[44px] opacity-90 blur-[2px] [background:conic-gradient(from_var(--ang),#8b5cf6,#22d3ee,#f472b6,#8b5cf6)]" />
        <div className="absolute -inset-[9px] rounded-[42px] bg-ink" />
        <div className="absolute inset-0 overflow-hidden rounded-[36px]">
          <Image src="/assets/kuldeep.png" alt="Kuldeep Tanwar" fill priority sizes="420px" className="scale-105 object-cover" />
          <motion.div className="absolute inset-0 mix-blend-overlay" style={{ background: glare }} />
        </div>
      </motion.div>
        <motion.div
          className="glass absolute -left-10 bottom-[8%] flex items-center gap-3 rounded-2xl px-4 py-3 z-30 shadow-2xl"
          initial={{ opacity: 0, x: -30 }} animate={ready ? { opacity: 1, x: 0 } : {}} transition={{ delay: 1.3, duration: 0.8, ease: EASE }}
        >
          <span className="text-amber-400">★</span>
          <div><b className="font-display text-xl">4.8</b><small className="block text-xs text-fog">App Store rating</small></div>
        </motion.div>
        <motion.div
          className="glass absolute -right-8 -top-6 flex items-center gap-3 rounded-2xl px-4 py-3 z-30 shadow-2xl"
          initial={{ opacity: 0, y: -30 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ delay: 1.45, duration: 0.8, ease: EASE }}
        >
          🚀<div><b className="font-display text-xl">12+ yrs</b><small className="block text-xs text-fog">shipping apps</small></div>
        </motion.div>
    </motion.div>
  );
}

export default function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.85]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const blur = useTransform(scrollYProgress, [0, 1], ["blur(0px)", "blur(10px)"]);

  const line = (d: number) => ({
    initial: { y: "115%" },
    animate: ready ? { y: "0%" } : {},
    transition: { duration: 1.3, ease: EASE, delay: d },
  });

  return (
    <section ref={ref} id="top" className="relative flex min-h-svh items-center overflow-hidden pb-20 pt-32">
      <ParticleField />
      <motion.div style={{ y, scale, opacity, filter: blur }} className="relative mx-auto grid w-full max-w-[1240px] items-center gap-20 px-6 md:px-8 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1, ease: EASE, delay: 0.1 }}
            className="glass mb-8 inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-sm text-fog"
          >
            <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-green-500" /><span className="relative size-2 rounded-full bg-green-500" /></span>
            Founder @ Arleven Studios · Available for projects
          </motion.div>
          <h1 className="text-[clamp(46px,6.6vw,100px)] font-extrabold">
            <span className="block overflow-hidden pb-[0.06em]"><motion.span className="inline-block" {...line(0.15)}>I build</motion.span></span>
            <span className="block overflow-hidden pb-[0.06em]"><motion.span className="inline-block" {...line(0.25)}>the world&apos;s</motion.span></span>
            <span className="block overflow-hidden"><motion.span className="inline-block" {...line(0.35)}><RotatingWord /></motion.span></span>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1, ease: EASE, delay: 0.6 }}
            className="mb-10 mt-8 max-w-[540px] text-lg text-fog md:text-xl"
          >
            Mobile app specialist with <b className="text-white">12+ years</b> of experience, <b className="text-white">100+ apps</b> launched and <b className="text-white">$100M+ in product value</b>. I take startups from <b className="text-white">0 to unicorn</b>.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1, ease: EASE, delay: 0.75 }} className="flex flex-wrap gap-3">
            <Button href="#apps">See my apps ↓</Button>
            <Button href="#contact" variant="ghost">Start a project</Button>
          </motion.div>
        </div>
        <Portrait ready={ready} />
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 1.6 }}
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-xs uppercase tracking-[0.2em] text-fog md:flex"
      >
        Scroll
        <span className="relative h-12 w-px overflow-hidden bg-white/10">
          <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-white" animate={{ y: ["-100%", "200%"] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }} />
        </span>
      </motion.div>
    </section>
  );
}
