const OFFER_CLICK_KEY = 'krikotrip_offer_click'
const OFFER_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function rememberOfferClick(offerId: string): void {
  try {
    window.sessionStorage.setItem(OFFER_CLICK_KEY, offerId)
  } catch {
    return
  }
}

export function readRememberedOfferId(): string | null {
  try {
    const offerId = window.sessionStorage.getItem(OFFER_CLICK_KEY)
    return offerId && OFFER_ID_PATTERN.test(offerId) ? offerId : null
  } catch {
    return null
  }
}
