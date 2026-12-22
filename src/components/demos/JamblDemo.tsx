"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { DemoCard } from "../AppShowcase";

// C minor pentatonic: any combination sounds good, which is the idea behind Jambl.
const NOTES = [261.63, 311.13, 349.23, 392.0, 466.16, 523.25];
const PADS = [
  { label: "Kick", kind: "kick" }, { label: "Snare", kind: "snare" }, { label: "Hat", kind: "hat" },
  { label: "C", kind: 0 }, { label: "E♭", kind: 1 }, { label: "F", kind: 2 },
  { label: "G", kind: 3 }, { label: "B♭", kind: 4 }, { label: "C'", kind: 5 },
] as const;
const COLORS = ["#ff6b6b", "#ffb703", "#2ec4b6", "#a100ff", "#ff6b6b", "#ffb703", "#2ec4b6", "#a100ff", "#ff6b6b"];
// 16-step pattern: which pads fire on each step
const PATTERN: number[][] = [[0, 3, 2], [], [2], [4], [1, 2], [], [2, 6], [], [0, 2, 5], [], [0, 2], [7], [1, 2], [], [2, 6], [8]];

type Engine = { ctx: AudioContext; out: GainNode; an: AnalyserNode; noise: AudioBuffer };

/** Playable beat pads with a real Web Audio synth and a live spectrum visualizer. */
export default function JamblDemo() {
  const eng = useRef<Engine | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [lit, setLit] = useState<Record<number, number>>({});
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);

  const engine = () => {
    if (eng.current) return eng.current;
    const ctx = new AudioContext();
    const out = ctx.createGain(); out.gain.value = 0.55;
    const an = ctx.createAnalyser(); an.fftSize = 128; an.smoothingTimeConstant = 0.75;
    out.connect(an); an.connect(ctx.destination);
    const noise = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    eng.current = { ctx, out, an, noise };
    return eng.current;
  };

  const trigger = (i: number) => {
    const { ctx, out, noise } = engine();
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime, kind = PADS[i].kind;
    const g = ctx.createGain(); g.connect(out);
    if (kind === "kick") {
      const o = ctx.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
      g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      o.connect(g); o.start(t); o.stop(t + 0.5);
    } else if (kind === "snare" || kind === "hat") {
      const s = ctx.createBufferSource(); s.buffer = noise;
      const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = kind === "hat" ? 7000 : 1200;
      const len = kind === "hat" ? 0.06 : 0.22;
      g.gain.setValueAtTime(kind === "hat" ? 0.3 : 0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      s.connect(f); f.connect(g); s.start(t); s.stop(t + len + 0.02);
      if (kind === "snare") {
        const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = 190;
        const g2 = ctx.createGain(); g2.gain.setValueAtTime(0.4, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        o.connect(g2); g2.connect(out); o.start(t); o.stop(t + 0.15);
      }
    } else {
      const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(600, t + 0.6);
      f.connect(g);
      [0, 7].forEach((det, k) => { const o = ctx.createOscillator(); o.type = k ? "sawtooth" : "triangle"; o.frequency.value = NOTES[kind]; o.detune.value = det; o.connect(f); o.start(t); o.stop(t + 0.9); });
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.32, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
    }
    setLit((l) => ({ ...l, [i]: (l[i] ?? 0) + 1 }));
    setTimeout(() => setLit((l) => { const n = { ...l }; n[i] = (n[i] ?? 1) - 1; if (n[i] <= 0) delete n[i]; return n; }), 180);
  };

  // sequencer
  useEffect(() => {
    if (!playing) { setStep(-1); return; }
    let s = 0;
    const tick = () => { PATTERN[s].forEach(trigger); setStep(s); s = (s + 1) % 16; };
    tick();
    const id = setInterval(tick, (60 / 112 / 4) * 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  // visualizer
  useEffect(() => {
    const cv = canvas.current!; const c = cv.getContext("2d")!;
    let raf = 0; const bins = new Uint8Array(64);
    const draw = (time: number) => {
      const w = (cv.width = cv.clientWidth * 2), h = (cv.height = cv.clientHeight * 2);
      c.clearRect(0, 0, w, h);
      const an = eng.current?.an; if (an) an.getByteFrequencyData(bins);
      const n = 40, bw = w / n;
      for (let i = 0; i < n; i++) {
        const live = an ? bins[Math.floor(i * 1.2)] / 255 : 0;
        const idle = 0.12 + 0.1 * Math.sin(time / 400 + i * 0.5);
        const v = Math.max(live, idle);
        const grd = c.createLinearGradient(0, h, 0, 0); grd.addColorStop(0, "#a100ff"); grd.addColorStop(1, "#2ec4b6");
        c.fillStyle = grd; c.beginPath(); c.roundRect(i * bw + 2, h - v * h, bw - 4, v * h, 4); c.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => () => { eng.current?.ctx.close(); }, []);

  return (
    <DemoCard title="Beat lab · 112 BPM" hint="🔊 tap the pads">
      <canvas ref={canvas} className="mb-3 h-14 w-full" />
      <div className="grid grid-cols-3 gap-2">
        {PADS.map((p, i) => {
          const on = !!lit[i];
          return (
            <motion.button
              key={p.label}
              onPointerDown={() => trigger(i)}
              whileTap={{ scale: 0.9 }}
              animate={{ scale: on ? 0.94 : 1 }}
              transition={{ duration: 0.08 }}
              className="relative h-12 overflow-hidden rounded-xl border border-white/10 text-xs font-semibold"
              style={{ background: on ? COLORS[i] : "rgba(255,255,255,.06)", boxShadow: on ? `0 0 26px ${COLORS[i]}` : "none", color: on ? "#000" : "#fff" }}
            >
              {p.label}
            </motion.button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <motion.button whileTap={{ scale: 0.92 }} onClick={() => { engine(); setPlaying(!playing); }} className="rounded-full bg-gradient-to-r from-[var(--c1)] to-[var(--c2)] px-4 py-1.5 text-xs font-semibold">
          {playing ? "■ Stop" : "▶ Play beat"}
        </motion.button>
        <div className="flex flex-1 gap-1">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-75 ${i === step ? "bg-white" : i % 4 === 0 ? "bg-white/25" : "bg-white/10"}`} />
          ))}
        </div>
      </div>
      <p className="mt-2 text-[11px] text-fog">Every pad is in the same key, so anything you tap sounds good. That&apos;s the idea behind Jambl.</p>
    </DemoCard>
  );
}
