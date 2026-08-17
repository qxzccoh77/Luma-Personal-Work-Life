import { z } from 'zod'
export const appDataSchema = z.object({ version: z.literal(1) }).passthrough()

