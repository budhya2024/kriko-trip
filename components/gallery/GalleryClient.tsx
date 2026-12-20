"use client"

import React, { useState, useEffect, useCallback } from "react"
import Image from "next/image"
import {
  MapPin,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import type { GalleryItem } from "@/lib/api/contracts"

interface GalleryClientProps {
  photos: GalleryItem[]
}

const photoAlt = (photo: GalleryItem): string =>
  photo.title ?? photo.location ?? "KrikoTrip travel photo"

export default function GalleryClient({ photos }: GalleryClientProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null)

  const activePhoto =
    activePhotoIndex !== null && activePhotoIndex < photos.length
      ? photos[activePhotoIndex]
      : null

  const handlePrevPhoto = useCallback(() => {
    if (activePhotoIndex === null) return
    setActivePhotoIndex((prev) =>
      prev !== null && prev > 0 ? prev - 1 : photos.length - 1
    )
  }, [activePhotoIndex, photos.length])

  const handleNextPhoto = useCallback(() => {
    if (activePhotoIndex === null) return
    setActivePhotoIndex((prev) =>
      prev !== null && prev < photos.length - 1 ? prev + 1 : 0
    )
  }, [activePhotoIndex, photos.length])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activePhotoIndex === null) return
      if (e.key === "Escape") setActivePhotoIndex(null)
      if (e.key === "ArrowLeft") handlePrevPhoto()
      if (e.key === "ArrowRight") handleNextPhoto()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [activePhotoIndex, handlePrevPhoto, handleNextPhoto])

  useEffect(() => {
    if (activePhotoIndex !== null) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }
    return () => {
      document.body.style.overflow = "unset"
    }
  }, [activePhotoIndex])

  return (
    <section className="container py-10 sm:py-14 lg:py-16">
      {photos.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <p className="text-gray-500 text-sm">No photos have been added to the gallery yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActivePhotoIndex(index)}
              aria-label={`Open ${photoAlt(photo)}`}
              className="group relative w-full aspect-[4/3] overflow-hidden bg-gray-100 cursor-pointer image-shine"
            >
              <Image
                src={photo.imageUrl}
                alt={photoAlt(photo)}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />
              <span className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="w-11 h-11 rounded-full bg-white/90 flex items-center justify-center shadow-md">
                  <Maximize2 className="w-5 h-5 text-gray-800" />
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setActivePhotoIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActivePhotoIndex(null)}
            aria-label="Close Lightbox"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              handlePrevPhoto()
            }}
            aria-label="Previous Photo"
            className="absolute left-2 sm:left-6 z-50 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              handleNextPhoto()
            }}
            aria-label="Next Photo"
            className="absolute right-2 sm:right-6 z-50 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div
            className="relative max-w-4xl w-full max-h-[90vh] flex flex-col bg-[#0B132A] rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full h-[55vh] sm:h-[65vh] bg-black">
              <Image
                src={activePhoto.imageUrl}
                alt={photoAlt(activePhoto)}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 900px"
                className="object-contain"
              />
            </div>

            <div className="p-4 sm:p-6 bg-[#08182B] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white">
              <div className="min-w-0">
                {activePhoto.title && (
                  <h3 className="text-base sm:text-lg font-medium text-white line-clamp-1">
                    {activePhoto.title}
                  </h3>
                )}
                {activePhoto.location && (
                  <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#03ADFF] shrink-0" />
                    <span>{activePhoto.location}</span>
                  </p>
                )}
              </div>

              <div className="text-xs text-gray-400 font-medium shrink-0">
                Photo{" "}
                <span className="text-white font-semibold">
                  {(activePhotoIndex ?? 0) + 1}
                </span>{" "}
                of <span className="text-white font-semibold">{photos.length}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
