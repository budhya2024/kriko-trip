import { cacheLife, cacheTag } from 'next/cache'
import { apiGet } from '../http'
import type { Testimonial } from '../contracts'

const TESTIMONIAL_LIMIT = 20

export async function getTestimonials(): Promise<Testimonial[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('testimonials')

  try {
    const data = await apiGet<Testimonial[]>(`/testimonials?limit=${TESTIMONIAL_LIMIT}`)
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}
