"use client";

import Image from 'next/image';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';

// Images for the scrollable right-bottom panel
const CAROUSEL_IMAGES = [
  '/corporate/11_1_11zon.webp',
  '/corporate/12_2_11zon.webp',
  '/corporate/13_3_11zon.webp',
  '/corporate/14_4_11zon.webp',
];

const TrainingHeader = () => {
  return (
    <div className="relative w-full overflow-hidden h-auto lg:h-[80vh]">
      {/* 3-part collage.
          Mobile + tablet (< lg): stacks vertically so every image shows at a usable size.
          lg+: 2-column collage (large left + two stacked right). */}
      <div className="flex flex-col lg:grid lg:grid-cols-2 gap-1 h-full w-full">
        {/* LEFT – fixed background image (previous image) */}
        <div className="relative w-full h-64 sm:h-80 md:h-96 lg:h-full overflow-hidden">
          <Image
            src="/home/hero/carporaten.jpeg"
            alt="Corporate technology training with TechPratham"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
            priority
          />
        </div>

        {/* RIGHT – two stacked panels */}
        <div className="flex flex-col gap-1 lg:grid lg:grid-rows-2 h-full w-full">
          {/* RIGHT TOP – static image (hidden on phones, shown from md up) */}
          <div className="hidden md:block relative w-full h-96 lg:h-full overflow-hidden">
            <Image
              src="/corporate/meeting_portrait.jpeg"
              alt="TechPratham corporate training session"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          {/* RIGHT BOTTOM – scrollable carousel */}
          <div className="relative w-full h-64 sm:h-80 md:h-96 lg:h-full overflow-hidden">
            <Swiper
              modules={[Autoplay]}
              autoplay={{ delay: 2500, disableOnInteraction: false }}
              loop
              speed={900}
              className="h-full w-full"
            >
              {CAROUSEL_IMAGES.map((src, index) => (
                <SwiperSlide key={src}>
                  <div className="relative w-full h-full">
                    <Image
                      src={src}
                      alt={`TechPratham corporate training ${index + 1}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-contain lg:object-fill"
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </div>

      {/* Subtle overlay for consistent contrast */}
      <div className="absolute inset-0 bg-black/10 pointer-events-none" />
    </div>
  );
};

export default TrainingHeader;
