import { z } from 'zod'

const envSchema = z.object({
  VITE_API_URL: z.url(),
  VITE_APP_NAME: z.string().min(1),
})

const result = envSchema.safeParse({
  VITE_API_URL: import.meta.env.VITE_API_URL,
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME,
})

if (!result.success) {
  throw new Error(`Invalid admin environment configuration: ${result.error.message}`)
}

export const env = {
  apiUrl: result.data.VITE_API_URL.replace(/\/+$/, ''),
  appName: result.data.VITE_APP_NAME,
}
