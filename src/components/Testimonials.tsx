import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const testimonials = [
  "tbrkellah 3lik , les meilleurs cookies que j'ai testé , et meilleur rapport qualité prix ",
  "Wlit addicted l cookies dialkom ❤️‍🔥",
  "C'est delicieux , lah ytik saha 👏",
  "C'est trop bon wlah , ran3awd ncommander ",
  "wellah a7san w7din ki 3adlo cookies f tanger ",
  "cookies wa3rin bzaf ❤️ 3ejbona kamlin bina . M3a cafe ki jiw wow ",
  "wehda tnesik f akhra , lah y3tik saha!",
];

export function Testimonials() {
  const [active, setActive] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const total = testimonials.length;

  const goTo = (index: number, dir: "next" | "prev" = "next") => {
    if (animating) return;
    setDirection(dir);
    setAnimating(true);
    setTimeout(() => {
      setActive(index);
      setAnimating(false);
    }, 350);
  };

  const next = () => goTo((active + 1) % total, "next");
  const prev = () => goTo((active - 1 + total) % total, "prev");

  const resetTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(next, 6000);
  };

  useEffect(() => {
    timerRef.current = setInterval(next, 6000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [active]);

  const handlePrev = () => {
    prev();
    resetTimer();
  };

  const handleNext = () => {
    next();
    resetTimer();
  };

  const handleDot = (i: number) => {
    if (i === active) return;
    goTo(i, i > active ? "next" : "prev");
    resetTimer();
  };

  const { isArabic } = useLanguage();

  return (
    <section id="testimonials" className="scroll-mt-24 testimonials-section">
      {/* Background blobs */}
      <span className="t-blob t-blob-1" aria-hidden="true" />
      <span className="t-blob t-blob-2" aria-hidden="true" />

      <div className="t-inner">
        {/* Header */}
        <div className="t-header">
          <span className="t-badge">{isArabic ? "مراجعات العملاء" : "Customer Reviews"}</span>
          <h2 className="t-title">{isArabic ? "ماذا يقول الناس" : "What people are saying"}</h2>
          <p className="t-subtitle">
            {isArabic
              ? "كلمات حقيقية من أشخاص ذاقوا السحر."
              : "Real words from people who tasted the magic."}
          </p>
        </div>

        {/* Stage */}
        <div className="t-stage" aria-live="polite" aria-atomic="true">
          {/* Large decorative quote */}
          <svg className="t-quote-mark" viewBox="0 0 80 60" fill="none" aria-hidden="true">
            <path
              d="M0 36C0 16.118 16.118 0 36 0h4v12h-4C22.745 12 12 22.745 12 36v4H0V36ZM44 36C44 16.118 60.118 0 80 0h0v12h-4C62.745 12 52 22.745 52 36v4H44V36Z"
              fill="currentColor"
            />
          </svg>

          {/* Sliding quote */}
          <div
            className={`t-quote-wrap ${animating ? (direction === "next" ? "t-exit-left" : "t-exit-right") : "t-enter"}`}
          >
            <blockquote className="t-quote">{testimonials[active]}</blockquote>
          </div>

          {/* Progress bar */}
          <div className="t-progress-track" aria-hidden="true">
            <span key={active} className="t-progress-bar" />
          </div>
        </div>

        {/* Controls */}
        <div className="t-controls">
          <button
            type="button"
            className="t-arrow"
            onClick={handlePrev}
            aria-label="Previous review"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="t-dots" role="tablist">
            {testimonials.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={`Review ${i + 1}`}
                className={`t-dot ${i === active ? "t-dot-active" : ""}`}
                onClick={() => handleDot(i)}
              />
            ))}
          </div>

          <button type="button" className="t-arrow" onClick={handleNext} aria-label="Next review">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <style>{`
        /* ── Section wrapper ───────────────────────────────────── */
        .testimonials-section {
          position: relative;
          overflow: hidden;
          padding: 5rem 1.25rem;
          background: oklch(0.975 0.016 72);
          border-top: 1px solid oklch(0.9 0.028 71);
          border-bottom: 1px solid oklch(0.9 0.028 71);
        }

        /* ── Decorative blobs ──────────────────────────────────── */
        .t-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
        }
        .t-blob-1 {
          width: 28rem; height: 28rem;
          background: oklch(0.546 0.193 0.4 / 0.07);
          top: -6rem; left: -8rem;
        }
        .t-blob-2 {
          width: 22rem; height: 22rem;
          background: oklch(0.421 0.07 53.9 / 0.08);
          bottom: -4rem; right: -6rem;
        }

        /* ── Inner container ───────────────────────────────────── */
        .t-inner {
          position: relative;
          max-width: 780px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2.75rem;
        }

        /* ── Header ────────────────────────────────────────────── */
        .t-header {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.6rem;
        }
        .t-badge {
          display: inline-block;
          padding: 0.3rem 1rem;
          border-radius: 999px;
          border: 1px solid oklch(0.546 0.193 0.4 / 0.25);
          background: oklch(0.546 0.193 0.4 / 0.08);
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: oklch(0.546 0.193 0.4);
          font-family: var(--font-sans);
        }
        .t-title {
          font-family: var(--font-display);
          font-size: clamp(1.9rem, 4vw, 2.75rem);
          font-weight: 700;
          color: oklch(0.331 0.049 50.2);
          line-height: 1.15;
          margin: 0;
        }
        .t-subtitle {
          font-family: var(--font-sans);
          font-size: 0.95rem;
          color: oklch(0.55 0.054 58.2);
          margin: 0;
        }

        /* ── Stage (the card) ──────────────────────────────────── */
        .t-stage {
          width: 100%;
          position: relative;
          background: oklch(1 0 0 / 0.7);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid oklch(0.9 0.028 71);
          border-radius: 1.75rem;
          padding: 3rem 2.5rem 2.25rem;
          box-shadow:
            0 4px 6px -1px oklch(0.331 0.049 50.2 / 0.06),
            0 20px 50px -20px oklch(0.546 0.193 0.4 / 0.18);
          min-height: 220px;
          display: flex;
          flex-direction: column;
          gap: 2rem;
          overflow: hidden;
        }

        /* ── Quote mark SVG ────────────────────────────────────── */
        .t-quote-mark {
          position: absolute;
          top: 1.5rem;
          left: 2rem;
          width: 2.5rem;
          height: auto;
          color: oklch(0.546 0.193 0.4 / 0.12);
        }

        /* ── Animated quote wrapper ────────────────────────────── */
        .t-quote-wrap {
          transition: opacity 350ms ease, transform 350ms ease;
        }
        .t-enter {
          opacity: 1;
          transform: translateX(0);
        }
        .t-exit-left {
          opacity: 0;
          transform: translateX(-2rem);
        }
        .t-exit-right {
          opacity: 0;
          transform: translateX(2rem);
        }

        /* ── Quote text ────────────────────────────────────────── */
        .t-quote {
          font-family: var(--font-display);
          font-size: clamp(1.1rem, 2.5vw, 1.45rem);
          line-height: 1.65;
          font-weight: 500;
          color: oklch(0.331 0.049 50.2);
          margin: 0;
          padding-top: 1rem;
          text-align: center;
          font-style: italic;
        }

        /* ── Auto-play progress bar ────────────────────────────── */
        .t-progress-track {
          width: 100%;
          height: 2px;
          background: oklch(0.9 0.028 71);
          border-radius: 99px;
          overflow: hidden;
        }
        .t-progress-bar {
          display: block;
          height: 100%;
          width: 0%;
          background: linear-gradient(
            90deg,
            oklch(0.546 0.193 0.4) 0%,
            oklch(0.421 0.07 53.9) 100%
          );
          border-radius: 99px;
          animation: t-fill 6s linear forwards;
        }
        @keyframes t-fill {
          from { width: 0% }
          to   { width: 100% }
        }

        /* ── Controls row ──────────────────────────────────────── */
        .t-controls {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        /* ── Arrow buttons ─────────────────────────────────────── */
        .t-arrow {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 2.5rem;
          height: 2.5rem;
          border-radius: 50%;
          border: 1px solid oklch(0.9 0.028 71);
          background: oklch(1 0 0 / 0.8);
          color: oklch(0.421 0.07 53.9);
          cursor: pointer;
          transition: background 200ms, border-color 200ms, color 200ms, transform 150ms;
          flex-shrink: 0;
        }
        .t-arrow:hover {
          background: oklch(0.546 0.193 0.4);
          border-color: oklch(0.546 0.193 0.4);
          color: oklch(0.99 0.008 71);
          transform: scale(1.08);
        }
        .t-arrow:active {
          transform: scale(0.95);
        }

        /* ── Dots ──────────────────────────────────────────────── */
        .t-dots {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          flex-wrap: wrap;
          justify-content: center;
        }
        .t-dot {
          height: 0.45rem;
          border-radius: 999px;
          border: none;
          background: oklch(0.9 0.028 71);
          cursor: pointer;
          transition: width 300ms ease, background 300ms ease;
          width: 0.45rem;
          padding: 0;
        }
        .t-dot-active {
          width: 1.75rem;
          background: oklch(0.546 0.193 0.4);
        }
        .t-dot:hover:not(.t-dot-active) {
          background: oklch(0.55 0.054 58.2 / 0.6);
        }

        /* ── Responsive tweaks ─────────────────────────────────── */
        @media (max-width: 500px) {
          .t-stage {
            padding: 2.25rem 1.5rem 2rem;
          }
          .t-quote-mark {
            left: 1.5rem;
          }
        }
      `}</style>
    </section>
  );
}
