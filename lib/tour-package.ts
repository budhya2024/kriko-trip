import type { PackageListItem, PackageTravelType } from './api/contracts'
import type { ItineraryDay, TourPackage } from '@/components/tour-packages/types'
import { formatDuration, fromPaise } from './format'

const FALLBACK_PACKAGE_IMAGE =
  'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80'

const TRAVEL_TYPE_VALUES = [
  'couple',
  'family',
  'honeymoon',
  'leisure',
  'adventure',
  'group',
] as const satisfies readonly PackageTravelType[]

export const toPackageTravelType = (value: string | undefined): PackageTravelType | undefined => {
  const normalized = value?.trim().toLowerCase()
  return TRAVEL_TYPE_VALUES.find((type) => type === normalized)
}

const MEAL_NAMES = ['Breakfast', 'Lunch', 'Dinner'] as const
const DAY_PHOTO_LIMIT = 5

const joinWithAnd = (items: readonly string[]): string =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} & ${items[items.length - 1]}` : items.join('')

export const summarizeItineraryMeals = (itinerary: readonly ItineraryDay[]): string | undefined => {
  const mealText = itinerary.map((day) => day.meals ?? '').join(' ').toLowerCase()
  const served = MEAL_NAMES.filter((meal) => mealText.includes(meal.toLowerCase()))
  return served.length > 0 ? joinWithAnd(served) : undefined
}

export const rotateDayPhotos = (photos: readonly string[], dayNumber: number): string[] => {
  if (photos.length === 0) return []
  const start = (dayNumber * 2) % photos.length
  return [...photos.slice(start), ...photos.slice(0, start)].slice(0, DAY_PHOTO_LIMIT)
}

export const packageHref = (slug: string): string => `/tour-packages/${encodeURIComponent(slug)}`

export const toTourPackage = (item: PackageListItem): TourPackage => {
  const cover = item.coverImageUrl || FALLBACK_PACKAGE_IMAGE

  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    subtitle: item.subtitle,
    location: item.locationLabel || `${item.destination.name}, ${item.country}`,
    destination: item.destination.name,
    duration: formatDuration(item.days, item.nights),
    days: item.days,
    nights: item.nights,
    travelType: item.travelType,
    category: item.category,
    price: fromPaise(item.pricePaise),
    pricePaise: item.pricePaise,
    originalPrice: item.originalPricePaise ? fromPaise(item.originalPricePaise) : undefined,
    originalPricePaise: item.originalPricePaise,
    rating: item.ratingAvg,
    reviewsCount: item.reviewsCount,
    description: item.shortDescription || item.subtitle || '',
    image: cover,
    images: item.photoUrls.length > 0 ? item.photoUrls : [cover],
    featured: item.isFeatured,
    badgeLabel: item.badgeLabel,
  }
}
