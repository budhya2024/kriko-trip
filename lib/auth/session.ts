import { buildApiUrl } from '@/lib/api/http'

type SessionExpiredListener = () => void

const listeners = new Set<SessionExpiredListener>()
let refreshInFlight: Promise<boolean> | null = null

export const onSessionExpired = (listener: SessionExpiredListener): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const notifySessionExpired = (): void => {
  for (const listener of listeners) {
    listener()
  }
}

export const refreshCustomerSession = (): Promise<boolean> => {
  refreshInFlight ??= fetch(buildApiUrl('/auth/customer/refresh'), {
    method: 'POST',
    credentials: 'include',
  })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null
    })
  return refreshInFlight
}
