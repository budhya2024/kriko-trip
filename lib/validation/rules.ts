import { z } from 'zod'

const INDIA_COUNTRY_CODE = '+91'
const INDIAN_MOBILE_PATTERN = /^[6-9]\d{9}$/
const INTERNATIONAL_PHONE_PATTERN = /^\d{6,15}$/
const PERSON_NAME_PATTERN = /^[\p{L}\p{M}' .-]+$/u

export const normalizePhoneDigits = (value: string): string => value.replace(/[\s()-]/g, '')

export const personNameRule = z
  .string()
  .trim()
  .min(2, 'Enter your full name (at least 2 characters).')
  .max(100, 'Name must be 100 characters or fewer.')
  .regex(PERSON_NAME_PATTERN, 'Name can contain only letters, spaces, apostrophes, dots and hyphens.')

export const requiredEmailRule = z
  .string()
  .trim()
  .min(1, 'Enter your email address.')
  .max(255, 'Email must be 255 characters or fewer.')
  .pipe(z.email('Enter a valid email address, for example name@example.com.'))

export const optionalEmailRule = z
  .string()
  .trim()
  .max(255, 'Email must be 255 characters or fewer.')
  .refine((value) => value === '' || z.email().safeParse(value).success, {
    message: 'Enter a valid email address, for example name@example.com.',
  })

export const countryCodeRule = z.string().trim().regex(/^\+\d{1,4}$/, 'Choose a valid country code.')

export const phoneRule = z
  .string()
  .transform(normalizePhoneDigits)
  .pipe(
    z
      .string()
      .min(1, 'Enter your phone number.')
      .regex(INTERNATIONAL_PHONE_PATTERN, 'Enter a valid phone number (6 to 15 digits, numbers only).'),
  )

export const isValidPhoneForCountry = (countryCode: string, phone: string): boolean => {
  const digits = normalizePhoneDigits(phone)
  if (countryCode === INDIA_COUNTRY_CODE) {
    return INDIAN_MOBILE_PATTERN.test(digits)
  }
  return INTERNATIONAL_PHONE_PATTERN.test(digits)
}

export const INDIAN_PHONE_MESSAGE = 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9.'

export const phoneForCountryIssue = (countryCode: string): string =>
  countryCode === INDIA_COUNTRY_CODE ? INDIAN_PHONE_MESSAGE : 'Enter a valid phone number (6 to 15 digits).'
