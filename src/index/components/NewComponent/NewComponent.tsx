"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { ChevronLeft, ChevronRight, Play, Heart, MessageCircle, Volume2, VolumeX } from "lucide-react";
import "swiper/css";

/* ================= CONSTANTS ================= */

// Student review videos. The FULL video only downloads when the user presses play.
// We load `preload="metadata"` + a `#t=0.1` fragment so the first frame shows as the
// thumbnail (instead of a blank black box) without pulling the whole file.
// 👉 Edit `person` / `role` / `likes` / `comments` below to match each video.
const REVIEW_VIDEOS = [
  { url: "https://content.techpratham.com/videoRevies.mp4", person: "Student Review", role: "TechPratham Learner", likes: "3.2k", comments: "118" },
  { url: "https://content.techpratham.com/videoRiview.mp4", person: "Pragya Sharma", role: "Workday HCM @ Infosys", likes: "4.9k", comments: "312" },
  { url: "https://content.techpratham.com/videoRevies1.mp4", person: "Student Review", role: "TechPratham Learner", likes: "2.7k", comments: "96" },
  { url: "https://content.techpratham.com/videoReview2.mp4", person: "Student Review", role: "TechPratham Learner", likes: "5.1k", comments: "204" },
];

// Append a frame fragment so browsers paint the first frame as the poster.
const posterSrc = (url: string) => `${url}#t=0.1`;

/* ----- Recently placed candidates (data mirrored from AlumniHome) ----- */
const placedPhoto = (file: string) => `/home/placed/${encodeURIComponent(file)}`;

