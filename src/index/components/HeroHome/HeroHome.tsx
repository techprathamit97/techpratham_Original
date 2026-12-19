"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import HeroSearch from "./HeroSearch";
import { EBOOK_GROUPS, EbookGroup } from '@/src/common/Navbar/ebookLinks';
import { IoIosArrowUp } from 'react-icons/io';

const HERO_VIDEO = '/home/hero/herovideo.mp4';
// Poster = the video's own first frame, so the transition from still → motion
// is seamless (the image just starts moving) instead of swapping to a
// different picture.
const HERO_POSTER = '/home/hero/herovideo-poster.webp';

const CHIP_ICONS: Record<string, string> = {
  Workday: '👤',
  ServiceNow: '⚙️',
  SAP: '📘',
  'MS Dynamics': '📄',
  'Software Testing': '🧪',
  'Data Analytics': '📈',
};


const HERO_CHIPS: Array<EbookGroup & { icon: string }> = EBOOK_GROUPS.map((group) => ({
  ...group,
  icon: CHIP_ICONS[group.shortLabel] ?? '📚',
}));

const HeroHome = () => {
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const posterRef = useRef<HTMLImageElement | null>(null);

  // Which e-book chip dropdown is open (click/tap based so it works on touch
  // devices too, where hover does not exist). null = all closed.
  const [openChip, setOpenChip] = useState<number | null>(null);
  const chipsRef = useRef<HTMLDivElement | null>(null);

  // Close the open chip dropdown when tapping/clicking outside the chip strip.
  useEffect(() => {
    if (openChip === null) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (chipsRef.current && !chipsRef.current.contains(e.target as Node)) {
        setOpenChip(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [openChip]);

  useEffect(() => {
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const shouldSkipVideo = connection?.saveData ||
      (typeof connection?.effectiveType === 'string' && /(^|-)2g$/.test(connection.effectiveType));
    const video = videoRef.current;
    const poster = posterRef.current;

    if (shouldSkipVideo || !video) return;

    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;

    const loadVideo = () => {
      if (cancelled) return;
      video.src = HERO_VIDEO;
      video.load();
      video.play().catch(() => {
        // Autoplay can be blocked; the poster remains visible in that case.
      });
    };

    // Start the video as soon as the high-priority poster has painted. The
    // poster is locked in first as the LCP element; the video is exactly the
    // same size, so when its frame paints it is NOT a *larger* paint and does
    // not become a new LCP candidate — the LCP stays the poster + headline.
    // Waiting for the poster to finish first also keeps the 2.4MB video from
    // stealing bandwidth from the poster's own download (protecting LCP time),
    // while loading it far sooner than before so the still-to-motion handoff
    // is nearly instant and matches the frame already on screen.
    const schedule = () => {
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(loadVideo);
      });
    };

    if (!poster || poster.complete) {
      schedule();
    } else {
      poster.addEventListener('load', schedule, { once: true });
      poster.addEventListener('error', schedule, { once: true });
    }

    return () => {
      cancelled = true;
      poster?.removeEventListener('load', schedule);
      poster?.removeEventListener('error', schedule);
      if (raf1) cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, []);

  return (
    <section className="relative w-full -mt-[64px] md:-mt-[80px] pt-[64px] md:pt-[10px]">
      {/* The poster is the stable initial hero and the video's poster frame. */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-black">
        <div className="relative h-full w-full">
          <img
            ref={posterRef}
            src={HERO_POSTER}
            alt=""
            // @ts-expect-error fetchpriority is a valid HTML attribute; React 18 needs it lowercase
            fetchpriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <video
            ref={videoRef}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ${
              isVideoPlaying ? 'opacity-100' : 'opacity-0'
            }`}
            poster={HERO_POSTER}
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={() => setIsVideoPlaying(true)}
          />
          <div className="absolute inset-0 bg-black/20 z-[1]" />
        </div>
      </div>

      <div className="relative min-h-[320px] md:h-[77vh] flex flex-col items-center justify-end z-10 pt-16 md:pt-24 pb-4 md:pb-6">

        {/* Headline + search — padded, centred */}
        <div className="flex w-full flex-col items-center text-center gap-6 md:gap-8 px-4">
          <h1
            className="font-serif italic text-3xl sm:text-4xl md:text-5xl xl:text-6xl font-semibold leading-tight text-[#ff2a3b] drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            Learn Today. <span className="text-white">Lead Tomorrow.</span>
          </h1>

          <HeroSearch />
        </div>


        {/* min-height reserves the chip row's vertical space so that when the
            web font swaps in and chip text metrics change, the row (and
            everything below it) does not move. This removes the font-swap
            layout shift that Lighthouse attributed to the Workday/ServiceNow
            chips (~0.17 CLS). */}
        <div ref={chipsRef} className="relative w-full mt-5 md:mt-6 min-h-[44px] md:min-h-[52px]">
       
          <div
            className="flex flex-nowrap items-center gap-2 md:gap-3
                          overflow-x-auto lg:overflow-x-visible lg:justify-center
                          no-scrollbar py-1 pl-4 pr-4 md:px-6">
            {HERO_CHIPS.map((chip, index) => {
              const alignRight = index >= HERO_CHIPS.length - 2;
              const isOpen = openChip === index;
              return (
                <div key={chip.label} className="relative shrink-0">
                  <button
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={isOpen}
                    onClick={() => setOpenChip(isOpen ? null : index)}
                    className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 md:px-4 md:py-2 text-[12px] font-bold shadow-sm ring-1 transition focus:outline-none focus:ring-2 focus:ring-red-200 ${
                      isOpen
                        ? 'bg-white text-[#C6151D] ring-red-200'
                        : 'bg-white/95 text-[#ff2a3b] ring-black/5 hover:bg-white hover:text-black hover:ring-red-200'
                    }`}
                  >
                    <span aria-hidden="true" className="text-base leading-none">{chip.icon}</span>
                    <span>{chip.label}</span>
                    <IoIosArrowUp
                      className={`w-3 h-3 shrink-0 transition-transform ${isOpen ? '-rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>

                  {/* DESKTOP dropdown — opens upward. Desktop row uses
                      overflow-x-visible so this is not clipped. Hidden on mobile
                      (mobile uses the shared panel rendered below the strip). */}
                  <div
                    className={`hidden lg:block absolute bottom-full mb-2 w-52 rounded-lg border border-gray-100 bg-white shadow-xl transition-all duration-200 z-50 ${
                      isOpen
                        ? 'opacity-100 visible translate-y-0'
                        : 'opacity-0 invisible pointer-events-none'
                    } ${alignRight ? 'right-0' : 'left-0'}`}
                    role="menu"
                  >
                    {chip.links.map((link, i) => (
                      <Link
                        key={`${chip.label}-${link.href}-${link.label}`}
                        href={link.href}
                        role="menuitem"
                        onClick={() => setOpenChip(null)}
                        className={`block px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-red-50 hover:text-[#C6151D] ${
                          i === 0 ? 'rounded-t-lg' : ''
                        } ${i === chip.links.length - 1 ? 'rounded-b-lg' : ''}`}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* MOBILE dropdown panel — absolutely positioned popup that floats
              over the content below, so it does NOT push the page structure
              down. Rendered outside the scrolling chip row so it is never
              clipped and never widens the page. */}
          {openChip !== null && (
            <div className="lg:hidden absolute left-4 right-4 top-full z-50">
              <div className="w-full rounded-lg border border-gray-100 bg-white shadow-xl overflow-hidden" role="menu">
                {HERO_CHIPS[openChip].links.map((link) => (
                  <Link
                    key={`m-${HERO_CHIPS[openChip].label}-${link.href}-${link.label}`}
                    href={link.href}
                    role="menuitem"
                    onClick={() => setOpenChip(null)}
                    className="block px-4 py-2.5 text-sm text-gray-700 border-b border-gray-50 last:border-b-0 hover:bg-red-50 hover:text-[#C6151D] transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Running Santa — jogs along the exact BOTTOM edge of the hero section,
          pauses in the middle, then runs off. Pure SVG + CSS (no image asset).
          It is a decorative overlay: pointer-events-none keeps everything below
          clickable, and it is hidden for users who prefer reduced motion. */}
      <div className="tpSanta-track" aria-hidden="true">
        <div className="tpSanta-run">
          <div className="tpSanta-face">
          <div className="tpSanta-bob">
            <svg viewBox="0 0 50 80" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* ---- Sack of e-books (behind the body) ---- */}
              <g>
                <rect x="12.5" y="30" width="4" height="9" rx="0.6" fill="#3b82f6" transform="rotate(-12 14.5 34)" />
                <rect x="15.5" y="29" width="4" height="10" rx="0.6" fill="#22c55e" transform="rotate(2 17.5 34)" />
                <rect x="18.5" y="30.5" width="4" height="9" rx="0.6" fill="#eab308" transform="rotate(14 20.5 35)" />
                <ellipse cx="13" cy="48" rx="9.5" ry="9" fill="#b9822f" />
                <path d="M8 40 Q 13 36 19 39" stroke="#8c5e1f" strokeWidth="1.4" strokeLinecap="round" />
                <ellipse cx="16.5" cy="40" rx="3.2" ry="2" fill="#a5741f" />
              </g>

              {/* ---- Back leg (animated) ---- */}
              <g className="tpSanta-leg-back">
                <rect x="21.5" y="57" width="5" height="14" rx="2.2" fill="#a31d1d" />
                <rect x="18.5" y="70.5" width="10.5" height="5" rx="2.4" fill="#141414" />
              </g>
              {/* ---- Front leg (animated) ---- */}
              <g className="tpSanta-leg-front">
                <rect x="27.5" y="57" width="5" height="14" rx="2.2" fill="#c62828" />
                <rect x="26" y="70.5" width="11" height="5" rx="2.4" fill="#1d1d1d" />
              </g>

              {/* ---- Coat / body ---- */}
              <rect x="17" y="38" width="22" height="24" rx="8" fill="#d6232e" />
              <rect x="16" y="57.5" width="24" height="4.5" rx="2.2" fill="#ffffff" />
              <rect x="17" y="51" width="22" height="4.2" fill="#242424" />
              <rect x="25.5" y="49.8" width="6.2" height="6.4" rx="1.2" fill="#f1c40f" />
              <rect x="27" y="51.3" width="3.2" height="3.4" rx="0.6" fill="#b8860b" />

              {/* ---- Front arm (animated, swings) ---- */}
              <g className="tpSanta-arm-front">
                <rect x="31.5" y="41" width="5.5" height="13" rx="2.6" fill="#d6232e" />
                <rect x="31" y="52" width="6.5" height="3.2" rx="1.2" fill="#ffffff" />
                <circle cx="34.2" cy="57" r="3.1" fill="#161616" />
              </g>

              {/* ---- Head ---- */}
              <path d="M17 24 Q 19 7 42 10 Q 33 16 36 24 Z" fill="#d6232e" />
              <ellipse cx="26.5" cy="24" rx="10.5" ry="3.3" fill="#ffffff" />
              <circle cx="42" cy="10" r="3.3" fill="#ffffff" />
              <circle cx="28" cy="29" r="8.2" fill="#f2c6a0" />
              <path d="M20 29 Q 21 44 29 46 Q 37 44 37 29 Q 33.5 40 29 41 Q 24.5 40 20 29 Z" fill="#ffffff" />
              <path d="M23.5 31 Q 29 34.5 34.5 31 Q 29 33.2 23.5 31 Z" fill="#ffffff" />
              <circle cx="26" cy="27" r="1" fill="#1a1a1a" />
              <circle cx="31" cy="27" r="1" fill="#1a1a1a" />
              <circle cx="29" cy="30" r="1.7" fill="#e79b74" />
            </svg>
          </div>
          </div>
        </div>
      </div>

      <style>{`
        .tpSanta-track {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 96px;
          pointer-events: none;
          z-index: 20;
          overflow: hidden;
        }
        .tpSanta-run {
          position: absolute;
          bottom: 0;
          width: 58px;
          height: 92px;
          margin-left: -29px;
          will-change: left;
          animation: tpSantaRun 40s linear infinite;
        }
        /* Flips Santa to face the direction he is walking (right on the way
           out, left on the way back) so he never moonwalks. */
        .tpSanta-face {
          width: 100%;
          height: 100%;
          animation: tpSantaFace 40s linear infinite;
        }
        .tpSanta-bob {
          width: 100%;
          height: 100%;
          transform-origin: 50% 100%;
          animation: tpSantaBob 0.9s ease-in-out infinite;
        }
        .tpSanta-leg-front,
        .tpSanta-leg-back,
        .tpSanta-arm-front {
          transform-box: fill-box;
        }
        .tpSanta-leg-front { transform-origin: 50% 0%; animation: tpSantaLegF 0.9s ease-in-out infinite; }
        .tpSanta-leg-back  { transform-origin: 50% 0%; animation: tpSantaLegB 0.9s ease-in-out infinite; }
        .tpSanta-arm-front { transform-origin: 50% 8%; animation: tpSantaLegB 0.9s ease-in-out infinite; }

        /* Santa stays on screen at all times: he walks left → right, pausing
           on each of the 6 e-book chips, then turns around and walks back,
           pausing again, then repeats forever. Each chip gets a "move to it"
           step followed by a "pause on it" step. */
        @keyframes tpSantaRun {
          /* ----- walk right, stopping on each chip ----- */
          0%   { left: 8%; }    4%  { left: 8%; }    /* chip 1 */
          8%   { left: 24%; }   12% { left: 24%; }   /* chip 2 */
          16%  { left: 40%; }   20% { left: 40%; }   /* chip 3 */
          24%  { left: 56%; }   28% { left: 56%; }   /* chip 4 */
          32%  { left: 72%; }   36% { left: 72%; }   /* chip 5 */
          40%  { left: 88%; }   48% { left: 88%; }   /* chip 6 — turn around */
          /* ----- walk back left, stopping on each chip ----- */
          52%  { left: 72%; }   56% { left: 72%; }   /* chip 5 */
          60%  { left: 56%; }   64% { left: 56%; }   /* chip 4 */
          68%  { left: 40%; }   72% { left: 40%; }   /* chip 3 */
          76%  { left: 24%; }   80% { left: 24%; }   /* chip 2 */
          84%  { left: 8%; }    100% { left: 8%; }   /* chip 1 — turn around */
        }
        @keyframes tpSantaFace {
          /* face right while walking out... */
          0%, 45%   { transform: scaleX(1); }
          /* ...flip to face left during the turn at the far right... */
          48%, 97%  { transform: scaleX(-1); }
          /* ...flip back to face right for the next lap. */
          100%      { transform: scaleX(1); }
        }
        @keyframes tpSantaBob {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-3px); }
        }
        @keyframes tpSantaLegF {
          0%, 100% { transform: rotate(24deg); }
          50%      { transform: rotate(-24deg); }
        }
        @keyframes tpSantaLegB {
          0%, 100% { transform: rotate(-24deg); }
          50%      { transform: rotate(24deg); }
        }

        @media (prefers-reduced-motion: reduce) {
          .tpSanta-track { display: none; }
        }
      `}</style>
    </section>
  );
};

export default HeroHome;