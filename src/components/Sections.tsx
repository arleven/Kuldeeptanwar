"use client";

import { animate, motion, type MotionValue, useAnimationFrame, useInView, useMotionValue, useScroll, useSpring, useTransform, useVelocity, wrap } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { APPS, icon } from "@/lib/apps";
import { setTheme } from "./Chrome";
import { Eyebrow, Magnetic, Reveal, SplitHeading } from "./ui";

/* ---------------- Velocity marquee ---------------- */
export function VelocityMarquee({ children, base = 3, className = "" }: { children: ReactNode; base?: number; className?: string }) {
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(vel, [0, 1000], [0, 5], { clamp: false });
  const skew = useTransform(vel, [-3000, 3000], [12, -12]);
  const dir = useRef(1);
  const wx = useTransform(x, (v) => `${wrap(-50, 0, v)}%`);
  useAnimationFrame((_, delta) => {
    let move = dir.current * base * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1; else if (f > 0) dir.current = 1;
    move += dir.current * move * Math.abs(f);
    x.set(x.get() - move);
  });
  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`}>
      <motion.div className="flex w-max" style={{ x: wx, skewX: skew }}>
        <div className="flex shrink-0">{children}{children}{children}</div>
        <div className="flex shrink-0" aria-hidden>{children}{children}{children}</div>
      </motion.div>
    </div>
  );
}

export function Marquee() {
  const words = ["iOS", "Android", "AI Apps", "Swift", "Flutter", "0 → Unicorn"];
  return (
    <div className="border-y border-line py-10">
      <VelocityMarquee>
        {words.map((w, i) => (
          <span key={i} className={`pr-12 font-display text-[clamp(44px,7vw,96px)] font-extrabold ${i % 2 ? "text-outline [-webkit-text-stroke:1.5px_rgba(255,255,255,.35)]" : ""}`}>
            {w} <span className="text-violet">✦</span>
          </span>
        ))}
      </VelocityMarquee>
    </div>
  );
}

/* ---------------- Stats ---------------- */
function Counter({ to, prefix = "", suffix = "", dec = 0 }: { to: number; prefix?: string; suffix?: string; dec?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 2.2, ease: [0.16, 1, 0.3, 1], onUpdate: setV });
    return () => c.stop();
  }, [inView, to]);
  return <div ref={ref} className="whitespace-nowrap font-display text-[clamp(40px,5vw,76px)] font-extrabold leading-none tracking-tight tabular-nums">{prefix}{v.toFixed(dec)}{suffix}</div>;
}

export function Stats() {
  const items = [
    { to: 12, suffix: "+", label: "Years building apps" },
    { to: 100, prefix: "$", suffix: "M+", label: "Product value created" },
    { to: 190, suffix: "K+", label: "App Store ratings" },
    { to: 4.8, dec: 1, suffix: "★", label: "Top App Store rating" },
  ];
  return (
    <section className="py-32">
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-y-12 px-6 md:px-8 lg:grid-cols-4">
        {items.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className={`min-w-0 pr-6 ${i % 2 ? "border-l border-line pl-6" : ""} ${i === 2 ? "lg:border-l lg:border-line lg:pl-6" : ""}`}>
            <Counter {...s} />
            <div className="mt-3 text-fog">{s.label}</div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Apps intro ---------------- */
export function AppsIntro() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const spread = useTransform(scrollYProgress, [0.1, 0.5], [0, 1]);
  return (
    <section ref={ref} id="apps" className="relative pb-24 pt-40">
      <div className="mx-auto max-w-[1240px] px-6 md:px-8">
        <Eyebrow>Selected work</Eyebrow>
        <SplitHeading text="Apps I've" accent="built." className="text-[clamp(48px,8vw,120px)] font-extrabold" />
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-xl text-lg text-fog md:text-xl">
            Rated by more than 190,000 people on the App Store, across AI, social, music and education. Each one shows a different side of what I do. Scroll through them and play with the demos.
          </p>
        </Reveal>
        <div className="mt-16 flex gap-4 md:gap-6">
          {APPS.map((a, i) => (
            <AppChip key={a.id} id={a.id} name={a.name} i={i} spread={spread} />
          ))}
        </div>
      </div>
    </section>
  );
}

function AppChip({ id, name, i, spread }: { id: string; name: string; i: number; spread: MotionValue<number> }) {
  const rot = useTransform(spread, [0, 1], [(i - 1.5) * 18, 0]);
  const y = useTransform(spread, [0, 1], [Math.abs(i - 1.5) * 30, 0]);
  return (
    <motion.a href={`#app-${id}`} style={{ rotate: rot, y }} whileHover={{ y: -12, scale: 1.08 }} data-cursor="Open" className="block">
      <Image src={icon(id)} alt={name} width={160} height={160} className="size-16 rounded-[22%] shadow-2xl ring-1 ring-white/10 md:size-24" />
    </motion.a>
  );
}

