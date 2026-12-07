"use client";

import React, { useEffect, useEffectEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useScrollLock } from "@/components/shared/useScrollLock";
import { useIsClient } from "@/lib/use-is-client";

interface PhotoLightboxProps {
  title: string;
  photos: string[];
  activeIndex: number | null;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

const wrapIndex = (index: number, length: number) => (index + length) % length;

export default function PhotoLightbox({
  title,
  photos,
  activeIndex,
  onChangeIndex,
  onClose,
}: PhotoLightboxProps) {
  const isClient = useIsClient();
  const isOpen = activeIndex !== null && photos.length > 0;

  useScrollLock(isOpen);

  const handleKey = useEffectEvent((e: KeyboardEvent) => {
    if (activeIndex === null) return;
    if (e.key === "Escape") onClose();
    if (e.key === "ArrowLeft") onChangeIndex(wrapIndex(activeIndex - 1, photos.length));
    if (e.key === "ArrowRight") onChangeIndex(wrapIndex(activeIndex + 1, photos.length));
  });

  useEffect(() => {
    if (!isOpen) return;
    const listener = (e: KeyboardEvent) => handleKey(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [isOpen]);

  if (!isClient || !isOpen || activeIndex === null) return null;

  const showPrevious = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChangeIndex(wrapIndex(activeIndex - 1, photos.length));
  };

  const showNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChangeIndex(wrapIndex(activeIndex + 1, photos.length));
  };

  const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photo gallery`}
      onClick={onClose}
      className="fixed inset-0 z-[200] w-screen h-[100dvh] bg-black/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6 select-none print:hidden overflow-hidden"
    >
      <div
        onClick={stopPropagation}
        className="flex items-center justify-between text-white/90 z-10 shrink-0"
      >
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-white/10 text-xs sm:text-sm font-medium tracking-wide">
            {activeIndex + 1} / {photos.length}
          </span>
          <span className="hidden sm:inline text-sm font-medium text-white/75 truncate max-w-md">
            {title}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close gallery"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="relative flex-1 flex items-center justify-center my-2 sm:my-3 min-h-0">
        {photos.length > 1 && (
          <button
            type="button"
            onClick={showPrevious}
            aria-label="Previous photo"
            className="absolute left-1 sm:left-4 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <div onClick={stopPropagation} className="relative w-full max-w-5xl h-[62vh] sm:h-[70vh]">
          <Image
            src={photos[activeIndex]}
            alt={`${title} - Photo ${activeIndex + 1}`}
            fill
            sizes="100vw"
            className="object-contain"
            priority
          />
        </div>

        {photos.length > 1 && (
          <button
            type="button"
            onClick={showNext}
            aria-label="Next photo"
            className="absolute right-1 sm:right-4 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {photos.length > 1 && (
        <div
          onClick={stopPropagation}
          className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-1 max-w-full shrink-0"
        >
          {photos.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => onChangeIndex(idx)}
              aria-label={`View photo ${idx + 1}`}
              className={`relative w-16 h-12 sm:w-20 sm:h-14 rounded-lg overflow-hidden shrink-0 transition-all cursor-pointer border-2 ${
                idx === activeIndex
                  ? "border-white scale-105 opacity-100"
                  : "border-transparent opacity-50 hover:opacity-85"
              }`}
            >
              <Image
                src={src}
                alt={`${title} thumbnail ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body
  );
}
