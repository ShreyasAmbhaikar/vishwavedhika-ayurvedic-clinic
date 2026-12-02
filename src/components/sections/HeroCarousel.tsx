"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";

export interface HeroSlideItem {
  src: string;
  alt: string;
}

interface HeroCarouselProps {
  slides: HeroSlideItem[];
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({ slides }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [hasInteractedOrMounted, setHasInteractedOrMounted] = useState(false);

  useEffect(() => {
    // Defer mounting offscreen slides until after initial paint/hydration
    const mountTimer = setTimeout(() => {
      setHasInteractedOrMounted(true);
    }, 1500);

    const timer = setInterval(() => {
      setHasInteractedOrMounted(true);
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);

    return () => {
      clearTimeout(mountTimer);
      clearInterval(timer);
    };
  }, [slides.length]);

  const firstSlide = slides[0];

  return (
    <div className="relative w-full max-w-[480px] h-[260px] sm:h-[450px] lg:h-[490px] xl:h-[530px] rounded-[12px] rounded-tr-[64px] sm:rounded-[20px] sm:rounded-tr-[100px] overflow-hidden shadow-2xl bg-black/20">
      {/* Slide 0: Immediate SSR LCP image with synchronous decode */}
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
          currentSlide === 0 ? "opacity-100 z-10" : "opacity-0 z-0"
        }`}
      >
        <Image
          src={firstSlide.src}
          alt={firstSlide.alt}
          fill
          priority
          fetchPriority="high"
          decoding="sync"
          sizes="(max-width: 640px) 100vw, 480px"
          className="object-cover rounded-[12px] rounded-tr-[64px] sm:rounded-[20px] sm:rounded-tr-[100px]"
        />
      </div>

      {/* Slides 1..N: Mounted after initial paint to keep mobile LCP fast */}
      {hasInteractedOrMounted &&
        slides.slice(1).map((slide, idx) => {
          const slideIndex = idx + 1;
          return (
            <div
              key={slide.src}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                currentSlide === slideIndex ? "opacity-100 z-10" : "opacity-0 z-0"
              }`}
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                loading="lazy"
                sizes="(max-width: 640px) 100vw, 480px"
                className="object-cover rounded-[12px] rounded-tr-[64px] sm:rounded-[20px] sm:rounded-tr-[100px]"
              />
            </div>
          );
        })}

      {/* Subtle Accessible Slide Indicators (40x40 touch target with 8px gap) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              setHasInteractedOrMounted(true);
              setCurrentSlide(idx);
            }}
            className="w-10 h-10 p-2 cursor-pointer flex items-center justify-center rounded-full touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label={`Go to slide ${idx + 1}`}
          >
            <span
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentSlide
                  ? "w-6 bg-[#48A547]"
                  : "w-2 bg-white/60 hover:bg-white"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
};
