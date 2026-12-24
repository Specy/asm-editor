/**
 * The site's route parameter matchers (SvelteKit's "Matching").
 *
 * `privacy`: the Privacy page's route (routes/[page=privacy]) answers for /privacy, and for nothing at
 * all in a build that sends nothing, which has no such page (lib/telemetry/addresses.ts).
 */
import { defineParams } from '@sveltejs/kit/params'
import { SENDS } from './lib/telemetry/addresses.ts'

export const params = defineParams({
    privacy: (param: string) => (SENDS && param === 'privacy' ? param : undefined)
})
