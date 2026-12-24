import type { PackageListItem } from './api/contracts'
import type { TourPackage } from '@/components/tour-packages/types'
import { formatDuration, fromPaise } from './format'

const FALLBACK_PACKAGE_IMAGE =
  'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80'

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
