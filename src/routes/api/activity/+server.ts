import { env } from 'cloudflare:workers'
import { composeActivityReader } from '#lib/server/compose.ts'
import { createActivityHandler } from '#lib/server/http/activity-handler.ts'
import type { RequestHandler } from './$types'

// Dado de requisição (cache no D1): nunca prerenderizar.
export const prerender = false

export const GET: RequestHandler = createActivityHandler(() => composeActivityReader(env))
