import { useEffect, useRef, useState } from "react";
import { heroSlides, HERO_FADE_MS, HERO_INTERVAL_MS } from "../data/hero";
import { nextIndex, prevIndex, shouldAutoplay } from "./hero/heroTiming";

const useReducedMotion = () => {
  const [reduced, setReduced] = useState(() => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
};

const useTabHidden = () => {
  const [hidden, setHidden] = useState(() => typeof document !== "undefined" && document.hidden);
  useEffect(() => {
    const on = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  return hidden;
};

/** Hero slider: 6 slides, changes by itself every 3 seconds, pauses on hover, on focus, when the tab is hidden and with reduced motion. */
export default function HeroSlider({ children }: { children?: React.ReactNode }) {
  const n = heroSlides.length;
  const [i, setI] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [manual, setManual] = useState(false);
  const reducedMotion = useReducedMotion();
  const tabHidden = useTabHidden();
  const root = useRef<HTMLElement>(null);

  const playing = shouldAutoplay({ reducedMotion, hovered, focused, tabHidden, userPaused, slides: n });
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setI((x) => nextIndex(x, n)), HERO_INTERVAL_MS);
    return () => window.clearTimeout(t);
  }, [playing, i, n]);

  const go = (to: number) => { setManual(true); setI(to); };

  return (
    <section
      ref={root}
      className="hero-slider"
      aria-roledescription="carousel"
      aria-label="Green Drive Tech highlights"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => { if (!root.current?.contains(e.relatedTarget as Node | null)) setFocused(false); }}
    >
      <div className="hero-slides" aria-live={manual || !playing ? "polite" : "off"}>
        {heroSlides.map((s, k) => (
          <div
            key={s.src}
            className={`hero-slide${k === i ? " on" : ""}`}
            style={{ transitionDuration: reducedMotion ? "0ms" : `${HERO_FADE_MS}ms` }}
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} of ${n}`}
            aria-hidden={k === i ? undefined : true}
          >
            <img style={{ objectPosition: s.position }} src={s.src} alt={s.alt} loading={k === 0 ? "eager" : "lazy"} width={1600} height={900} />
            {s.caption && <p className="hero-caption">{s.caption}</p>}
          </div>
        ))}
      </div>
      <div className="hero-overlay">{children}</div>
      <div className="hero-controls">
        <button type="button" className="hero-btn" onClick={() => go(prevIndex(i, n))} aria-label="Previous slide">‹</button>
        <button type="button" className="hero-btn" onClick={() => go(nextIndex(i, n))} aria-label="Next slide">›</button>
        <button type="button" className="hero-btn" onClick={() => setUserPaused((p) => !p)} aria-label={userPaused ? "Start slideshow" : "Pause slideshow"}>{userPaused ? "▶" : "❚❚"}</button>
        <div className="hero-dots">
          {heroSlides.map((_, k) => (
            <button key={k} type="button" className={`hero-dot${k === i ? " on" : ""}`} onClick={() => go(k)} aria-label={`Go to slide ${k + 1} of ${n}`} aria-current={k === i ? "true" : undefined} />
          ))}
        </div>
      </div>
    </section>
  );
}
