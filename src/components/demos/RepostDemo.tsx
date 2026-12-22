"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { DemoCard } from "../AppShowcase";

const CAPTIONS = [
  { text: "Golden hour hits different 🌅", tags: ["#sunset", "#goldenhour", "#vibes"] },
  { text: "New drop is live. Link in bio 🔥", tags: ["#newdrop", "#shopnow", "#creator"] },
  { text: "Squad goals, always 🍊", tags: ["#friends", "#summer", "#reels"] },
];

function Post({ ghost = false, onLike }: { ghost?: boolean; onLike?: () => void }) {
  return (
    <div className={`overflow-hidden rounded-xl border border-white/10 bg-black/50 ${ghost ? "pointer-events-none" : ""}`}>
      <div className="flex items-center gap-2 px-3 py-2 text-xs">
        <span className="size-6 rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-violet p-[2px]"><span className="block size-full rounded-full bg-[#222]" /></span>
        <b>yourbrand</b><span className="text-fog">· Scheduled 6:30 PM</span>
      </div>
      <div className="relative aspect-[16/9] cursor-pointer select-none overflow-hidden" onDoubleClick={onLike} data-cursor="Double-tap">
        <img src="/assets/apps/repost-3.jpg" alt="" className="size-full object-cover" style={{ objectPosition: "50% 64%" }} draggable={false} />
      </div>
    </div>
  );
}

/** Instagram-style post: AI caption writes itself, double-tap to like, hit repost to send it flying. */
export default function RepostDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const [cap, setCap] = useState(0);
  const [typed, setTyped] = useState("");
  const [tagsOn, setTagsOn] = useState(0);
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(2481);
  const [bursts, setBursts] = useState<number[]>([]);
  const [reposts, setReposts] = useState(1204);
  const [flying, setFlying] = useState<number[]>([]);

  useEffect(() => {
    if (!inView) return;
    let cancelled = false;
    (async () => {
      let n = cap;
      while (!cancelled) {
        const c = CAPTIONS[n % CAPTIONS.length];
        setCap(n % CAPTIONS.length); setTagsOn(0); setTyped("");
        const chars = [...c.text];
        for (let i = 1; i <= chars.length && !cancelled; i++) { await new Promise((r) => setTimeout(r, 45)); setTyped(chars.slice(0, i).join("")); }
        for (let i = 1; i <= c.tags.length && !cancelled; i++) { await new Promise((r) => setTimeout(r, 220)); setTagsOn(i); }
        await new Promise((r) => setTimeout(r, 3200));
        n++;
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  const like = () => {
    if (!liked) { setLiked(true); setLikes((l) => l + 1); }
    const id = Date.now();
    setBursts((b) => [...b, id]);
    setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 900);
  };
  const repost = () => {
    const id = Date.now();
    setFlying((f) => [...f, id]);
    setReposts((r) => r + 1);
    setTimeout(() => setFlying((f) => f.filter((x) => x !== id)), 1100);
  };

  const c = CAPTIONS[cap];

  return (
    <div ref={ref}>
      <DemoCard title="AI caption studio" hint="double-tap · repost">
        <div className="relative">
          <Post onLike={like} />
          <AnimatePresence>
            {bursts.map((id) => (
              <motion.div key={id} className="pointer-events-none absolute inset-x-0 top-9 grid aspect-[16/9] place-items-center">
                <motion.span className="text-6xl drop-shadow-lg" initial={{ scale: 0, opacity: 1 }} animate={{ scale: [0, 1.4, 1], opacity: [1, 1, 0] }} transition={{ duration: 0.9 }}>❤️</motion.span>
                {Array.from({ length: 8 }).map((_, k) => {
                  const a = (k / 8) * Math.PI * 2;
                  return (
                    <motion.span key={k} className="absolute text-lg" initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }} animate={{ x: Math.cos(a) * 90, y: Math.sin(a) * 60, opacity: 0, scale: 1 }} transition={{ duration: 0.8, ease: "easeOut" }}>
                      {k % 2 ? "💖" : "✨"}
                    </motion.span>
                  );
                })}
              </motion.div>
            ))}
            {flying.map((id) => (
              <motion.div key={id} className="pointer-events-none absolute inset-0 z-10" initial={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 0.95 }} animate={{ x: 260, y: -220, rotate: 18, scale: 0.4, opacity: 0 }} transition={{ duration: 1, ease: [0.7, 0, 0.2, 1] }}>
                <Post ghost />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="mt-2.5 flex items-center gap-4 text-sm">
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => { setLiked(!liked); setLikes((l) => l + (liked ? -1 : 1)); }} className="flex items-center gap-1.5">
            <motion.span key={String(liked)} initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 12 }}>{liked ? "❤️" : "🤍"}</motion.span>
            <span className="tabular-nums text-fog">{likes.toLocaleString()}</span>
          </motion.button>
          <motion.button whileTap={{ scale: 0.85, rotate: 180 }} onClick={repost} className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[var(--c1)] to-[var(--c2)] px-3 py-1 text-xs font-semibold">
            ⟳ Repost <span className="tabular-nums opacity-80">{reposts.toLocaleString()}</span>
          </motion.button>
          <span className="ml-auto text-[11px] text-fog">✨ AI</span>
        </div>
        <p className="mt-2 min-h-[20px] text-[13px]"><b>yourbrand</b> {typed}</p>
        <div className="mt-1 flex min-h-[20px] gap-2 text-[13px]" style={{ color: "var(--c2)" }}>
          {c.tags.map((t, i) => (
            <motion.span key={t + cap} initial={false} animate={{ opacity: i < tagsOn ? 1 : 0, y: i < tagsOn ? 0 : 8 }}>{t}</motion.span>
          ))}
        </div>
      </DemoCard>
    </div>
  );
}
