import { z } from 'zod'
import {
  countryCodeRule,
  isValidPhoneForCountry,
  personNameRule,
  phoneForCountryIssue,
  phoneRule,
  requiredEmailRule,
} from './rules'

const startOfToday = (): Date => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

const isTodayOrLater = (isoDate: string): boolean => {
  const date = new Date(`${isoDate}T00:00:00`)
  return !Number.isNaN(date.getTime()) && date >= startOfToday()
}

interface PhoneFields {
  countryCode: string
  phone: string
}

const refinePhoneForCountry = (values: PhoneFields, context: z.RefinementCtx) => {
  if (!isValidPhoneForCountry(values.countryCode, values.phone)) {
    context.addIssue({
      code: 'custom',
      path: ['phone'],
      message: phoneForCountryIssue(values.countryCode),
    })
  }
}

export const contactFormSchema = z
  .object({
    name: personNameRule,
    email: requiredEmailRule,
    countryCode: countryCodeRule,
    phone: phoneRule,
    subject: z
      .string()
      .trim()
      .min(2, 'Enter a subject (at least 2 characters).')
      .max(200, 'Subject must be 200 characters or fewer.'),
    message: z
      .string()
      .trim()
      .min(10, 'Tell us a little more (at least 10 characters).')
      .max(5000, 'Message must be 5,000 characters or fewer.'),
    consent: z.literal(true, 'Please accept the terms and privacy policy to continue.'),
  })
  .superRefine(refinePhoneForCountry)

export type ContactFormValues = z.input<typeof contactFormSchema>
export type ContactFormField = keyof ContactFormValues

export const newsletterFormSchema = z.object({
  email: requiredEmailRule,
})

export type NewsletterFormField = keyof z.input<typeof newsletterFormSchema>

export const callbackFormSchema = z
  .object({
    name: personNameRule,
    countryCode: countryCodeRule,
    phone: phoneRule,
    email: requiredEmailRule,
    destination: z.string().trim().max(300, 'Keep this under 300 characters.'),
  })
  .superRefine(refinePhoneForCountry)

export type CallbackFormField = keyof z.input<typeof callbackFormSchema>

export const enquiryFormSchema = z
  .object({
    name: personNameRule,
    countryCode: countryCodeRule,
    phone: phoneRule,
    email: requiredEmailRule,
    travelDate: z
      .string()
      .trim()
      .min(1, 'Please select travel date.')
      .refine(isTodayOrLater, 'Choose a travel date from today onwards.'),
    travellers: z.coerce
      .number('Enter the number of travellers.')
      .int('Travellers must be a whole number.')
      .min(1, 'At least 1 traveller is required.')
      .max(50, 'For groups larger than 50, please contact us directly.'),
    message: z.string().trim().max(2000, 'Message must be 2,000 characters or fewer.'),
  })
  .superRefine(refinePhoneForCountry)

export type EnquiryFormField = keyof z.input<typeof enquiryFormSchema>

export type EnquiryFormData = z.output<typeof enquiryFormSchema>

export const profileFormSchema = z
  .object({
    name: personNameRule,
    countryCode: countryCodeRule,
    phone: phoneRule,
    location: z.string().trim().max(100, 'Location must be 100 characters or fewer.'),
    bio: z.string().trim().max(500, 'Bio must be 500 characters or fewer.'),
  })
  .superRefine(refinePhoneForCountry)

export type ProfileFormField = keyof z.input<typeof profileFormSchema>
