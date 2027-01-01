import { topicData, topicEntries } from '#lib/server/pages.ts'
import type { EntryGenerator, PageServerLoad } from './$types'

export const entries: EntryGenerator = () => topicEntries('en')

export const load: PageServerLoad = ({ params }) => topicData(params.slug, 'en')
