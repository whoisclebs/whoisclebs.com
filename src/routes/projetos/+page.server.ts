import { projectsData } from '#lib/server/pages.ts'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = () => projectsData('pt-BR')
