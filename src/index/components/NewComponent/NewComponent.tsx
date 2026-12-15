"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { ChevronLeft, ChevronRight, Play, Heart, MessageCircle, Share2, Volume2, VolumeX } from "lucide-react";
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
  const iframeRefs = useRef<HTMLIFrameElement[]>([]);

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

  /* ================= MEMOIZED VALUES ================= */
  const hasPlacements = useMemo(() => placements.length > 0, [placements]);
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
      <div className="border  py-5 m-2 p-2">
        <div className="max-w-6xl  mx-auto  px-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-start">

            {/* ================= LEFT – VIDEO CONTENT ================= */}
            {/* ================= LEFT – HIRING ================= */}
            <div className="md:col-span-1">
              <h2 className="text-red-900 bg-white rounded-xl border px-4 py-2 mb-4 font-semibold text-center flex items-center justify-center gap-2">
                Latest Hiring
                <Image
                  src="/home/hero/logo/new_red.gif"
                  alt="NEW"
                  width={40}
                  height={20}
                  className="w-10 h-5 bg-white object-contain"
                  unoptimized
                />
              </h2>

              <div className="h-[460px] md:h-[290px] bg-[#b30000] rounded-xl">
                {!loading && hasHirings && (
                  <Swiper
                    autoplay={{ delay: 2500 }}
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

                          <div className="w-full h-full">
                            <Image
                              src={img}
                              alt={`Hiring ${index + 1}`}
                              width={300}
                              height={400}
                              sizes="(max-width: 768px) 50vw, 300px"
                              className="w-full h-full md:object-fill object-contain"
                            />
                          </div>
                        </div>
                      </SwiperSlide>
                    ))}
                  </Swiper>
                )}

                {loading && (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-white text-sm">Loading...</div>
                  </div>
                )}

                {!loading && !hasHirings && (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-white text-sm">No hiring posts</div>
                  </div>
                )}
              </div>
            </div>

            {/* ================= MIDDLE – PLACEMENTS ================= */}
            <div className="md:col-span-3">
              <div className="flex justify-center mb-4">
                <h2 className="inline-block text-red-900 bg-white rounded-xl border px-6 py-2 font-semibold">
                  Recently Placed Candidates
                </h2>
              </div>

              <div className="relative h-[180px] md:h-[300px] bg-red-600 rounded-2xl overflow-hidden">
                {!loading && hasPlacements && (
                  <Swiper
                    direction="vertical"
                    loop={placements.length > 1}
                    autoplay={{ delay: 1500 }}
                    speed={900}
                    modules={[Autoplay]}
                    className="h-full"
                  >
                    {placements.map((img, index) => (
                      <SwiperSlide key={`placement-${index}`}>
                        <Image
                          src={img}
                          alt={`Placement ${index + 1}`}
                          fill
                          className="object-contain md:object-cover"
                          sizes="(max-width: 768px) 100vw, 60vw"
                          priority={index === 0}
                        />
                      </SwiperSlide>
                    ))}
                  </Swiper>

                )}

                {loading && (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-white text-sm">Loading placements...</div>
                  </div>
                )}

                {!loading && !hasPlacements && (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-white text-sm">No placements available</div>
                  </div>
                )}

                <div className="absolute top-0 left-0 w-full h-12 bg-gradient-to-b from-[#b30000] to-transparent z-20 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-[#b30000] to-transparent z-20 pointer-events-none" />
              </div>
            </div>

            {/* ================= RIGHT – STUDENT REVIEWS (REEL) ================= */}
            <div className="md:col-span-1">
              <h2 className="text-red-900 bg-white rounded-xl border px-4 py-2 mb-4 font-semibold text-center flex items-center justify-center gap-2">
                Student Reviews
                <Image
                  src="/home/hero/logo/new_red.gif"
                  alt="NEW"
                  width={40}
                  height={20}
                  className="w-10 h-5 bg-white object-contain"
                  unoptimized
                />
              </h2>

              <div className="h-[460px] md:h-[290px] flex gap-2 justify-center">
                {/* ---- Phone-framed main video ---- */}
                <div className="relative h-full aspect-[9/16] rounded-[1.75rem] border-[5px] border-[#1b1b3a] bg-black overflow-hidden shadow-xl">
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

                  {/* Center play button (shown until the video is playing) */}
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

                  {/* Right-side action rail */}
                  <div className="absolute right-1.5 bottom-16 flex flex-col items-center gap-3 text-white pointer-events-none">
                    <div className="flex flex-col items-center">
                      <Heart className="w-6 h-6 drop-shadow" fill="#ff3b5c" stroke="#ff3b5c" />
                      <span className="text-[10px] font-semibold drop-shadow">{activeReviewData.likes}</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <MessageCircle className="w-6 h-6 drop-shadow" />
                      <span className="text-[10px] font-semibold drop-shadow">{activeReviewData.comments}</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <Share2 className="w-6 h-6 drop-shadow" />
                      <span className="text-[10px] font-semibold drop-shadow">Share</span>
                    </div>
                    <button
                      type="button"
                      onClick={toggleReviewMute}
                      aria-label={reviewMuted ? "Unmute" : "Mute"}
                      className="pointer-events-auto"
                    >
                      {reviewMuted ? (
                        <VolumeX className="w-6 h-6 drop-shadow" />
                      ) : (
                        <Volume2 className="w-6 h-6 drop-shadow" />
                      )}
                    </button>
                  </div>

                  {/* Bottom caption */}
                  
                </div>

                {/* ---- Avatar thumbnail rail ---- */}
                <div className="h-full w-14 shrink-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex flex-col items-center gap-2 py-1">
                  {REVIEW_VIDEOS.map((video, index) => (
                    <button
                      key={`review-thumb-${index}`}
                      type="button"
                      onClick={() => selectReview(index)}
                      aria-label={`Play review by ${video.person}`}
                      className={`shrink-0 w-11 h-11 rounded-full overflow-hidden transition-all ${
                        index === activeReview
                          ? "ring-2 ring-offset-2 ring-offset-[#fdfbfb] ring-fuchsia-500 scale-105"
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
            className="relative bg-white rounded-2xl shadow-2xl max-w-[400px] w-full max-h-[90vh]"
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
                    className="w-10 h-5 bg-white object-contain"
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
