import { unstable_rethrow } from 'next/navigation'
import { isNotFoundError } from '../errors'

export const nullWhenNotFound = async <T>(request: Promise<T>): Promise<T | null> => {
  try {
    return await request
  } catch (error) {
    if (isNotFoundError(error)) {
      return null
    }
    throw error
  }
}

export const withFallback = async <T>(request: Promise<T>, fallback: T): Promise<T> => {
  try {
    return await request
  } catch (error) {
    unstable_rethrow(error)
    return fallback
  }
}
