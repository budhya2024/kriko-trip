export interface LoyaltyEstimateInput {
  availablePoints: number
  estimatePaise: number
  couponDiscountPaise: number
  pointValuePaise: number
  redeemMaxPercentOfOrder: number
}

export interface LoyaltyEstimate {
  pointsUsed: number
  discountPaise: number
}

export function estimateLoyaltyRedemption(input: LoyaltyEstimateInput): LoyaltyEstimate {
  const pointValue = Math.max(1, input.pointValuePaise)
  const remainingAfterCoupon = Math.max(0, input.estimatePaise - input.couponDiscountPaise)
  const maxPercent = Math.min(100, Math.max(1, input.redeemMaxPercentOfOrder))
  const maxDiscountPaise = Math.round((remainingAfterCoupon * maxPercent) / 100)
  const cappedDiscount = Math.min(Math.max(0, input.availablePoints) * pointValue, maxDiscountPaise)
  const pointsUsed = Math.floor(cappedDiscount / pointValue)
  return { pointsUsed, discountPaise: pointsUsed * pointValue }
}
