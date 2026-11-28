import { apiGetRaw, apiSend, apiSendRaw } from './http'
import type {
  PackageReviewsResponse,
  SubmitReviewInput,
  SubmitReviewResult,
  ToggleHelpfulResult,
} from './contracts'

export type { PackageReviewsSummary, PublicReview } from './contracts'

export async function fetchPackageReviews(
  slug: string,
  params?: { page?: number; limit?: number; rating?: number },
): Promise<PackageReviewsResponse> {
  const query = new URLSearchParams()
  if (params?.page) query.set('page', String(params.page))
  if (params?.limit) query.set('limit', String(params.limit))
  if (params?.rating) query.set('rating', String(params.rating))
  const qs = query.toString()
  return apiGetRaw<PackageReviewsResponse>(`/packages/${encodeURIComponent(slug)}/reviews${qs ? `?${qs}` : ''}`, undefined, true)
}

export async function submitReview(slug: string, input: SubmitReviewInput): Promise<SubmitReviewResult> {
  return apiSendRaw<SubmitReviewResult>(`/packages/${encodeURIComponent(slug)}/reviews`, 'POST', input)
}

export async function voteReviewHelpful(reviewId: string): Promise<ToggleHelpfulResult> {
  return apiSend<ToggleHelpfulResult>(`/reviews/${encodeURIComponent(reviewId)}/helpful`, 'POST')
}
