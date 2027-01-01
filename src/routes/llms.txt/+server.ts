import { llmsIndex } from '#lib/server/publishing/llms.ts'

export const prerender = true

export function GET() {
  return new Response(llmsIndex(), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
