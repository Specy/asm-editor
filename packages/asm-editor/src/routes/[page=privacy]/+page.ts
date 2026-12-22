/**
 * The Privacy page is there only in a build that sends something (lib/telemetry/addresses.ts): any
 * other build has no entry to prerender here, and answers /privacy as any address that leads nowhere
 * (src/params.ts).
 */
import { SENDS } from '#lib/telemetry/addresses.ts'
import type { EntryGenerator } from './$types'

export const entries: EntryGenerator = () => (SENDS ? [{ page: 'privacy' }] : [])
