"use client";

import { animate, motion, type MotionValue, useInView, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { setTheme } from "./Chrome";
import { Eyebrow, Reveal, SplitHeading } from "./ui";

/* Content from Kuldeep's LinkedIn profile (PDF export). */

/* ---------------- About: words light up as you scroll ---------------- */
const ABOUT =
  "Mobile app specialist with over a decade of building top-tier apps, from idea to App Store, and sometimes to millions in revenue. I've launched 100+ apps, led teams, cut costs, scaled revenue and made products faster across the board.";

function Word({ children, range, p }: { children: ReactNode; range: [number, number]; p: MotionValue<number> }) {
  const opacity = useTransform(p, range, [0.15, 1]);
  const y = useTransform(p, range, [8, 0]);
  return <motion.span style={{ opacity, y }} className="mr-[0.25em] inline-block">{children}</motion.span>;
}

function Num({ to, prefix = "", suffix = "", dec = 0 }: { to: number; prefix?: string; suffix?: string; dec?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 2, ease: [0.16, 1, 0.3, 1], onUpdate: setV });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref} className="tabular-nums">{prefix}{v.toFixed(dec)}{suffix}</span>;
}

export function About() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = ABOUT.split(" ");
  const ACCENT = new Set(["decade", "100+", "apps,", "millions"]);
  return (
    <section id="about" className="py-32">
      <div className="mx-auto max-w-[1240px] px-6 md:px-8">
        <Eyebrow>About · Founder @ Arleven Studios · Jodhpur, India</Eyebrow>
        <div ref={ref}>
          <p className="font-display text-[clamp(28px,3.6vw,52px)] font-bold leading-[1.15] tracking-tight">
            {words.map((w, i) => (
              <Word key={i} p={scrollYProgress} range={[i / words.length, Math.min(1, (i + 3) / words.length)]}>
                <span className={ACCENT.has(w) ? "text-grad" : ""}>{w}</span>
              </Word>
            ))}
          </p>
        </div>

        {/* Just Play case study */}
        <Reveal className="mt-24">
          <div className="relative overflow-hidden rounded-[32px] border border-line bg-white/[0.035] p-8 md:p-12">
            <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-gradient-to-br from-violet to-cyan opacity-25 blur-[90px]" />
            <div className="relative grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
              <div>
                <div className="mb-4 inline-flex rounded-full border border-line px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-cyan">Case study · Tech leadership</div>
                <h3 className="text-[clamp(32px,4vw,52px)]">Just Play</h3>
                <p className="mt-4 max-w-md text-fog">Took full charge of tech: cut development costs, helped scale revenue, and turned the product into a business earning millions every year.</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { n: <Num to={60} prefix="−" suffix="%" />, l: "Development costs" },
                  { n: <Num to={180} prefix="+" suffix="%" />, l: "Revenue growth" },
                  { n: <Num to={2.5} prefix="$" suffix="M+" dec={1} />, l: "Annual revenue now" },
                ].map((s, i) => (
                  <Reveal key={s.l} delay={0.1 + i * 0.1}>
                    <div className="rounded-2xl border border-line bg-ink/60 p-5">
                      <div className="whitespace-nowrap font-display text-[clamp(34px,3vw,44px)] font-extrabold leading-none">{s.n}</div>
                      <div className="mt-3 text-sm text-fog">{s.l}</div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Products shaped: wordmark wall ---------------- */
const BRANDS = ["Just Play", "JAMBL", "Livintis Studios", "Big Vision", "My Story", "DCoder"];

export function Brands() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-[1240px] px-6 md:px-8">
        <Reveal><p className="mb-10 text-center text-fog">Products I&apos;ve helped shape, many past the million-dollar mark</p></Reveal>
        <div className="grid grid-cols-2 border-l border-t border-line md:grid-cols-3">
          {BRANDS.map((b, i) => (
            <motion.div
              key={b}
              initial={{ opacity: 0, rotateX: -70 }}
              whileInView={{ opacity: 1, rotateX: 0 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
              className="group relative grid h-32 place-items-center overflow-hidden border-b border-r border-line [perspective:800px] md:h-40"
            >
              <span className="absolute inset-0 translate-y-full bg-gradient-to-br from-violet to-cyan transition-transform duration-500 ease-snap group-hover:translate-y-0" />
              <span className="relative font-display text-[clamp(20px,2.4vw,32px)] font-extrabold tracking-tight text-white/70 transition-colors duration-500 group-hover:text-white">{b}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Career timeline ---------------- */
type Role = { y: string; t: string; c: string; when: string; pts: string[]; hi?: boolean };
const ROLES: Role[] = [
  { y: "2022", t: "Founder", c: "Arleven Studios", when: "Jan 2022 – Present", hi: true, pts: ["Building world-class apps for startups and brands.", "Took full charge of tech at Just Play: −60% dev costs, +180% revenue."] },
  { y: "2021", t: "Sr. iOS Engineer", c: "JAMBL", when: "May 2021 – Jan 2022 · Remote", pts: ["Made the product smooth and fast.", "Planned and integrated A/B testing.", "Owned product quality."] },
  { y: "2019", t: "iOS Tech Leader", c: "AJM Softwares", when: "Dec 2019 – May 2021", pts: ["Led the iOS team and managed iOS projects.", "Solved architecture problems.", "Started open source: libraries for other developers."] },
  { y: "2019", t: "Senior iOS Developer", c: "AJM Softwares", when: "Jan – Nov 2019", pts: ["CI/CD for new projects.", "GraphQL and real-time subscriptions.", "Real-time chat with group messaging."] },
  { y: "2017", t: "iOS Developer", c: "AJM Softwares", when: "Jun 2017 – Dec 2018", pts: ["AWS AppSync, S3, Firebase, Realm.", "Rich interactive push, Google Maps, Geofire.", "Shipped several apps to the App Store."] },
  { y: "2016", t: "Junior iOS Developer", c: "AJM Softwares", when: "Jun 2016 – Jun 2017", pts: ["UI with storyboards, XIBs and Auto Layout.", "First custom classes on in-house projects."] },
  { y: "2015", t: "Intern", c: "AJM Softwares", when: "Dec 2015 – Jun 2016", pts: ["Started iOS in early college days, in Objective-C."] },
];

function RoleCard({ r, i }: { r: Role; i: number }) {
  const left = i % 2 === 0;
  return (
    <div className={`relative grid items-start gap-6 pl-12 md:grid-cols-2 md:gap-16 md:pl-0`}>
      {/* node */}
      <motion.span
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "-45% 0px -45% 0px" }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
        className={`absolute left-[11px] top-7 z-10 size-5 rounded-full border-4 border-ink md:left-1/2 md:-translate-x-1/2 ${r.hi ? "bg-gradient-to-br from-violet to-cyan shadow-[0_0_30px_rgba(139,92,246,.9)]" : "bg-white"}`}
      />
      <motion.div
        initial={{ opacity: 0, x: left ? -60 : 60, rotate: left ? -2 : 2 }}
        whileInView={{ opacity: 1, x: 0, rotate: 0 }}
        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className={`${left ? "md:col-start-1 md:text-right" : "md:col-start-2"}`}
      >
        <div className={`group relative overflow-hidden rounded-3xl border p-7 transition-colors duration-500 hover:border-white/25 ${r.hi ? "border-violet/50 bg-violet/[0.08]" : "border-line bg-white/[0.035]"}`}>
          <div className={`pointer-events-none absolute -top-6 font-display text-[110px] font-extrabold leading-none text-outline opacity-60 ${left ? "-left-3" : "-right-3"}`}>{r.y}</div>
          <div className="relative">
            <div className="text-sm font-semibold text-cyan">{r.when}</div>
            <h3 className="mt-2 text-[28px] leading-tight">{r.t}</h3>
            <div className="mt-1 font-medium text-white/80">{r.c}</div>
            <ul className={`mt-4 space-y-1.5 text-[15px] text-fog`}>
              {r.pts.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function Career() {
  const ref = useRef<HTMLDivElement>(null);
  const sec = useRef<HTMLElement>(null);
  const inView = useInView(sec, { margin: "-40% 0px -40% 0px" });
  useEffect(() => { if (inView) setTheme(); }, [inView]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 60%"] });
  const h = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return (
    <section ref={sec} id="career" className="py-36">
      <div className="mx-auto max-w-[1100px] px-6 md:px-8">
        <div className="mb-20 text-center">
          <div className="flex justify-center"><Eyebrow>Career</Eyebrow></div>
          <SplitHeading text="From intern to" accent="founder." className="text-[clamp(40px,6vw,84px)] font-extrabold" />
          <Reveal delay={0.2}><p className="mx-auto mt-6 max-w-xl text-lg text-fog">Ten-plus years, one craft. Every step of the way on iOS, from Objective-C in college to running my own studio.</p></Reveal>
        </div>
        <div ref={ref} className="relative space-y-12 md:space-y-16">
          <div className="absolute bottom-0 left-[20px] top-0 w-px bg-line md:left-1/2" />
          <motion.div style={{ scaleY: h }} className="absolute bottom-0 left-[20px] top-0 w-px origin-top bg-gradient-to-b from-violet via-cyan to-pink-400 md:left-1/2" />
          {ROLES.map((r, i) => <RoleCard key={r.t + r.y} r={r} i={i} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Open source ---------------- */
const LIBS = [
  { n: "KTRatingView", d: "Customisable star rating control.", demo: "stars" },
  { n: "KTListPopup", d: "Drop-in popup list picker.", demo: "list" },
  { n: "Custom Input Textfield", d: "Animated, reusable text input.", demo: "field" },
  { n: "Layout Helper", d: "Cleaner, faster Auto Layout in code.", demo: "layout" },
  { n: "Google Api Helper", d: "Simple wrappers for Google APIs.", demo: "api" },
] as const;

function LibDemo({ kind }: { kind: (typeof LIBS)[number]["demo"] }) {
  if (kind === "stars")
    return (
      <div className="flex gap-1 text-2xl">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.span key={i} className="text-amber-400" animate={{ scale: [0.6, 1.25, 1], opacity: [0.2, 1, 1] }} transition={{ duration: 0.5, delay: i * 0.15, repeat: Infinity, repeatDelay: 2.2 }}>★</motion.span>
        ))}
      </div>
    );
  if (kind === "list")
    return (
      <motion.div className="w-36 space-y-1.5 rounded-xl bg-white/10 p-2" animate={{ scale: [0.85, 1, 1, 0.85], opacity: [0, 1, 1, 0] }} transition={{ duration: 3, repeat: Infinity, times: [0, 0.15, 0.85, 1] }}>
        {[0, 1, 2].map((i) => <motion.div key={i} className="h-3 rounded bg-white/30" animate={{ backgroundColor: ["rgba(255,255,255,.3)", "rgba(6,182,212,.9)", "rgba(255,255,255,.3)"] }} transition={{ duration: 3, repeat: Infinity, delay: 0.4 + i * 0.5 }} />)}
      </motion.div>
    );
  if (kind === "field")
    return (
      <div className="relative w-44 border-b-2 border-white/20 pb-1">
        <motion.span className="absolute left-0 text-xs text-cyan" animate={{ y: [6, -14, -14, 6], fontSize: ["14px", "11px", "11px", "14px"] }} transition={{ duration: 3, repeat: Infinity, times: [0, 0.2, 0.85, 1] }}>Email</motion.span>
        <motion.span className="absolute -bottom-0.5 left-0 h-0.5 bg-cyan" animate={{ width: ["0%", "100%", "100%", "0%"] }} transition={{ duration: 3, repeat: Infinity, times: [0, 0.2, 0.85, 1] }} />
        <div className="h-5" />
      </div>
    );
  if (kind === "layout")
    return (
      <div className="grid w-36 grid-cols-3 gap-1.5">
        {[0, 1, 2, 3, 4, 5].map((i) => <motion.div key={i} className="h-5 rounded bg-white/25" animate={{ scaleX: [0.3, 1, 1, 0.3] }} transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.08 }} />)}
      </div>
    );
  return (
    <div className="font-mono text-xs text-fog">
      <span className="text-cyan">GET</span> /maps/geocode
      <motion.div className="mt-1 text-green-400" animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 2.4, repeat: Infinity, times: [0, 0.3, 0.9, 1] }}>200 OK · 38ms</motion.div>
    </div>
  );
}

export function OpenSource() {
  return (
    <section id="open-source" className="py-28">
      <div className="mx-auto max-w-[1240px] px-6 md:px-8">
        <div className="mb-14 max-w-3xl">
          <Eyebrow>Open source</Eyebrow>
          <SplitHeading text="Libraries I give back to" accent="developers." className="text-[clamp(36px,5vw,68px)] font-extrabold" />
          <Reveal delay={0.15}><p className="mt-5 text-lg text-fog">I build my own UI frameworks for speed and consistency, and publish the best of them.</p></Reveal>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {LIBS.map((l, i) => (
            <Reveal key={l.n} delay={i * 0.07}>
              <motion.div whileHover={{ y: -8 }} className="flex h-full flex-col rounded-3xl border border-line bg-white/[0.035] p-6 transition-colors hover:border-white/25">
                <div className="mb-6 grid h-24 place-items-center rounded-2xl bg-ink/70"><LibDemo kind={l.demo} /></div>
                <div className="font-mono text-xs text-violet">Swift</div>
                <h3 className="mt-1 text-xl leading-tight">{l.n}</h3>
                <p className="mt-2 text-sm text-fog">{l.d}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Awards ---------------- */
const AWARDS = ["Highly Commendable Performance of the Year", "Best Team of the Year", "National Institute of Adventure", "Fitness League of India", "Candid Photography Award"];

export function Awards() {
  return (
    <section className="pb-12 pt-4">
      <div className="mx-auto max-w-[1240px] px-6 md:px-8">
        <Eyebrow>Honours</Eyebrow>
        <div className="flex flex-wrap gap-3">
          {AWARDS.map((a, i) => (
            <motion.span
              key={a}
              initial={{ opacity: 0, scale: 0.6, y: 20 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 260, damping: 18, delay: i * 0.08 }}
              whileHover={{ scale: 1.06 }}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.035] px-5 py-3"
            >
              <span>🏆</span>{a}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
}
