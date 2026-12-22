"use client";

import Lenis from "lenis";
import { useEffect } from "react";

declare global {
  interface Window { __lenis?: Lenis }
}

export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, autoRaf: true, anchors: { offset: 0 } });
    window.__lenis = lenis;
    return () => { lenis.destroy(); window.__lenis = undefined; };
  }, []);
  return null;
}
