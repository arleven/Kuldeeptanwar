"use client";

import { motion, useInView, useMotionValue, useSpring } from "motion/react";
import { useRef, type ReactNode, type ElementType } from "react";

/** Wraps a child and pulls it toward the pointer. */
export function Magnetic({ children, strength = 0.35, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 180, damping: 12, mass: 0.3 });
  const y = useSpring(useMotionValue(0), { stiffness: 180, damping: 12, mass: 0.3 });
  return (
    <motion.div
      ref={ref}
      className={`inline-block ${className}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.div>
  );
}

/** Splits text into words that rise from a mask when scrolled into view. Wrap gradient words in <em>. */
export function SplitHeading({ text, accent, className = "", as = "h2", delay = 0 }: { text: string; accent?: string; className?: string; as?: ElementType; delay?: number }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const Tag = as;
  const words = text.split(" ");
  const accentWords = accent ? accent.split(" ") : [];
  const all = [...words.map((w) => ({ w, a: false })), ...accentWords.map((w) => ({ w, a: true }))];
  return (
    <Tag ref={ref} className={className} aria-label={[text, accent].filter(Boolean).join(" ")}>
      {all.map(({ w, a }, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-top">
          <motion.span
            className={`inline-block ${a ? "text-grad" : ""}`}
            initial={{ y: "110%", rotate: 6 }}
            animate={inView ? { y: "0%", rotate: 0 } : {}}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: delay + i * 0.06 }}
          >
            {w}
          </motion.span>
          {i < all.length - 1 && "\u00a0"}
        </span>
      ))}
    </Tag>
  );
}

/** Fade-up on scroll. */
export function Reveal({ children, delay = 0, y = 40, className = "" }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <Reveal>
      <div className="mb-5 flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.18em] text-fog">
        <span className="h-px w-7 bg-current" />
        {children}
      </div>
    </Reveal>
  );
}

export function Stars({ rating, className = "" }: { rating: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  return (
    <span ref={ref} className={`relative inline-block tracking-[2px] text-white/15 ${className}`}>
      ★★★★★
      <motion.span
        className="absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-amber-400"
        initial={{ width: "0%" }}
        animate={inView ? { width: `${(rating / 5) * 100}%` } : {}}
        transition={{ duration: 1.6, ease: [0.7, 0, 0.2, 1], delay: 0.3 }}
      >
        ★★★★★
      </motion.span>
    </span>
  );
}

export function AppleIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.77-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-2.99-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.88 1.15 9.13.76 1.1 1.67 2.33 2.86 2.29 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.24-.02 2.02-1.12 2.77-2.22.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.41-3.65zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.02.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.28z" />
    </svg>
  );
}

export function Button({ href, children, variant = "solid", className = "" }: { href: string; children: ReactNode; variant?: "solid" | "ghost"; className?: string }) {
  const base = "group relative isolate inline-flex items-center gap-2.5 overflow-hidden rounded-full px-7 py-4 text-[15px] font-semibold transition-colors duration-500";
  const v = variant === "solid" ? "bg-white text-ink hover:text-white" : "border border-line text-white hover:border-white/30";
  return (
    <Magnetic>
      <a href={href} className={`${base} ${v} ${className}`}>
        <span className="absolute inset-0 -z-10 translate-y-full bg-gradient-to-r from-violet to-cyan transition-transform duration-500 ease-snap group-hover:translate-y-0" />
        {children}
      </a>
    </Magnetic>
  );
}
