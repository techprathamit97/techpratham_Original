"use client";

/**
 * ─────────────────────────────────────────────────────────────────────────
 *  🎄 SEASONAL FAIRY-LIGHT GARLAND — SAFE TO DELETE AFTER CHRISTMAS 🎄
 * ─────────────────────────────────────────────────────────────────────────
 *  A wavy string of fairy lights with little hanging icons that hangs from
 *  the bottom edge of the navbar. Because it lives inside the STICKY navbar,
 *  it stays stuck to the top and is always visible while scrolling — it never
 *  scrolls away.
 *
 *  WHY IT DOES NOT SLOW THE PAGE DOWN:
 *   • No image / font / network assets. Bulbs & wire are pure CSS/SVG and the
 *     icons are plain text emoji (drawn by the OS).
 *   • GPU-animated with `transform`/`opacity` only (no layout work).
 *   • Decorative: `pointer-events: none`, `aria-hidden`, fully hidden for
 *     users who prefer reduced motion.
 *
 *  HOW TO REMOVE IT AFTER CHRISTMAS:
 *   1. Delete this file.
 *   2. In Navbar.tsx, delete the  `import NavGarland ...`  line and the single
 *      `<NavGarland />`  line (and the `relative` class note next to it).
 * ─────────────────────────────────────────────────────────────────────────
 */

import React, { useEffect, useState } from "react";

const BULB_COUNT = 28;
const DROOPS = 6; // how many downward sags across the width
const WIRE_TOP = 3; // px — the hang points (top of each arch)
const WIRE_DROP = 46; // px — how far each sag droops down (bigger = rounder arcs)

// y position (px) of the wire/bulb at horizontal fraction t (0..1). |sin|
// makes repeated arches that start/end at the top (hang points) and sag down.
const waveY = (t: number) =>
  WIRE_TOP + WIRE_DROP * Math.abs(Math.sin(t * DROOPS * Math.PI));

const WIRE_PATH = (() => {
  const steps = 64;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push(`${(t * 100).toFixed(2)} ${waveY(t).toFixed(2)}`);
  }
  return "M " + pts.join(" L ");
})();

// Icons that hang from the wire (vertical spot taken from waveY so they sit
// right on the garland).
const ICONS = [
  { t: 0.07, char: "🎁", size: 20, sway: 0 },
  { t: 0.22, char: "❄️", size: 18, sway: 1 },
  { t: 0.4, char: "🎄", size: 22, sway: 0 },
  { t: 0.57, char: "✨", size: 16, sway: 1 },
  { t: 0.74, char: "🔔", size: 18, sway: 0 },
  { t: 0.9, char: "🎅", size: 20, sway: 1 },
];

const NavGarland = () => {
  // Only show at the very top of the page; fade out on scroll so the hanging
  // lights never overlap the page content below. Uses a passive scroll
  // listener + rAF so it never causes scroll jank.
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    let raf = 0;
    const THRESHOLD = 20;
    const check = () => {
      raf = 0;
      setAtTop(window.scrollY <= THRESHOLD);
    };
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(check);
    };
    check(); // apply correct state on mount (e.g. hard refresh while scrolled)
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      className={`tpNavGarland ${atTop ? "" : "tpNavGarland--hidden"}`}
      aria-hidden="true"
    >
      {/* Wavy wire */}
      <svg
        className="tpNavGarland-wire"
        viewBox="0 0 100 58"
        preserveAspectRatio="none"
      >
        <path
          d={WIRE_PATH}
          fill="none"
          stroke="rgba(90,90,90,0.4)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Bulbs */}
      {Array.from({ length: BULB_COUNT }).map((_, i) => {
        const t = BULB_COUNT > 1 ? i / (BULB_COUNT - 1) : 0;
        return (
          <span
            key={i}
            className={`tpNavGarland-bulb b${i % 4}`}
            style={{ left: `${t * 100}%`, top: `${waveY(t)}px` }}
          />
        );
      })}

      {/* Hanging icons */}
      {ICONS.map((ic, i) => (
        <span
          key={`ic-${i}`}
          className={`tpNavGarland-icon ${ic.sway ? "sway-a" : "sway-b"}`}
          style={{
            left: `${ic.t * 100}%`,
            top: `${waveY(ic.t) + 6}px`,
            fontSize: ic.size,
          }}
        >
          {ic.char}
        </span>
      ))}

      <style>{`
        .tpNavGarland {
          position: absolute;
          left: 0;
          right: 0;
          top: 100%;          /* hang from the bottom edge of the navbar */
          height: 70px;
          pointer-events: none;
          overflow: visible;
          z-index: 1;         /* below nav dropdowns (z-50), above page content */
          transition: opacity .35s ease;
        }
        /* Hidden once the page is scrolled, so the lights only show at the top
           and never hang over the content below. */
        .tpNavGarland--hidden {
          opacity: 0;
          pointer-events: none;
        }
        .tpNavGarland-wire {
          position: absolute;
          top: 0; left: 0;
          width: 100%;
          height: 58px;
        }

        /* ---------- Bulbs ---------- */
        .tpNavGarland-bulb {
          position: absolute;
          width: 7px;
          height: 10px;
          margin-left: -3.5px;
          border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
          animation: tpNavBulb 2.4s ease-in-out infinite;
        }
        .tpNavGarland-bulb::before {
          content: "";
          position: absolute;
          top: -3px; left: 50%;
          width: 2px; height: 3px;
          transform: translateX(-50%);
          background: rgba(120,120,120,0.55);
        }
        .b0 { background:#ff5a5a; box-shadow:0 0 8px 2px rgba(255,90,90,.75); animation-delay:0s; }
        .b1 { background:#ffd34d; box-shadow:0 0 8px 2px rgba(255,211,77,.75); animation-delay:.3s; }
        .b2 { background:#5ad17a; box-shadow:0 0 8px 2px rgba(90,209,122,.75); animation-delay:.6s; }
        .b3 { background:#5aa9ff; box-shadow:0 0 8px 2px rgba(90,169,255,.75); animation-delay:.9s; }
        @keyframes tpNavBulb {
          0%, 100% { opacity: 1; filter: brightness(1.15); }
          50%      { opacity: .5; filter: brightness(.75); }
        }

        /* ---------- Hanging icons ---------- */
        .tpNavGarland-icon {
          position: absolute;
          line-height: 1;
          filter: drop-shadow(0 2px 3px rgba(0,0,0,.3));
          transform-origin: 50% -6px;
        }
        .tpNavGarland-icon::before {
          content: "";
          position: absolute;
          left: 50%;
          top: -7px;
          width: 1px;
          height: 8px;
          background: rgba(90,90,90,0.5);
          transform: translateX(-50%);
        }
        .sway-a { animation: tpNavSway 4s ease-in-out infinite; }
        .sway-b { animation: tpNavSway 5.2s ease-in-out infinite; animation-delay: .8s; }
        @keyframes tpNavSway {
          0%, 100% { transform: translateX(-50%) rotate(-6deg); }
          50%      { transform: translateX(-50%) rotate(6deg); }
        }

        @media (prefers-reduced-motion: reduce) {
          .tpNavGarland { display: none; }
        }
      `}</style>
    </div>
  );
};

export default NavGarland;
