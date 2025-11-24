import { z } from 'zod'

export const categorySchema = z.string().min(1)

export const noteBodySchema = z.object({
  title: z.string().min(1),
  text: z.string().min(1)
})

export function validate<T>(schema: z.ZodSchema<T>, data: unknown) {
  const r = schema.safeParse(data)
  if (!r.success) return null
  return r.data
}
