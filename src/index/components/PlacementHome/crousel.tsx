'use client';

import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Autoplay } from 'swiper/modules';
import Image from 'next/image';
import { useRef, useEffect, useState } from 'react';

import 'swiper/css';
import 'swiper/css/effect-coverflow';



interface ReviewImage {
  _id: string;
  imageUrl: string;
  altText: string;
  displayOrder: number;
  fileKey: string;
}

export default function ThreeDCarousel() {
  const swiperRef = useRef<any>(null);
  const [reviewImages, setReviewImages] = useState<ReviewImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Start autoplay immediately when swiper is ready
  useEffect(() => {
    if (swiperRef.current?.autoplay) {
      swiperRef.current.autoplay.start();
    }
  }, []);

  // Fetch review images from backend
  useEffect(() => {
    const fetchReviewImages = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/review-images');
        
        if (!response.ok) {
          throw new Error('Failed to fetch review images');
        }

        const data = await response.json();
        
        if (data && Array.isArray(data) && data.length > 0) {
          setReviewImages(data);
          setError(false);
        } else {
          // No images in backend, use fallback
          setError(true);
        }
      } catch (err) {
        console.error('Error fetching review images:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchReviewImages();
  }, []);

  // Determine which images to display
  const baseImages = !error && reviewImages.length > 0
    ? reviewImages.map(img => ({
        src: img.imageUrl,
        alt: img.altText
      }))
    : [];

  // Coverflow loop with slidesPerView="auto" needs enough slides (~2x the number
  // visible) or Swiper logs "not enough slides for loop mode" and disables it.
  // When the backend returns only a few reviews, repeat the set so the loop
  // always works smoothly. Keys stay unique because they include the index.
  const MIN_SLIDES_FOR_LOOP = 8;
  const imagesToDisplay =
    baseImages.length > 0 && baseImages.length < MIN_SLIDES_FOR_LOOP
      ? Array.from(
          { length: Math.ceil(MIN_SLIDES_FOR_LOOP / baseImages.length) },
          () => baseImages
        ).flat()
      : baseImages;

  // Handle image click to open in full screen
 
const middleIndex = Math.floor(imagesToDisplay.length / 2);
  // Handle modal close
  

  // Lock body scroll when modal is open
 

  return (
    <div
      className="w-full flex flex-col items-center py-2"
      onMouseEnter={() => swiperRef.current?.autoplay?.stop()}
      onMouseLeave={() => swiperRef.current?.autoplay?.start()}
    >
      <div className="text-center flex flex-col items-center w-full">
        <h2 className="text-[20px] my-2 text-white font-semibold">
          Our Learner Voice
        </h2>
        {loading && (
          <p className="text-gray-400 text-sm">Loading reviews...</p>
        )}
      </div>
        
     <Swiper
  onSwiper={(swiper) => {
    swiperRef.current = swiper;
    // Start autoplay immediately on load
    swiper.autoplay.start();
  }}
  effect="coverflow"
  grabCursor={true}
  centeredSlides={true}
  slidesPerView="auto"
  initialSlide={middleIndex}
  loop={imagesToDisplay.length > 3}
  autoplay={{
    delay: 1500,
    disableOnInteraction: false,
    stopOnLastSlide: false,
    waitForTransition: false,
    reverseDirection: true,
  }}
  coverflowEffect={{
    rotate: 0,
    stretch: 0,
    depth: 200,
    modifier: 3,
    slideShadows: false,
  }}
  modules={[EffectCoverflow, Autoplay]}
  className="w-full max-w-2xl"
>
        {imagesToDisplay.map((img, idx) => (
          <SwiperSlide
            key={`${img.src}-${idx}`}
            style={{ width: '190px', height: '400px' }}
          >
            <div
              className="relative w-full h-full rounded-xl overflow-hidden shadow-xl cursor-pointer hover:scale-105 transition-transform duration-200"
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="190px"
                loading="lazy"
                className="object-cover"
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

    </div>
  );
}