const PLACED = [
  { name: 'PRASHANT PATIL', company: 'PWD Maharashtra', file: 'PRASHANT.webp', logo: '/home/client-logo/pwd.webp' },
  { name: 'Ananya', company: 'Cognizant', file: 'ANANYA= cognizant_11zon.jpg', logo: '/home/client-logo/Cognizent.svg' },
  { name: 'Abdul', company: 'TCS', file: 'Abdul=  tata consultancy services_11zon.webp', logo: '/home/client-logo/tcs.svg' },
  { name: 'Anilkumar', company: 'Accenture', file: 'Anilkumar =accenture_11zon.webp', logo: '/home/client-logo/accenture.svg' },
  { name: 'Ankur', company: 'Ascent HR', file: 'Ankit Kumar = ascent hr_11zon.jpg', logo: '/home/client-logo/AscentHR.svg' },
  { name: 'Chhavi', company: 'Genpact', file: 'Chhavi Srivastava == genpact_11zon.webp', logo: '/home/client-logo/genpact.svg' },
  { name: 'G Gowthami', company: 'Zelis', file: 'G Gowthami zelis_11zon.webp', logo: '/home/client-logo/ZELIS.svg' },
  { name: 'Nandani', company: 'Cognizant', file: 'NANDANI =cognizant_11zon.jpg', logo: '/home/client-logo/Cognizent.svg' },
  { name: 'Mahaboob', company: 'ONX', file: 'P Mahaboob Basha = onx_11zon.jpg', logo: '/home/client-logo/ONX.svg' },
  { name: 'Priya', company: 'Bosch', file: 'PRIYA = bosch_11zon.jpg', logo: '/home/client-logo/bosch.png' },
  { name: 'Priyanka', company: 'Accenture', file: 'PRIYANKA = accenture_11zon.jpg', logo: '/home/client-logo/accenture.svg' },
  { name: 'Preeti', company: 'WNS', file: 'Preeti Saini = wns_11zon.jpg', logo: '/home/client-logo/WNS.svg' },
  { name: 'Rachamreddy', company: 'Zelis', file: 'Rachamreddy Hemanth Reddy = zelis_11zon.jpg', logo: '/home/client-logo/ZELIS.svg' },
  { name: 'Simran', company: 'Deloitte', file: 'SIMRAN = deloitte_11zon.jpg', logo: '/home/client-logo/deloitte.svg' },
  { name: 'Soraj', company: 'Cognizant', file: 'SORAJ = cognizant_11zon.jpg', logo: '/home/client-logo/Cognizent.svg' },
  { name: 'Vidhi', company: 'Accenture', file: 'VIDHI =accenture_11zon.jpg', logo: '/home/client-logo/accenture.svg' },
  { name: 'Vibhati', company: 'Accenture', file: 'Vibhati= accenture_11zon.jpg', logo: '/home/client-logo/accenture.svg' },
  { name: 'Vijay', company: 'Accenture', file: 'Vijay = accenture_11zon.jpg', logo: '/home/client-logo/accenture.svg' },
  { name: 'Hamsini', company: 'Cognizant', file: 'hamsini chiruvolu= cognizant_11zon.webp', logo: '/home/client-logo/Cognizent.svg' },
  { name: 'Swetha', company: 'Deloitte', file: 'swetha T = deloitte_11zon.jpg', logo: '/home/client-logo/deloitte.svg' },
  { name: 'Ashish', company: 'Techchilla', file: 'ASHISH techchilla_11zon.webp', logo: '/home/client-logo/Techchilla.jpeg' },
  { name: 'Anand Mirle', company: 'IT Pros', file: 'Anand Mirle it pros_11zon.webp', logo: '/home/client-logo/IT Pros.png' },
  { name: 'Ashutosh Gupta', company: 'RST Solutions', file: 'Ashutosh Gupta rst soltion_11zon.webp', logo: '/home/client-logo/RST.jpeg' },
  { name: 'Bhanu', company: 'VIP Point Solutions', file: 'Bhanu= vip point slotion_11zon.jpg', logo: '/home/client-logo/VIP Point Solutions.jpeg' },
  { name: 'Dasarath Anand', company: 'Jade Global', file: 'Dasarath Anand  jade global_11zon.webp', logo: '/home/client-logo/Jade Global.png' },
  { name: 'MD Faiz', company: 'Mercer', file: 'MD FAIZ = mercer_11zon.jpg', logo: '/home/client-logo/Mercer.webp' },
  { name: 'Madhava Reddy', company: 'Nana Solutions', file: 'Madhava Reddy nana soltion_11zon.webp', logo: '/home/client-logo/Nana Solutions.png' },
  { name: 'Madhusudhan Rao', company: 'Infoyas', file: 'Madhusudhan Rao  = infoyas_11zon.jpg', logo: '/home/client-logo/Infoyas.png' },
  { name: 'Mahizhan Chandiran', company: 'Workday', file: 'Mahizhan Chandiran= workday_11zon.webp', logo: '/home/client-logo/Workday.jpeg' },
  { name: 'Natasha', company: '360 Cloud', file: 'NATASHA = 360 cloud_11zon.jpg', logo: '/home/client-logo/360 Cloud.jpeg' },
  { name: 'Natasha', company: 'PwC', file: 'NATASHA = pwc_11zon.jpg', logo: '/home/client-logo/PwC.png' },
  { name: 'Nikhil', company: 'Nagarro', file: 'NIKHIL = nagaroo_11zon.jpg', logo: '/home/client-logo/Nagarro.png' },
  { name: 'Naveen', company: 'Kimberly-Clark', file: 'Naveen = kimberly clerk_11zon.jpg', logo: '/home/client-logo/Kimberly-Clark.jpeg' },
  { name: 'Suresh', company: 'Hero Honda', file: 'SURESH = honda hero_11zon.jpg', logo: '/home/client-logo/Hero Honda.png' },
  { name: 'Sai Manohar', company: 'Kforce', file: 'Sai Manohar = kforce_11zon.jpg', logo: '/home/client-logo/Kforce.png' },
  { name: 'Shivangi Sharma', company: 'Frozen Fox Studio', file: 'Shivangi Sharma= Frozen Fox Studio_11zon.jpg', logo: '/home/client-logo/Frozen Fox Studio.jpeg' },
  { name: 'Vandhana', company: 'Whitehead', file: 'VANDHANA = white head_11zon.jpg', logo: '/home/client-logo/Whitehead.png' },
  { name: 'Vikram N', company: 'Reliable Software', file: 'Vikram N =  Reliable Software_11zon.jpg', logo: '/home/client-logo/Reliable Software.jpeg' },
];

// Three back-to-back copies so the story rail can scroll forever and loop
// seamlessly: the active item stays in the middle copy and re-bases by one whole
// copy (same people, identical neighbours) when it reaches an edge.
const PLACED_LOOP = [...PLACED, ...PLACED, ...PLACED];

