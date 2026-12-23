"use client";

/**
 * ─────────────────────────────────────────────────────────────────────────
 *  🎄 SITE-WIDE SEASONAL SNOW — SAFE TO DELETE AFTER CHRISTMAS 🎄
 * ─────────────────────────────────────────────────────────────────────────
 *  A full-screen, fixed snowfall overlay that falls over the WHOLE website on
 *  every page. (The fairy-light garland is a separate piece that hangs from
 *  the navbar — see src/common/Navbar/NavGarland.tsx.)
 *
 *  WHY IT DOES NOT SLOW THE PAGE DOWN:
 *   • No image / font / network assets. Flakes are plain text drawn by the OS.
 *   • GPU-animated with `transform`/`opacity` only (no layout/reflow work).
 *   • Decorative: `pointer-events: none`, `aria-hidden`, fully hidden for
 *     users who prefer reduced motion.
 *   • Positions are generated with a deterministic (index-based) formula, so
 *     the server and client render identically — no hydration cost.
 *
 *  HOW TO REMOVE IT AFTER CHRISTMAS:
 *   1. Delete this file.
 *   2. In pages/_app.tsx, delete the  `const SnowOverlay = dynamic(...)`  line
 *      and the  `{!isBackendPage && <SnowOverlay />}`  line.
 * ─────────────────────────────────────────────────────────────────────────
 */

import React from "react";

// More flakes = heavier snow. Bump/lower this to taste.
const SNOW_COUNT = 60;
const CHARS = ["❄", "❅", "❆", "•", "•"]; // dots keep it light, not cluttered

// Deterministic per-flake values (no Math.random → identical on server/client).
const FLAKES = Array.from({ length: SNOW_COUNT }).map((_, i) => ({
  left: (i * 61.803) % 100, // golden-ratio spread across the width
  size: 6 + ((i * 7) % 11), // 6–16px
  dur: 8 + ((i * 13) % 12), // 8–19s fall time
  delay: -((i * 1.37) % 12), // negative → snow already mid-fall on load
  drift: (((i * 17) % 44) - 22), // -22..+22px horizontal sway
  char: CHARS[i % CHARS.length],
}));

const SnowOverlay = () => {
  return (
    <div className="tpSnow" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="tpSnow-flake"
          style={
            {
              left: `${f.left}%`,
              fontSize: `${f.size}px`,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
            } as React.CSSProperties
          }
        >
          {f.char}
        </span>
      ))}

      <style>{`
        .tpSnow {
          position: fixed;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
          z-index: 60; /* over page content, under the fixed navbar (100) and chat (9999) */
        }
        .tpSnow-flake {
          position: absolute;
          top: -24px;
          color: #ffffff;
          text-shadow: 0 0 4px rgba(255,255,255,.55), 0 0 2px rgba(0,0,0,.15);
          will-change: transform;
          animation-name: tpSnowFall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        @keyframes tpSnowFall {
          0%   { transform: translate(0, -24px) rotate(0deg); opacity: 0; }
          8%   { opacity: .95; }
          92%  { opacity: .95; }
          100% { transform: translate(var(--drift), 102vh) rotate(300deg); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .tpSnow { display: none; }
        }
      `}</style>
    </div>
  );
};

export default SnowOverlay;
