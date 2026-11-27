import type { z } from 'zod'
import { ApiError } from '@/lib/api/errors'

export type FieldErrors<Field extends string> = Partial<Record<Field, string>>

type ValidationResult<Output, Field extends string> =
  | { success: true; data: Output }
  | { success: false; errors: FieldErrors<Field> }

const isFieldOf = <Field extends string>(
  values: Record<Field, unknown>,
  key: PropertyKey,
): key is Field => typeof key === 'string' && Object.prototype.hasOwnProperty.call(values, key)

export const validateForm = <Schema extends z.ZodType, Field extends string>(
  schema: Schema,
  values: Record<Field, unknown>,
): ValidationResult<z.output<Schema>, Field> => {
  const result = schema.safeParse(values)
  if (result.success) {
    return { success: true, data: result.data }
  }
  const errors: FieldErrors<Field> = {}
  for (const issue of result.error.issues) {
    const field = issue.path[0]
    if (field !== undefined && isFieldOf(values, field) && errors[field] === undefined) {
      errors[field] = issue.message
    }
  }
  return { success: false, errors }
}

interface FlattenedErrorDetails {
  fieldErrors?: Record<string, string[] | undefined>
}

const isFlattenedErrorDetails = (details: unknown): details is FlattenedErrorDetails =>
  typeof details === 'object' && details !== null && 'fieldErrors' in details

export const apiFieldErrors = <Field extends string>(
  error: unknown,
  fieldMap: Partial<Record<string, Field>>,
): FieldErrors<Field> => {
  if (!(error instanceof ApiError) || !isFlattenedErrorDetails(error.details)) {
    return {}
  }
  const errors: FieldErrors<Field> = {}
  for (const [apiField, messages] of Object.entries(error.details.fieldErrors ?? {})) {
    const field = fieldMap[apiField]
    const message = messages?.[0]
    if (field && message && errors[field] === undefined) {
      errors[field] = message
    }
  }
  return errors
}
