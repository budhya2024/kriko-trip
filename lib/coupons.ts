import type { SiteSettings } from './api/contracts'

export type PublicCoupon = SiteSettings['publicCoupons'][number]

export const couponOfferLabel = (coupon: PublicCoupon): string =>
  coupon.discountType === 'percent'
    ? `${coupon.discountValue}% OFF`
    : `₹${coupon.discountValue.toLocaleString('en-IN')} OFF`
