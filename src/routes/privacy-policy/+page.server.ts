import { legalData } from '#lib/server/pages.ts'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = () => legalData('privacy', 'pt-BR')
