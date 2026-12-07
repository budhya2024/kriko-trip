"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Images } from "lucide-react";
import { cn } from "@/lib/utils";
import PhotoLightbox from "./PhotoLightbox";

interface PackageGallerySectionProps {
  title: string;
  images: string[];
}

interface GalleryTileProps {
  src: string;
  alt: string;
  sizes: string;
  onOpen: () => void;
  className?: string;
  children?: React.ReactNode;
}

const COLLAGE_SIZE = 4;

function GalleryTile({ src, alt, sizes, onOpen, className, children }: GalleryTileProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`View ${alt}`}
      className={cn(
        "relative w-full h-full rounded-md overflow-hidden bg-gray-100 group cursor-pointer focus:outline-none",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority
        sizes={sizes}
        className="object-cover group-hover:scale-105 transition-transform duration-500"
      />
      {children}
    </button>
  );
}

function ViewAllBadge({ totalCount, extraCount }: { totalCount: number; extraCount: number }) {
  return (
    <>
      <span className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
      <span className="print:hidden absolute bottom-2 right-2 sm:bottom-3 sm:right-3 inline-flex items-center justify-center w-8 h-8 sm:w-auto sm:h-auto sm:gap-1.5 sm:px-3 sm:py-1.5 rounded-full bg-white/95 hover:bg-white text-gray-900 text-xs font-medium shadow-md">
        <Images className="hidden sm:block w-3.5 h-3.5 text-[#1877F2] shrink-0" />
        <span className="sm:hidden font-semibold leading-none">
          {extraCount > 0 ? `+${extraCount}` : totalCount}
        </span>
        <span className="hidden sm:inline">
          View All{extraCount > 0 ? ` (+${extraCount})` : ""}
        </span>
      </span>
    </>
  );
}

export default function PackageGallerySection({ title, images }: PackageGallerySectionProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [main, second, third, fourth] = images;
  if (!main) return null;

  const visibleCount = Math.min(images.length, COLLAGE_SIZE);
  const extraCount = Math.max(0, images.length - COLLAGE_SIZE);
  const lastVisibleIndex = visibleCount - 1;

  const renderBadge = (index: number) =>
    images.length > 1 && index === lastVisibleIndex ? (
      <ViewAllBadge totalCount={images.length} extraCount={extraCount} />
    ) : null;

  return (
    <>
      <div
        className={cn(
          "grid gap-2 sm:gap-3.5 h-[220px] xs:h-[270px] sm:h-[380px] md:h-[430px]",
          second ? "grid-cols-2" : "grid-cols-1",
        )}
      >
        <GalleryTile
          src={main}
          alt={`${title} - photo 1`}
          sizes={second ? "(max-width: 1024px) 50vw, 480px" : "(max-width: 1024px) 100vw, 920px"}
          onOpen={() => setLightboxIndex(0)}
        >
          {renderBadge(0)}
        </GalleryTile>

        {second && (
          <div
            className={cn(
              "grid gap-2 sm:gap-3.5 h-full",
              third ? "grid-cols-2 grid-rows-2" : "grid-cols-1",
            )}
          >
            <GalleryTile
              src={second}
              alt={`${title} - photo 2`}
              sizes="(max-width: 1024px) 50vw, 480px"
              onOpen={() => setLightboxIndex(1)}
              className={third ? "col-span-2" : undefined}
            >
              {renderBadge(1)}
            </GalleryTile>
            {third && (
              <GalleryTile
                src={third}
                alt={`${title} - photo 3`}
                sizes="(max-width: 1024px) 25vw, 230px"
                onOpen={() => setLightboxIndex(2)}
                className={fourth ? undefined : "col-span-2"}
              >
                {renderBadge(2)}
              </GalleryTile>
            )}
            {fourth && (
              <GalleryTile
                src={fourth}
                alt={`${title} - photo 4`}
                sizes="(max-width: 1024px) 25vw, 230px"
                onOpen={() => setLightboxIndex(3)}
              >
                {renderBadge(3)}
              </GalleryTile>
            )}
          </div>
        )}
      </div>

      <PhotoLightbox
        title={title}
        photos={images}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  );
}
