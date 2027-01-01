import { hobbiesData } from '#lib/server/pages.ts'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = () => hobbiesData('pt-BR')
