"use client"

import React, { useState, useEffect, useCallback, useRef } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import { Maximize2, X, ChevronLeft, ChevronRight } from "lucide-react"
import type { GalleryItem } from "@/lib/api/contracts"

interface GalleryClientProps {
  photos: GalleryItem[]
}

const INITIAL_BATCH_SIZE = 8
const BATCH_STEP = 4

const photoAlt = (photo: GalleryItem): string =>
  photo.title ?? photo.location ?? "KrikoTrip travel photo"

export default function GalleryClient({ photos }: GalleryClientProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null)
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH_SIZE)
  const loadMoreRef = useRef<HTMLDivElement>(null)
  const visiblePhotos = photos.slice(0, visibleCount)
  const hasMore = visibleCount < photos.length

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
    const sentinel = loadMoreRef.current
    if (!sentinel || !hasMore) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((count) => Math.min(count + BATCH_STEP, photos.length))
        }
      },
      { rootMargin: "200px" },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, visibleCount, photos.length])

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
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {visiblePhotos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActivePhotoIndex(index)}
              aria-label={`Open ${photoAlt(photo)}`}
              className="group relative block w-full bg-white overflow-hidden border border-gray-200/90 shadow-2xs hover:border-gray-300 transition-all duration-300 cursor-pointer"
            >
              <span className="relative block w-full aspect-[4/3] overflow-hidden bg-gray-100 image-shine">
                <Image
                  src={photo.imageUrl}
                  alt={photoAlt(photo)}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                />
                <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-10 pointer-events-none">
                  <span className="w-11 h-11 rounded-full bg-white/90 text-gray-900 flex items-center justify-center shadow-md transform scale-90 group-hover:scale-100 transition-transform duration-300">
                    <Maximize2 className="w-5 h-5 text-gray-800" />
                  </span>
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      {hasMore && <div ref={loadMoreRef} className="w-full py-8" aria-hidden="true" />}

      {activePhoto && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[200] w-screen h-[100dvh] bg-black/95 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 select-none print:hidden overflow-hidden"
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
            className="relative max-w-4xl w-full max-h-[90vh] flex flex-col bg-black rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full h-[65vh] sm:h-[75vh] bg-black">
              <Image
                src={activePhoto.imageUrl}
                alt={photoAlt(activePhoto)}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 900px"
                className="object-contain"
              />
            </div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  )
}
