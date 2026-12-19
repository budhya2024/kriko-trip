import type { paths } from './types.gen'

export type { paths }

export type SessionPrincipal =
  paths['/session']['get']['responses'][200]['content']['application/json']['data']

export type SessionResponse =
  paths['/session']['get']['responses'][200]['content']['application/json']

export type ApiErrorResponse =
  paths['/session']['get']['responses'][401]['content']['application/json']['error']

export type Destination =
  paths['/destinations']['get']['responses'][200]['content']['application/json']['data'][number]

export type TravelTheme =
  paths['/themes']['get']['responses'][200]['content']['application/json']['data'][number]

export type PackageListItem =
  paths['/packages']['get']['responses'][200]['content']['application/json']['data'][number]

export type PackageListResponse =
  paths['/packages']['get']['responses'][200]['content']['application/json']

export type PackageDetail =
  paths['/packages/{slug}']['get']['responses'][200]['content']['application/json']['data']

export type RelatedPackagesResponse =
  paths['/packages/{slug}/related']['get']['responses'][200]['content']['application/json']['data']

export type PackageSlugsResponse =
  paths['/packages/slugs']['get']['responses'][200]['content']['application/json']['data']

export type SiteSettings =
  paths['/site/settings']['get']['responses'][200]['content']['application/json']['data']

export type OfferItem =
  paths['/offers']['get']['responses'][200]['content']['application/json']['data'][number]

export type FaqItem =
  paths['/faqs']['get']['responses'][200]['content']['application/json']['data'][number]

export type FaqScope = 'general' | 'contact'

export type GalleryItem =
  paths['/gallery']['get']['responses'][200]['content']['application/json']['data'][number]

export type GalleryCategory =
  paths['/gallery/categories']['get']['responses'][200]['content']['application/json']['data'][number]

export type BlogListItem =
  paths['/blogs']['get']['responses'][200]['content']['application/json']['data'][number]

export type BlogListResponse =
  paths['/blogs']['get']['responses'][200]['content']['application/json']

export type BlogDetail =
  paths['/blogs/{slug}']['get']['responses'][200]['content']['application/json']['data']

export type BlogDetailResponse =
  paths['/blogs/{slug}']['get']['responses'][200]['content']['application/json']

export type BlogCategory =
  paths['/blogs/categories']['get']['responses'][200]['content']['application/json']['data'][number]

export type BlogViewPingResponse =
  paths['/blogs/{slug}/views']['post']['responses'][200]['content']['application/json']['data']

export type SubmitEnquiryInput =
  paths['/enquiries']['post']['requestBody']['content']['application/json']

export type SubmitEnquiryResult =
  paths['/enquiries']['post']['responses'][201]['content']['application/json']['data']

export type SubmitCallbackInput =
  paths['/callback-requests']['post']['requestBody']['content']['application/json']

export type SubmitCallbackResult =
  paths['/callback-requests']['post']['responses'][201]['content']['application/json']['data']

export type ValidateCouponInput =
  paths['/coupons/validate']['post']['requestBody']['content']['application/json']

export type ValidateCouponResult =
  paths['/coupons/validate']['post']['responses'][200]['content']['application/json']['data']

export type CustomerBooking =
  paths['/me/bookings']['get']['responses'][200]['content']['application/json']['data'][number]

export type CustomerBookingDetail =
  paths['/me/bookings/{reference}']['get']['responses'][200]['content']['application/json']['data']

export type CustomerBookingPayments = CustomerBookingDetail['payments']

export type CustomerPaymentPlanItem = CustomerBookingPayments['plan'][number]

export type CustomerPaymentReceipt = CustomerBookingPayments['receipts'][number]

export type CustomerProfileData =
  paths['/me']['get']['responses'][200]['content']['application/json']['data']

export type UpdateCustomerProfilePayload =
  paths['/me']['patch']['requestBody']['content']['application/json']

export type LoyaltyTransactionItem =
  paths['/me/loyalty/transactions']['get']['responses'][200]['content']['application/json']['data'][number]

export type Testimonial =
  paths['/testimonials']['get']['responses'][200]['content']['application/json']['data'][number]

type PackageReviewsEndpoint = paths['/packages/{slug}/reviews']

export type PackageReviewsResponse =
  PackageReviewsEndpoint['get']['responses'][200]['content']['application/json']

export type PublicReview = PackageReviewsResponse['data'][number]

export type PackageReviewsSummary = PackageReviewsResponse['summary']

export type SubmitReviewInput = PackageReviewsEndpoint['post']['requestBody']['content']['application/json']

export type SubmitReviewResult = PackageReviewsEndpoint['post']['responses'][201]['content']['application/json']

export type ToggleHelpfulResult =
  paths['/reviews/{id}/helpful']['post']['responses'][200]['content']['application/json']['data']

export type AuthConfig =
  paths['/auth/config']['get']['responses'][200]['content']['application/json']['data']

export type AuthUser =
  paths['/auth/customer/sign-up']['post']['responses'][201]['content']['application/json']['data']['user']