// Scattered background avatars (all placed people). Deterministic positions so
// the server and client render identically (no hydration mismatch).
const BG_AVATARS = PLACED.map((p, i) => ({
  file: p.file,
  name: p.name,
  left: 2 + (i * 29) % 94,
  top: 2 + (i * 47) % 90,
  size: 34 + (i % 4) * 9,
  delay: (i % 7) * 0.45,
  dur: 4 + (i % 5),
  ring: i % 2 === 0 ? '#FF2A3B' : '#ffffff',
}));

/* ================= TYPES ================= */
interface SectionProps {
  id?: string;
  initialEvents?: EventItem[];
}
interface EventItem {
  _id: string;
  type: "video" | "placement" | "hiring";
  videoUrl?: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

/* ================= HELPERS ================= */

// 🔥 Converts ANY YouTube URL to EMBED URL
const toYoutubeEmbed = (url: string) => {
  if (url.includes("embed")) return url;

  if (url.includes("shorts/")) {
    const id = url.split("shorts/")[1].split("?")[0];
    return `https://www.youtube.com/embed/${id}`;
  }

  if (url.includes("watch?v=")) {
    const id = url.split("watch?v=")[1].split("&")[0];
    return `https://www.youtube.com/embed/${id}`;
  }

  if (url.includes("youtu.be/")) {
    const id = url.split("youtu.be/")[1].split("?")[0];
    return `https://www.youtube.com/embed/${id}`;
  }

  return url;
};

// Check if image was uploaded or updated within last 5 days
const isNewImage = (createdAt?: string, updatedAt?: string) => {
  if (!createdAt && !updatedAt) return false;

  const today = new Date();

  // Check createdAt
  if (createdAt) {
    const uploadDate = new Date(createdAt);
    const diffTime = Math.abs(today.getTime() - uploadDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays <= 5) return true;
  }

  // Check updatedAt
  if (updatedAt) {
    const updateDate = new Date(updatedAt);
    const diffTime = Math.abs(today.getTime() - updateDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays <= 5) return true;
  }

  return false;
};

/* ================= COMPONENT ================= */

export default function PromoSection({ id, initialEvents = [] }: SectionProps) {
  const [videos, setVideos] = useState<string[]>([]);
  const [placements, setPlacements] = useState<string[]>([]);
  const [hirings, setHirings] = useState<string[]>([]);
  const [hiringDates, setHiringDates] = useState<{ createdAt: string; updatedAt: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);


  // ----- Student-review reel player state -----
  const reviewVideoRef = useRef<HTMLVideoElement>(null);
  const [activeReview, setActiveReview] = useState(0);
  const [reviewPlaying, setReviewPlaying] = useState(false);
  const [reviewMuted, setReviewMuted] = useState(false);

  const activeReviewData = REVIEW_VIDEOS[activeReview];

  const playReview = useCallback(() => {
    const v = reviewVideoRef.current;
    if (!v) return;
    v.muted = reviewMuted;
    v.play().then(() => setReviewPlaying(true)).catch(() => {});
  }, [reviewMuted]);

  const selectReview = useCallback((index: number) => {
    setActiveReview(index);
    setReviewPlaying(false);
  }, []);

  const toggleReviewMute = useCallback(() => {
    setReviewMuted((m) => {
      const next = !m;
      if (reviewVideoRef.current) reviewVideoRef.current.muted = next;
      return next;
    });
  }, []);

  // ----- Rocket "recently placed" infinite loop -----
  // The rail renders PLACED three times; the active index lives in the middle
  // copy and re-bases by one whole copy at the edges, so it loops forever with
  // no visible reset.
  const N = PLACED.length;
  const placedRailRef = useRef<HTMLDivElement>(null);
  const centerInstantRef = useRef(true); // first centering + loop re-bases jump without animation
  const [pos, setPos] = useState(N); // start at the beginning of the middle copy
  const [launching, setLaunching] = useState(false);
  const placedCurrent = PLACED[((pos % N) + N) % N];

  // Advance one candidate at a time: fly in, sit, launch up, repeat — forever.
  useEffect(() => {
    if (N <= 1) return;
    const launchTimer = setTimeout(() => setLaunching(true), 2000);
    const nextTimer = setTimeout(() => {
      setLaunching(false);
      setPos((p) => p + 1);
    }, 2800);
    return () => {
      clearTimeout(launchTimer);
      clearTimeout(nextTimer);
    };
  }, [pos, N]);

  // Seamless loop: when the active item leaves the middle copy, jump back by one
  // whole copy with no animation (same person, identical neighbours → invisible).
  useEffect(() => {
    if (N <= 1) return;
    if (pos >= 2 * N || pos < N) {
      const t = setTimeout(() => {
        centerInstantRef.current = true;
        setPos((p) => (p >= 2 * N ? p - N : p + N));
      }, 600);
      return () => clearTimeout(t);
    }
  }, [pos, N]);

  // Keep the active candidate exactly centered in the rail (rocket "loads" it).
  useEffect(() => {
    const rail = placedRailRef.current;
    if (!rail) return;
    const el = rail.children[pos] as HTMLElement | undefined;
    if (!el) return;
    const railRect = rail.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const delta =
      elRect.left + elRect.width / 2 - (railRect.left + railRect.width / 2);
    const behavior: ScrollBehavior = centerInstantRef.current ? "auto" : "smooth";
    centerInstantRef.current = false;
    rail.scrollTo({ left: rail.scrollLeft + delta, behavior });
  }, [pos]);

  /* ================= MEMOIZED VALUES ================= */
  const hasHirings = useMemo(() => hirings.length > 0, [hirings]);

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    // Process initial server-side data if available
    if (initialEvents.length > 0) {
      const videoItems: string[] = [];
      const placementItems: string[] = [];
      const hiringItems: string[] = [];
      const hiringDateItems: { createdAt: string; updatedAt: string }[] = [];

      initialEvents.forEach((item) => {
        if (item.type === "video" && item.videoUrl) {
          videoItems.push(`${toYoutubeEmbed(item.videoUrl)}?enablejsapi=1`);
        } else if (item.type === "placement" && item.image) {
          placementItems.push(item.image);
        } else if (item.type === "hiring" && item.image) {
          hiringItems.push(item.image);
          hiringDateItems.push({
            createdAt: item.createdAt || '',
            updatedAt: item.updatedAt || ''
          });
        }
      });

      setVideos(videoItems);
      setPlacements(placementItems);
      setHirings(hiringItems);
      setHiringDates(hiringDateItems);
      return;
    }

    // Fallback: fetch client-side if no initial data
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/event", {
          cache: "no-store",
          next: { revalidate: 0 }
        });

        if (!res.ok) {
          throw new Error('Failed to fetch events');
        }

        const data: EventItem[] = await res.json();

        const videoItems: string[] = [];
        const placementItems: string[] = [];
        const hiringItems: string[] = [];
        const hiringDateItems: { createdAt: string; updatedAt: string }[] = [];

        data.forEach((item) => {
          if (item.type === "video" && item.videoUrl) {
            videoItems.push(`${toYoutubeEmbed(item.videoUrl)}?enablejsapi=1`);
          } else if (item.type === "placement" && item.image) {
            placementItems.push(item.image);
          } else if (item.type === "hiring" && item.image) {
            hiringItems.push(item.image);
            hiringDateItems.push({
              createdAt: item.createdAt || '',
              updatedAt: item.updatedAt || ''
            });
          }
        });

        setVideos(videoItems);
        setPlacements(placementItems);
        setHirings(hiringItems);
        setHiringDates(hiringDateItems);
      } catch (error) {
        console.error('Error fetching events:', error);
        setVideos([]);
        setPlacements([]);
        setHirings([]);
        setHiringDates([]);
      } finally {
        setLoading(false);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  /* ================= UI ================= */

  return (
    <section id={id} className="w-full bg-[#fdfbfb] overflow-hidden">
      <style>{`
        @keyframes rpEnter { 0% { transform: translateY(120%); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
        @keyframes rpLaunch { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(-190%); opacity: 0; } }
        @keyframes rpFlame { 0%,100% { transform: translateX(-50%) scaleY(1); opacity: .85; } 50% { transform: translateX(-50%) scaleY(1.45); opacity: 1; } }
        @keyframes rpGlow { 0%,100% { opacity: .75; transform: translate(-50%,-50%) scale(1); } 50% { opacity: 1; transform: translate(-50%,-50%) scale(1.06); } }
        @keyframes rpConfetti { 0% { transform: translateY(-8px) rotate(0deg); } 100% { transform: translateY(14px) rotate(360deg); } }
        @keyframes rpFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        .rp-rocket { animation: rpEnter .6s ease-out both; }
        .rp-rocket.rp-launching { animation: rpLaunch .8s ease-in forwards; }
        .rp-flame { position: absolute; left: 50%; bottom: 6%; width: 22px; height: 40px; transform: translateX(-50%); border-radius: 50% 50% 50% 50% / 62% 62% 38% 38%; background: radial-gradient(circle at 50% 20%, #ffffff 0%, #FF2A3B 75%); filter: blur(1px); animation: rpFlame .25s infinite; z-index: -1; }
        .rp-avatar { position: absolute; border-radius: 9999px; overflow: hidden; opacity: .22; box-shadow: 0 6px 18px rgba(0,0,0,.4); animation-name: rpFloat; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }

        /* ----- Middle card rocket stage ----- */
        .rp-glow-mid { position: absolute; left: 50%; top: 78px; transform: translate(-50%,-50%); width: 180px; height: 180px; border-radius: 9999px; background: radial-gradient(circle, rgba(255,42,59,.30) 0%, rgba(255,42,59,.12) 45%, rgba(255,42,59,0) 72%); animation: rpGlow 2.2s ease-in-out infinite; }
        .rp-circle-mid { position: absolute; left: 50%; top: 8px; transform: translateX(-50%); width: 120px; height: 120px; border-radius: 9999px; overflow: hidden; background: #1A1A52; box-shadow: 0 0 0 4px #FF2A3B, 0 12px 32px rgba(0,0,0,.25); }

        /* ----- Horizontal avatar rail scrollbar ----- */
        .rp-rail::-webkit-scrollbar { display: none; }
        .rp-rail { scrollbar-width: none; -ms-overflow-style: none; }

        /* ----- Red pill title ----- */
        .rp-pill { background: #e11d2a; color: #fff; border-radius: 9999px; box-shadow: 0 10px 22px rgba(225,29,42,.35); }
      `}</style>

      <div className="max-w-6xl mx-auto px-4 py-4">
        {/* Dark navy panel holding the three cards */}
        <div
          className="relative overflow-hidden p-3 md:p-5"
          style={{
            background:
              "radial-gradient(circle at 50% 25%, #28287a 0%, #1a1a56 55%, #121238 100%)",
          }}
        >
          {/* Scattered faded avatars behind the cards */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
            {BG_AVATARS.map((a, i) => (
              <div
                key={`bg-avatar-${i}`}
                className="rp-avatar"
                style={{
                  left: `${a.left}%`,
                  top: `${a.top}%`,
                  width: `${a.size}px`,
                  height: `${a.size}px`,
                  border: `2px solid ${a.ring}`,
                  animationDelay: `${a.delay}s`,
                  animationDuration: `${a.dur}s`,
                }}
              >
                <Image
                  src={placedPhoto(a.file)}
                  alt=""
                  width={a.size}
                  height={a.size}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          {/* ================= CARDS ================= */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* ============ LEFT – LATEST HIRING ============ */}
            <div className=" rounded-3xl shadow-xl p-3 md:p-4 flex flex-col">
              <div className="flex justify-center mb-3">
                <span className="rp-pill inline-flex items-center gap-2 font-serif font-bold text-base md:text-lg px-5 py-1.5">
                  Latest Hiring
                  <Image
                    src="/home/hero/logo/new_red.gif"
                    alt="NEW"
                    width={40}
                    height={20}
                    className="w-9 h-5 bg-white rounded object-contain"
                    unoptimized
                  />
                </span>
              </div>

              {/* Poster carousel */}
              <div className="relative h-[300px] rounded-2xl overflow-hidden">
                {!loading && hasHirings && (
                  <Swiper
                    autoplay={{ delay: 2800, disableOnInteraction: false }}
                    loop={hirings.length > 1}
                    modules={[Autoplay]}
                    className="h-full"
                  >
                    {hirings.map((img, index) => (
                      <SwiperSlide key={`left-hiring-${index}`}>
                        <div
                          onClick={() => {
                            setSelectedImage(img);
                            setSelectedImageIndex(index);
                          }}
                          className="cursor-pointer w-full h-full relative"
                        >
                          {isNewImage(
                            hiringDates[index]?.createdAt,
                            hiringDates[index]?.updatedAt
                          ) && (
                              <div className="absolute top-1 right-2 z-10">
                                <Image
                                  src="/home/hero/logo/new_red.gif"
                                  alt="NEW"
                                  width={40}
                                  height={20}
                                  className="w-10 h-5 bg-white object-contain"
                                  unoptimized
                                />
                              </div>
                            )}

                          <Image
                            src={img}
                            alt={`Hiring ${index + 1}`}
                            width={400}
                            height={520}
                            sizes="(max-width: 1024px) 90vw, 360px"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      </SwiperSlide>
                    ))}
                  </Swiper>
                )}

                {loading && (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-gray-400 text-sm">Loading...</div>
                  </div>
                )}

                {!loading && !hasHirings && (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-gray-400 text-sm">No hiring posts.</div>
                  </div>
                )}
              </div>

            </div>

            {/* ============ MIDDLE – RECENTLY PLACED ============ */}
            <div className="bg-white/20 backdrop-blur-sm border border-white/15 rounded-3xl shadow-xl p-3 md:p-4 flex flex-col">
              <div className="flex justify-center mb-3">
                <span className="rp-pill inline-flex items-center font-serif font-bold text-base md:text-lg px-6 py-1.5">
                  Recently Placed
                </span>
              </div>

              {/* Candidate chip */}
              <div className="flex  justify-center mb-1">
                <div className="bg-white rounded-xl shadow-md border border-gray-100 px-3 py-1.5 flex items-center gap-2 max-w-full">
                  <div className="w-8 h-8 shrink-0 rounded-full border bg-white shadow-sm flex items-center justify-center overflow-hidden">
                    <Image
                      src={encodeURI(placedCurrent.logo)}
                      alt={placedCurrent.company}
                      width={32}
                      height={32}
                      className="object-contain w-6 h-6"
                    />
                  </div>
                  <div className="leading-tight min-w-0">
                    <p className="text-[#1A1A52] font-extrabold text-sm truncate">
                      {placedCurrent.name}
                    </p>
                    <p className="text-[#FF2A3B] font-semibold text-xs truncate">
                      Placed at {placedCurrent.company}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rocket stage */}
              <div className="relative flex-1 min-h-[210px] flex items-start justify-center pt-2">
                <div className="relative w-[210px] h-[200px]">
                  <div className="rp-glow-mid" />

                  {/* Candidate photo circle */}
                  <div className="rp-circle-mid">
                    <Image
                      key={placedCurrent.file}
                      src={placedPhoto(placedCurrent.file)}
                      alt={placedCurrent.name}
                      width={160}
                      height={160}
                      className="w-full h-full object-cover [object-position:center_70%]"
                    />
                  </div>

                  {/* Rocket */}
                  <div className="absolute left-1/2 -translate-x-1/2 top-[98px]">
                    <div
                      key={pos % N}
                      className={`rp-rocket relative ${launching ? "rp-launching" : ""}`}
                    >
                      <svg viewBox="0 0 200 320" className="w-[92px] md:w-[104px] h-auto drop-shadow-xl">
                        <defs>
                          <clipPath id="rp-window-clip">
                            <circle cx="100" cy="150" r="40" />
                          </clipPath>
                          <clipPath id="rp-photo-clip">
                            <circle cx="100" cy="216" r="24" />
                          </clipPath>
                        </defs>
                        {/* Fins */}
                        <path d="M62 205 Q30 245 42 288 L66 262 Z" fill="#FF2A3B" />
                        <path d="M138 205 Q170 245 158 288 L134 262 Z" fill="#FF2A3B" />
                        {/* Body */}
                        <path
                          d="M100 18 C138 58 150 118 150 188 C150 240 130 272 100 282 C70 272 50 240 50 188 C50 118 62 58 100 18 Z"
                          fill="#ffffff"
                          stroke="#e5e7eb"
                          strokeWidth="2"
                        />
                        {/* Nose cone */}
                        <path
                          d="M100 18 C128 52 142 96 146 140 L54 140 C58 96 72 52 100 18 Z"
                          fill="#FF2A3B"
                        />
                        {/* Window ring */}
                        <circle cx="100" cy="150" r="45" fill="#FF2A3B" />
                        <circle cx="100" cy="150" r="40" fill="#ffffff" />
                        {/* Company logo */}
                        <image
                          href={encodeURI(placedCurrent.logo)}
                          x="64"
                          y="114"
                          width="72"
                          height="72"
                          clipPath="url(#rp-window-clip)"
                          preserveAspectRatio="xMidYMid meet"
                        />
                        {/* Small candidate photo at the bottom */}
                        <circle cx="100" cy="216" r="26" fill="#FF2A3B" />
                        <image
                          href={placedPhoto(placedCurrent.file)}
                          x="76"
                          y="192"
                          width="48"
                          height="48"
                          clipPath="url(#rp-photo-clip)"
                          preserveAspectRatio="xMidYMin slice"
                        />
                        {/* Name on body */}
                        <text
                          x="100"
                          y="262"
                          textAnchor="middle"
                          fill="#FF2A3B"
                          fontWeight="800"
                          fontSize="16"
                        >
                          {placedCurrent.name.split(" ")[0]}
                        </text>
                      </svg>
                      {/* Flame */}
                      <div className="rp-flame" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Story rail */}
              <div className="flex items-center mt-2">
                <div
                  ref={placedRailRef}
                  className="rp-rail flex-1 flex items-center gap-2 overflow-x-auto overflow-y-hidden py-1.5"
                >
                  {PLACED_LOOP.map((p, index) => (
                    <button
                      key={`placed-thumb-${index}`}
                      type="button"
                      aria-label={`Show ${p.name}`}
                      onClick={() => setPos(index)}
                      className={`shrink-0 w-9 h-9 rounded-full overflow-hidden transition-all ${
                        index === pos
                          ? "ring-2 ring-[#FF2A3B] scale-110"
                          : "ring-1 ring-gray-300 opacity-80 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={placedPhoto(p.file)}
                        alt={p.name}
                        width={36}
                        height={36}
                        className="w-full h-full object-cover [object-position:center_30%]"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* ============ RIGHT – LEARNERS REVIEWS ============ */}
            <div className=" rounded-3xl shadow-xl p-3 md:p-4 flex flex-col">
              <div className="flex justify-center mb-3">
                <span className="rp-pill inline-flex items-center font-serif font-bold text-base md:text-lg px-6 py-1.5">
                  Learners Reviews
                </span>
              </div>

              <div className="flex-1 flex items-center justify-center gap-2 min-h-[280px]">
                {/* Reel with gradient border */}
                <div className="relative h-full max-h-[300px] aspect-[9/16] rounded-[1.5rem] p-[3px] bg-gradient-to-b from-fuchsia-400 via-purple-500 to-indigo-500 shadow-xl">
                  <div className="relative w-full h-full rounded-[1.3rem] overflow-hidden bg-black">
                    <video
                      key={activeReviewData.url}
                      ref={reviewVideoRef}
                      src={posterSrc(activeReviewData.url)}
                      playsInline
                      preload="metadata"
                      onEnded={() => setReviewPlaying(false)}
                      onClick={() => (reviewPlaying ? reviewVideoRef.current?.pause() : playReview())}
                      className="w-full h-full object-cover bg-black"
                    />

                    {/* Center play button */}
                    {!reviewPlaying && (
                      <button
                        type="button"
                        onClick={playReview}
                        aria-label="Play student review"
                        className="absolute inset-0 flex items-center justify-center bg-black/20"
                      >
                        <span className="flex items-center justify-center w-14 h-14 rounded-full bg-white/90 shadow-lg">
                          <Play className="w-6 h-6 text-red-700 ml-0.5" fill="currentColor" />
                        </span>
                      </button>
                    )}

                    {/* Right action rail */}
                    <div className="absolute right-1.5 top-4 flex flex-col items-center gap-3 text-white">
                      <div className="flex flex-col items-center pointer-events-none">
                        <Heart className="w-6 h-6 drop-shadow" fill="#ff3b5c" stroke="#ff3b5c" />
                        <span className="text-[10px] font-semibold drop-shadow">{activeReviewData.likes}</span>
                      </div>
                      <div className="flex flex-col items-center pointer-events-none">
                        <MessageCircle className="w-6 h-6 drop-shadow" />
                        <span className="text-[10px] font-semibold drop-shadow">{activeReviewData.comments}</span>
                      </div>
                      <button
                        type="button"
                        onClick={toggleReviewMute}
                        aria-label={reviewMuted ? "Unmute" : "Mute"}
                        className="mt-1"
                      >
                        {reviewMuted ? (
                          <VolumeX className="w-6 h-6 drop-shadow" />
                        ) : (
                          <Volume2 className="w-6 h-6 drop-shadow" />
                        )}
                      </button>
                    </div>

                    {/* Bottom caption */}
                    <div className="absolute bottom-3 left-3 right-3 text-white pointer-events-none">
                      <p className="font-bold text-sm drop-shadow leading-tight truncate">
                        {activeReviewData.person}
                      </p>
                      <p className="text-xs drop-shadow leading-tight truncate opacity-90">
                        {activeReviewData.role}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Vertical avatar rail */}
                <div className="flex flex-col items-center gap-3 py-1">
                  {REVIEW_VIDEOS.map((video, index) => (
                    <button
                      key={`review-thumb-${index}`}
                      type="button"
                      onClick={() => selectReview(index)}
                      aria-label={`Play review by ${video.person}`}
                      className={`shrink-0 w-11 h-11 rounded-full overflow-hidden transition-all ${
                        index === activeReview
                          ? "ring-2 ring-offset-2 ring-offset-white ring-fuchsia-500 scale-105"
                          : "ring-1 ring-gray-300 opacity-80 hover:opacity-100"
                      }`}
                    >
                      <video
                        src={posterSrc(video.url)}
                        muted
                        playsInline
                        preload="metadata"
                        tabIndex={-1}
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ================= IMAGE POPUP MODAL ================= */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative  rounded-2xl shadow-2xl max-w-[400px] w-full max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-4 right-4 z-10 text-gray-700 hover:text-gray-900 transition-colors bg-white rounded-full p-1 shadow-lg"
              onClick={() => setSelectedImage(null)}
              aria-label="Close popup"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {/* Left Arrow */}
            {hirings.length > 1 && (
              <button
                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-white hover:bg-gray-100 text-gray-700 rounded-full p-2 shadow-lg transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  const newIndex = selectedImageIndex === 0 ? hirings.length - 1 : selectedImageIndex - 1;
                  setSelectedImageIndex(newIndex);
                  setSelectedImage(hirings[newIndex]);
                }}
                aria-label="Previous image"
              >
                <ChevronLeft size={24} />
              </button>
            )}

            {/* Right Arrow */}
            {hirings.length > 1 && (
              <button
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-white hover:bg-gray-100 text-gray-700 rounded-full p-2 shadow-lg transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  const newIndex = selectedImageIndex === hirings.length - 1 ? 0 : selectedImageIndex + 1;
                  setSelectedImageIndex(newIndex);
                  setSelectedImage(hirings[newIndex]);
                }}
                aria-label="Next image"
              >
                <ChevronRight size={24} />
              </button>
            )}

            <div className="p-6 relative">
              {isNewImage(hiringDates[selectedImageIndex]?.createdAt, hiringDates[selectedImageIndex]?.updatedAt) && (
                <div className="absolute top-0 left-0 z-10">
                  <Image
                    src="/home/hero/logo/new_red.gif"
                    alt="NEW"
                    width={40}
                    height={20}
                    className="w-10 h-5  object-contain"
                    unoptimized
                  />
                </div>
              )}
              <Image
                src={selectedImage}
                alt="Hiring post"
                width={800}
                height={800}
                className="w-full h-full object-contain rounded-lg"
                sizes="(max-width: 768px) 100vw, 800px"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