/* ---------------- Expertise bento ---------------- */
const SKILLS = [
  { ic: "📱", t: "iOS & Android", d: "Native Swift and Kotlin, or cross-platform with Flutter and React Native. Polished apps built for the App Store charts.", span: "lg:col-span-2" },
  { ic: "🧠", t: "AI-powered apps", d: "Generative AI, LLMs and on-device ML, used where they actually move your metrics.", span: "" },
  { ic: "🚀", t: "MVP in weeks", d: "Turn an idea into a working product fast, and validate with real users before you burn your runway.", span: "" },
  { ic: "⚡", t: "Scale & performance", d: "Architecture that holds up from a thousand users to millions, without a rewrite.", span: "" },
  { ic: "💸", t: "Growth & monetization", d: "Subscriptions, in-app purchases, ratings and retention loops that turn downloads into revenue.", span: "" },
  { ic: "🛠️", t: "Fractional CTO", d: "Technical leadership, hiring, roadmaps and investor-ready tech due diligence for founders.", span: "lg:col-span-2" },
];

function SpotCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(0, { stiffness: 150, damping: 15 }), ry = useSpring(0, { stiffness: 150, damping: 15 });
  return (
    <motion.div
      ref={ref}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        ref.current!.style.setProperty("--mx", `${x}px`); ref.current!.style.setProperty("--my", `${y}px`);
        if (e.pointerType === "mouse") { rx.set((y / r.height - 0.5) * -8); ry.set((x / r.width - 0.5) * 8); }
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}
      className={`group relative overflow-hidden rounded-[28px] border border-line bg-white/[0.035] p-9 transition-colors hover:border-white/20 ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [background:radial-gradient(420px_circle_at_var(--mx)_var(--my),rgba(139,92,246,.2),transparent_45%)]" />
      {children}
    </motion.div>
  );
}

export function Expertise() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-40% 0px -40% 0px" });
  useEffect(() => { if (inView) setTheme(); }, [inView]);
  return (
    <section ref={ref} id="expertise" className="py-36">
      <div className="mx-auto max-w-[1240px] px-6 md:px-8">
        <div className="mb-16 max-w-4xl">
          <Eyebrow>Expertise</Eyebrow>
          <SplitHeading text="Everything your product needs to" accent="win." className="text-[clamp(40px,5vw,72px)] font-extrabold" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {SKILLS.map((s, i) => (
            <Reveal key={s.t} delay={(i % 4) * 0.08} className={s.span}>
              <SpotCard className="h-full">
                <motion.span className="absolute right-8 top-8 text-4xl" whileHover={{ scale: 1.3, rotate: -12 }}>{s.ic}</motion.span>
                <div className="mb-14 font-display text-sm text-fog">0{i + 1}</div>
                <h3 className="relative mb-3 text-[26px]">{s.t}</h3>
                <p className="relative text-[15.5px] text-fog">{s.d}</p>
              </SpotCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Journey (horizontal pinned scroll) ---------------- */
const STEPS = [
  { k: "00", t: "Idea", d: "Sharpen the vision, map the market and define the one thing your app must do better than anyone.", e: "💡" },
  { k: "01", t: "MVP", d: "Design and ship a lean, beautiful first version to real users in weeks, not months.", e: "🛠️" },
  { k: "02", t: "Traction", d: "Iterate on data, nail retention and build the growth loops investors want to see.", e: "📈" },
  { k: "03", t: "Scale", d: "Harden the architecture, grow the team and get ready for millions of users.", e: "🌍" },
  { k: "04", t: "Unicorn", d: "A product people love, a business that compounds, and a valuation that turns heads.", e: "🦄" },
];

export function Journey() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  useEffect(() => {
    const m = () => track.current && setDist(Math.max(0, track.current.scrollWidth - innerWidth + 48));
    m(); addEventListener("resize", m);
    return () => removeEventListener("resize", m);
  }, []);
  const x = useTransform(p, (v) => -v * dist);
  const uni = useTransform(p, [0, 1], ["0%", "100%"]);
  const bounce = useTransform(p, (v) => Math.abs(Math.sin(v * Math.PI * 10)) * -18);
  return (
    <section ref={ref} id="journey" className="relative h-[320vh]">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <div className="mx-auto w-full max-w-[1240px] px-6 md:px-8">
          <Eyebrow>The playbook</Eyebrow>
          <SplitHeading text="From zero to" accent="unicorn." className="text-[clamp(40px,6vw,84px)] font-extrabold" />
        </div>
        <motion.div ref={track} style={{ x }} className="mt-14 flex w-max gap-6 pl-6 md:pl-[max(2rem,calc((100vw-1240px)/2+2rem))]">
          {STEPS.map((s) => (
            <div key={s.k} className="relative w-[78vw] shrink-0 overflow-hidden rounded-[32px] border border-line bg-white/[0.035] p-10 sm:w-[440px]">
              <div className="absolute -right-6 -top-10 font-display text-[180px] font-extrabold leading-none text-outline">{s.k}</div>
              <div className="mb-16 text-5xl">{s.e}</div>
              <div className="font-display font-bold text-cyan">{s.k}</div>
              <h3 className="my-3 text-5xl">{s.t}</h3>
              <p className="text-fog">{s.d}</p>
            </div>
          ))}
        </motion.div>
        <div className="mx-auto mt-14 w-full max-w-[1240px] px-6 md:px-8">
          <div className="relative h-0.5 bg-line">
            <motion.div className="absolute inset-0 origin-left bg-gradient-to-r from-violet via-cyan to-pink-400" style={{ scaleX: p }} />
            <motion.div className="absolute top-1/2 -translate-x-1/2 -translate-y-[70%] text-4xl drop-shadow-[0_0_20px_rgba(244,114,182,.7)]" style={{ left: uni, y: bounce }}>🦄</motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Tech stack ---------------- */
export function Stack() {
  const a = ["Swift", "SwiftUI", "Kotlin", "Flutter", "React Native", "Firebase", "Node.js", "Python"];
  const b = ["AWS", "Google Cloud", "OpenAI / LLMs", "Stable Diffusion", "Core ML", "StoreKit", "WebRTC", "Figma"];
  const pill = (t: string) => (
    <span key={t} className="mr-3 rounded-full border border-line bg-white/[0.035] px-7 py-4 text-lg font-medium transition hover:bg-white hover:text-ink">{t}</span>
  );
  return (
    <section className="py-24">
      <div className="mx-auto mb-12 max-w-[1240px] px-6 md:px-8">
        <Eyebrow>Tech stack</Eyebrow>
        <SplitHeading text="Tools I ship" accent="with." className="text-[clamp(40px,6vw,84px)] font-extrabold" />
      </div>
      <div className="space-y-4 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <VelocityMarquee base={2}>{a.map(pill)}</VelocityMarquee>
        <VelocityMarquee base={-2}>{b.map(pill)}</VelocityMarquee>
      </div>
    </section>
  );
}

/* ---------------- Contact + footer ---------------- */
export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const bx = useSpring(0, { stiffness: 60, damping: 20 }), by = useSpring(0, { stiffness: 60, damping: 20 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.75, 1]);
  return (
    <section
      ref={ref}
      id="contact"
      className="relative overflow-hidden py-44 text-center"
      onPointerMove={(e) => { const r = ref.current!.getBoundingClientRect(); bx.set(e.clientX - r.left - 250); by.set(e.clientY - r.top - 250); }}
    >
      <motion.div className="pointer-events-none absolute left-0 top-0 size-[500px] rounded-full bg-gradient-to-br from-violet to-cyan opacity-30 blur-[100px]" style={{ x: bx, y: by }} />
      <div className="relative mx-auto max-w-[1240px] px-6 md:px-8">
        <div className="flex justify-center"><Eyebrow>Got an idea?</Eyebrow></div>
        <motion.div style={{ scale }}>
          <SplitHeading text="Let's build your" accent="unicorn." className="mx-auto max-w-5xl text-[clamp(48px,8.5vw,128px)] font-extrabold" />
        </motion.div>
        <Reveal delay={0.2}><p className="mx-auto mb-14 mt-8 max-w-xl text-xl text-fog">Tell me about your product. I reply to every serious inquiry within 24 hours.</p></Reveal>
        <Reveal delay={0.3}>
          <Magnetic strength={0.5}>
            {/* EDIT: Kuldeep's real email */}
            <a href="mailto:hello@example.com" className="group relative isolate grid size-44 place-items-center overflow-hidden rounded-full bg-white text-lg font-semibold text-ink transition-colors duration-500 hover:text-white md:size-52">
              <span className="absolute inset-0 -z-10 scale-0 rounded-full bg-gradient-to-br from-violet to-cyan transition-transform duration-500 ease-snap group-hover:scale-100" />
              Say hello →
            </a>
          </Magnetic>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const name = "KULDEEP".split("");
  return (
    <footer className="overflow-hidden border-t border-line pt-14">
      <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-4 px-6 text-sm text-fog md:px-8">
        <div>© {new Date().getFullYear()} Kuldeep Tanwar</div>
        <div className="flex gap-6">
          {/* EDIT: real profile links */}
          <a href="https://www.linkedin.com/" target="_blank" rel="noopener" className="hover:text-white">LinkedIn</a>
          <a href="https://github.com/" target="_blank" rel="noopener" className="hover:text-white">GitHub</a>
          <a href="https://x.com/" target="_blank" rel="noopener" className="hover:text-white">X</a>
        </div>
      </div>
      <div ref={ref} className="mt-10 flex justify-center pb-4 font-display text-[11vw] font-extrabold leading-[0.95] tracking-tighter">
        {name.map((c, i) => (
          <span key={i} className="inline-block overflow-hidden">
            <motion.span
              className="inline-block bg-gradient-to-b from-white/90 to-white/0 bg-clip-text text-transparent"
              initial={{ y: "100%" }}
              animate={inView ? { y: "0%" } : {}}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: i * 0.05 }}
            >
              {c}
            </motion.span>
          </span>
        ))}
      </div>
    </footer>
  );
}
