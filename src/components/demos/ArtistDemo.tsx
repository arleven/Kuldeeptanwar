"use client";

import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DemoCard } from "../AppShowcase";

const JOBS = [
  { prompt: "portrait of a cyberpunk woman, neon rain", style: "Cyberpunk", img: "/assets/apps/artist-1.jpg", pos: "50% 30%" },
  { prompt: "cute baby panda, 3D cartoon render", style: "3D", img: "/assets/apps/artist-2.jpg", pos: "50% 52%" },
  { prompt: "goddess with red flowers, fantasy oil painting", style: "Fantasy", img: "/assets/apps/artist-3.jpg", pos: "50% 30%" },
];
const STYLES = ["Cyberpunk", "3D", "Fantasy", "Anime"];

/** Live "diffusion": type a prompt, then the image denoises from static into the final art. */
export default function ArtistDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  const [job, setJob] = useState(0);
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<"typing" | "denoise" | "done">("typing");
  const t = useMotionValue(0);
  const blur = useTransform(t, [0, 1], ["blur(26px) saturate(0.2) contrast(1.4)", "blur(0px) saturate(1) contrast(1)"]);
  const noise = useTransform(t, [0, 0.85], [1, 0]);
  const scan = useTransform(t, [0, 1], ["0%", "100%"]);
  const [step, setStep] = useState(0);
  const run = useRef(0);

  const go = useCallback(async (n: number) => {
    const id = ++run.current;
    const alive = () => id === run.current;
    const j = JOBS[n % JOBS.length];
    setJob(n % JOBS.length); setPhase("typing"); t.set(0); setStep(0); setTyped("");
    for (let i = 1; i <= j.prompt.length; i++) {
      await new Promise((r) => setTimeout(r, 32));
      if (!alive()) return;
      setTyped(j.prompt.slice(0, i));
    }
    await new Promise((r) => setTimeout(r, 300));
    if (!alive()) return;
    setPhase("denoise");
    await animate(t, 1, { duration: 2.6, ease: [0.4, 0, 0.2, 1], onUpdate: (v) => alive() && setStep(Math.round(v * 30)) });
    if (!alive()) return;
    setPhase("done");
    await new Promise((r) => setTimeout(r, 2600));
    if (alive()) go(n + 1);
  }, [t]);

  useEffect(() => {
    if (inView) go(job);
    else run.current++;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  const j = JOBS[job];
  return (
    <div ref={ref}>
      <DemoCard title="Live diffusion" hint="click Generate">
        <div className="mb-3 rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 font-mono text-[13px]">
          <span className="text-fog">prompt › </span>{typed}<span className="ml-px inline-block h-3.5 w-0.5 animate-blink bg-[var(--c1)] align-[-2px]" />
        </div>
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-black">
          <motion.img src={j.img} alt="" className="absolute inset-0 size-full scale-110 object-cover" style={{ objectPosition: j.pos, filter: blur }} />
          <motion.div className="noise absolute inset-0 mix-blend-screen [background-size:120px]" style={{ opacity: noise }} animate={{ backgroundPosition: ["0px 0px", "60px 40px", "-40px 20px"] }} transition={{ duration: 0.3, repeat: Infinity }} />
          {phase === "denoise" && <motion.div className="absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-white/25 to-transparent" style={{ top: scan }} />}
          <div className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-1 font-mono text-[11px] backdrop-blur">
            {phase === "typing" ? "waiting for prompt…" : phase === "denoise" ? `denoising · step ${step}/30` : "✓ done in 2.6s"}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {STYLES.map((s) => (
              <span key={s} className={`rounded-full border px-2.5 py-0.5 text-[11px] transition-all duration-300 ${s === j.style ? "border-transparent bg-[var(--c1)] text-white" : "border-white/10 text-fog"}`}>{s}</span>
            ))}
          </div>
          <motion.button whileTap={{ scale: 0.92 }} onClick={() => go(job + 1)} className="shrink-0 rounded-full bg-gradient-to-r from-[var(--c1)] to-[var(--c2)] px-3.5 py-1.5 text-xs font-semibold">
            Generate ✨
          </motion.button>
        </div>
      </DemoCard>
    </div>
  );
}
