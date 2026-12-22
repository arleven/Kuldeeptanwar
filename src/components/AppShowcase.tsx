"use client";

import { AnimatePresence, motion, type MotionValue, useInView, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { icon, shot, type AppItem } from "@/lib/apps";
import { setTheme } from "./Chrome";
import { AppleIcon, Stars } from "./ui";

const EASE = [0.16, 1, 0.3, 1] as const;

function Phone({ app, active, progress, entry }: { app: AppItem; active: number; progress: MotionValue<number>; entry: MotionValue<number> }) {
  // Full 360° spin while the section scrolls into view, then a gentle tilt that follows the scroll
  const rotateY = useTransform([entry, progress], ([e, p]: number[]) => -360 * (1 - e) + (p < 0.5 ? -18 + 36 * p : 18 * (p - 0.5) * 2));
  const rotateX = useTransform([entry, progress], ([e, p]: number[]) => 18 * (1 - e) + (6 - 12 * p));
  const spinScale = useTransform(entry, [0, 0.5, 1], [0.7, 0.85, 1]);
  const y = useTransform(progress, [0, 1], [60, -40]);
  const fanL = useTransform(progress, [0, 0.35], [0, 1]);
  const lx = useTransform(fanL, [0, 1], ["0%", "-40%"]);
  const rx = useTransform(fanL, [0, 1], ["0%", "40%"]);
  const lr = useTransform(fanL, [0, 1], [0, -12]);
  const rr = useTransform(fanL, [0, 1], [0, 12]);
  const fo = useTransform(fanL, [0, 1], [0, 0.75]);
  const width = app.classic ? "min(300px, 37vh, 62vw)" : "min(280px, 31vh, 56vw)";
  const side = (k: number) => (active + k) % 4 + 1;

  return (
    <div className="relative grid place-items-center [perspective:1600px]" data-cursor="Scroll">
      <div className="absolute aspect-square w-[150%] rounded-full opacity-40 blur-3xl" style={{ background: `radial-gradient(circle, ${app.c1}, transparent 65%)` }} />
      {/* fanned screenshots behind */}
      {[{ x: lx, r: lr, k: 1 }, { x: rx, r: rr, k: 2 }].map((f) => (
        <motion.div key={f.k} className={`absolute overflow-hidden rounded-[26px] bg-black shadow-2xl ${app.classic ? "aspect-[9/16]" : "aspect-[9/19.5]"}`} style={{ width: `calc(${width} * 0.8)`, x: f.x, rotate: f.r, opacity: fo }}>
          {[1, 2, 3, 4].map((n) => (
            <img key={n} src={shot(app.id, n)} alt="" className="absolute inset-0 size-full object-cover transition-opacity duration-700" style={{ opacity: side(f.k) === n ? 1 : 0 }} />
          ))}
        </motion.div>
      ))}
      <motion.div
        className={`relative z-10 [transform-style:preserve-3d] ${app.classic ? "aspect-[9/16]" : "aspect-[9/19.5]"}`}
        style={{ width, rotateY, rotateX, y, scale: spinScale }}
      >
        {/* Back of the phone, seen during the spin */}
        <div
          className={`absolute inset-0 grid place-items-center [backface-visibility:hidden] [transform:rotateY(180deg)] ${app.classic ? "rounded-[40px]" : "rounded-[50px]"}`}
          style={{ background: `linear-gradient(145deg, ${app.c1}, #111 55%, ${app.c2})`, boxShadow: `inset 0 0 0 1.5px rgba(255,255,255,.2), 0 0 90px -20px ${app.c1}` }}
        >
          <div className="absolute left-[9%] top-[5%] grid w-[38%] grid-cols-2 gap-[8%] rounded-[28%] bg-black/45 p-[8%] ring-1 ring-white/15">
            {[0, 1, 2].map((k) => <span key={k} className="aspect-square rounded-full bg-[radial-gradient(circle_at_35%_35%,#3a3f52,#050507_60%)] ring-2 ring-white/10" />)}
          </div>
          <div className="flex flex-col items-center gap-3">
            <img src={icon(app.id)} alt="" className="w-[34%] min-w-16 rounded-[22%] shadow-2xl" />
            <span className="font-display text-lg font-bold text-white/85">{app.name}{app.accent}</span>
          </div>
        </div>
        {/* Front: frame + screen */}
        <div
          className={`absolute inset-0 bg-gradient-to-br from-[#34343e] via-[#0b0b0f] to-[#24242c] p-[10px] [backface-visibility:hidden] ${app.classic ? "rounded-[40px]" : "rounded-[50px]"}`}
          style={{ boxShadow: `0 0 90px -20px ${app.c1}, inset 0 0 0 1.5px rgba(255,255,255,.14), 0 60px 120px -30px rgba(0,0,0,.9)` }}
        >
        {!app.classic && <div className="absolute left-1/2 top-5 z-20 h-6 w-[30%] -translate-x-1/2 rounded-full bg-black" />}
        <div className={`relative size-full overflow-hidden bg-black ${app.classic ? "rounded-[30px]" : "rounded-[40px]"}`}>
          <AnimatePresence initial={false}>
            <motion.img
              key={active}
              src={shot(app.id, active + 1)}
              alt={`${app.name} screenshot ${active + 1}`}
              className="absolute inset-0 size-full object-cover"
              initial={{ clipPath: "inset(100% 0% 0% 0%)", scale: 1.15 }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
              exit={{ opacity: 0.4, scale: 0.92, transition: { duration: 0.9 } }}
              transition={{ duration: 0.9, ease: EASE }}
            />
          </AnimatePresence>
          <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(115deg,rgba(255,255,255,.14),transparent_30%)]" />
        </div>
        </div>
      </motion.div>
    </div>
  );
}

function ExpertiseList({ app, active }: { app: AppItem; active: number }) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-fog">
        <span className="size-1.5 rounded-full" style={{ background: app.c2 }} /> Expertise this app shows
      </div>
      <ul className="space-y-1.5">
        {app.expertise.map((e, i) => {
          const on = i === active;
          return (
            <motion.li
              key={e.title}
              layout
              className={`overflow-hidden rounded-2xl border px-4 py-3 transition-colors duration-500 ${on ? "border-white/15 bg-white/[0.06]" : "border-transparent"}`}
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.7, ease: EASE }}
            >
              <motion.div layout="position" className="flex items-center gap-3">
                <span className={`grid size-8 shrink-0 place-items-center rounded-lg text-base transition-all duration-500 ${on ? "scale-110" : "opacity-50 grayscale"}`} style={{ background: on ? `linear-gradient(135deg, ${app.c1}, ${app.c2})` : "rgba(255,255,255,.06)" }}>
                  {e.icon}
                </span>
                <span className={`font-semibold transition-colors duration-500 ${on ? "text-white" : "text-white/45"}`}>{e.title}</span>
              </motion.div>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.p
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="pl-11 text-sm text-fog"
                  >
                    <span className="block pt-1.5">{e.detail}</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

export default function AppShowcase({ app, index, demo }: { app: AppItem; index: number; demo: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const { scrollYProgress: entryRaw } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const entry = useSpring(entryRaw, { stiffness: 90, damping: 22 });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(3, Math.max(0, Math.floor(v * 4.0001)))));

  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => { if (inView) setTheme(app.c1, app.c2); }, [inView, app.c1, app.c2]);

  const bgX = useTransform(p, [0, 1], ["10%", "-45%"]);
  const flip = index % 2 === 1;

  return (
    <section ref={ref} id={`app-${app.id}`} className="relative lg:h-[420vh]" style={{ ["--c1" as string]: app.c1, ["--c2" as string]: app.c2 }}>
      <div className="relative overflow-hidden py-24 lg:sticky lg:top-0 lg:flex lg:h-svh lg:items-center lg:py-0">
        {/* Giant name sliding behind */}
        <motion.div style={{ x: bgX }} className="pointer-events-none absolute top-1/2 -z-0 -translate-y-1/2 whitespace-nowrap font-display text-[24vw] font-extrabold leading-none text-outline">
          {app.name}{app.accent} {app.name}{app.accent}
        </motion.div>

        <div className="relative mx-auto grid w-full max-w-[1320px] items-center gap-12 px-6 md:px-8 lg:grid-cols-[1fr_auto_1fr] lg:gap-10">
          {/* Copy */}
          <div className={`relative z-20 ${flip ? "lg:order-3" : ""}`}>
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }} className="mb-5 flex items-center gap-4">
              <Image src={icon(app.id)} alt="" width={128} height={128} className="size-16 rounded-[22%] ring-1 ring-white/10" style={{ boxShadow: `0 16px 40px -10px ${app.c1}` }} />
              <div>
                <div className="font-display text-sm text-fog">0{index + 1} / 04</div>
                <div className="text-xs uppercase tracking-[0.14em] text-fog">{app.category}</div>
              </div>
            </motion.div>
            <motion.div className="overflow-hidden pb-1" initial="hide" whileInView="show" viewport={{ once: true }}>
              <motion.h3 variants={{ hide: { y: "110%" }, show: { y: "0%" } }} transition={{ duration: 1.1, ease: EASE }} className="text-[clamp(40px,4.6vw,68px)] font-extrabold">
                {app.name}
                <span style={{ background: `linear-gradient(100deg, ${app.c1}, ${app.c2})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{app.accent}</span>
              </motion.h3>
            </motion.div>
            <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2, duration: 1 }} className="mt-2 text-lg text-white/85">{app.tagline}</motion.p>
            <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3, duration: 1 }} className="mt-3 max-w-md text-[15px] text-fog">{app.desc}</motion.p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-3">
                <span className="font-display text-4xl font-extrabold">{app.rating}</span>
                <div><Stars rating={app.rating} /><small className="block text-xs text-fog">{app.ratingsLabel}</small></div>
              </div>
              <a href={app.url} target="_blank" rel="noopener" className="inline-flex items-center gap-2.5 rounded-xl bg-white py-2.5 pl-3.5 pr-5 font-semibold text-black transition hover:-translate-y-0.5" style={{ boxShadow: `0 16px 40px -14px ${app.c1}` }}>
                <AppleIcon /><span className="leading-none"><small className="block text-[10px] font-medium opacity-70">Download on the</small>App Store</span>
              </a>
            </div>
          </div>

          {/* Phone */}
          <div className="order-first lg:order-2">
            <Phone app={app} active={active} progress={p} entry={entry} />
          </div>

          {/* Expertise + demo */}
          <div className={`relative z-20 space-y-6 ${flip ? "lg:order-1" : "lg:order-3"}`}>
            <ExpertiseList app={app} active={active} />
            <motion.div initial={{ opacity: 0, y: 40, scale: 0.95 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE, delay: 0.2 }}>
              {demo}
            </motion.div>
          </div>
        </div>

        {/* Progress rail */}
        <div className="absolute inset-x-0 bottom-6 mx-auto hidden w-full max-w-[1320px] gap-3 px-8 lg:flex">
          {app.shotCaptions.map((c, i) => (
            <RailSegment key={c} app={app} i={i} p={p} label={c} on={i === active} />
          ))}
        </div>
      </div>
    </section>
  );
}

function RailSegment({ app, i, p, label, on }: { app: AppItem; i: number; p: MotionValue<number>; label: string; on: boolean }) {
  const scaleX = useTransform(p, [i / 4, (i + 1) / 4], [0, 1]);
  return (
    <div className="flex-1">
      <div className="h-[2px] overflow-hidden rounded bg-white/10">
        <motion.div className="h-full origin-left" style={{ background: `linear-gradient(90deg, ${app.c1}, ${app.c2})`, scaleX }} />
      </div>
      <div className={`mt-2 text-xs transition-colors duration-500 ${on ? "text-white" : "text-white/35"}`}>{label}</div>
    </div>
  );
}

/** Shared frame for the interactive demo widgets. */
export function DemoCard({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div className="glass relative overflow-hidden rounded-3xl p-4 shadow-[0_30px_60px_-15px_rgba(0,0,0,.7)]">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-fog">
          <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full" style={{ background: "var(--c1)" }} /><span className="relative size-2 rounded-full" style={{ background: "var(--c1)" }} /></span>
          {title}
        </div>
        <span className="text-[11px] text-fog">{hint}</span>
      </div>
      {children}
    </div>
  );
}
