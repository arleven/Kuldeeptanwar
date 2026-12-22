"use client";

import { AnimatePresence, animate, motion, useMotionValueEvent, useScroll } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";

/** Fixed ambient glow. Sections recolor it by setting --g1/--g2 on <html> (see setTheme). */
export function Background() {
  return (
    <>
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          className="absolute -right-[15vw] -top-[25vw] size-[60vw] rounded-full opacity-35 blur-[120px] transition-[background-color] duration-[1200ms]"
          style={{ backgroundColor: "var(--g1, #8b5cf6)" }}
        />
        <div
          className="absolute -bottom-[30vw] -left-[20vw] size-[60vw] rounded-full opacity-20 blur-[120px] transition-[background-color] duration-[1200ms]"
          style={{ backgroundColor: "var(--g2, #22d3ee)" }}
        />
      </div>
      <div className="noise pointer-events-none fixed inset-0 z-[150] opacity-[0.05]" />
    </>
  );
}

export function setTheme(c1?: string, c2?: string) {
  const s = document.documentElement.style;
  if (c1 && c2) { s.setProperty("--g1", c1); s.setProperty("--g2", c2); }
  else { s.removeProperty("--g1"); s.removeProperty("--g2"); }
}

export function Preloader({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(0);
  const [show, setShow] = useState(true);

  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = animate(0, 100, {
      duration: reduce ? 0.2 : 1.8,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setCount(Math.round(v)),
      onComplete: () => setTimeout(() => setShow(false), 150),
    });
    return () => c.stop();
  }, []);

  return (
    <AnimatePresence onExitComplete={() => { document.documentElement.style.overflow = ""; onDone(); }}>
      {show && (
        <motion.div
          className="fixed inset-0 z-[300] flex items-end justify-between bg-[#050507] p-8 md:p-12"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.div className="absolute left-0 top-0 h-[3px] origin-left bg-gradient-to-r from-violet to-cyan" style={{ width: `${count}%` }} />
          <div className="overflow-hidden">
            <motion.div
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-4 font-display text-3xl font-bold md:text-5xl"
            >
              <Image src="/assets/kuldeep.png" alt="" width={56} height={56} className="size-10 rounded-full object-cover md:size-14" priority />
              Kuldeep Tanwar
            </motion.div>
          </div>
          <div className="font-display text-[22vw] font-extrabold leading-[0.8] tabular-nums md:text-[14vw]">{count}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const LINKS = [
  { href: "#about", label: "About" },
  { href: "#apps", label: "Apps" },
  { href: "#expertise", label: "Expertise" },
  { href: "#career", label: "Career" },
  { href: "#journey", label: "0 → Unicorn" },
];

export function Nav() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 400 && !open);
    setScrolled(y > 30);
  });

  return (
    <motion.nav
      animate={{ y: hidden ? "-100%" : "0%" }}
      transition={{ duration: 0.5, ease: [0.7, 0, 0.2, 1] }}
      className={`fixed inset-x-0 top-0 z-[90] border-b transition-colors duration-500 ${scrolled || open ? "border-line bg-ink/65 backdrop-blur-xl" : "border-transparent"}`}
    >
      <div className="mx-auto flex h-[74px] max-w-[1240px] items-center justify-between px-6 md:px-8">
        <a href="#top" className="flex items-center gap-3 font-display text-lg font-bold">
          <Image src="/assets/kuldeep.png" alt="" width={34} height={34} className="size-[34px] rounded-full object-cover" />
          Kuldeep Tanwar
        </a>
        <div className="hidden items-center gap-9 text-[15px] text-fog md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="group relative transition-colors hover:text-white">
              {l.label}
              <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 ease-snap group-hover:origin-left group-hover:scale-x-100" />
            </a>
          ))}
          <a href="#contact" className="rounded-full bg-white px-5 py-2.5 font-semibold text-ink transition hover:bg-gradient-to-r hover:from-violet hover:to-cyan hover:text-white">
            Let&apos;s talk
          </a>
        </div>
        <button className="relative z-10 flex size-10 flex-col items-center justify-center gap-1.5 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          <motion.i animate={open ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }} className="block h-0.5 w-6 bg-white" />
          <motion.i animate={open ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }} className="block h-0.5 w-6 bg-white" />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden md:hidden"
          >
            <div className="flex flex-col gap-6 px-6 pb-10 pt-4">
              {[...LINKS, { href: "#contact", label: "Let's talk" }].map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="font-display text-4xl font-bold"
                >
                  {l.label}
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
