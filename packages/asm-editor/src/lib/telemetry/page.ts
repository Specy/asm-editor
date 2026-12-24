/**
 * The page in sight as the parts that send read it: its screen, its route's pattern and what it may
 * send (./pagePolicy.ts). Reading it tracks nothing, since events are counted inside effects too.
 */
import { page } from '$app/state'
import { version } from '$app/env'
import { untrack } from 'svelte'
import type { PageFacts } from './client.ts'
import { isFramed, pagePolicy, type PagePolicy } from './pagePolicy.ts'
import { screenOf } from './screens.ts'

const route = () => untrack(() => page.route.id)

export const currentPolicy = (): PagePolicy => pagePolicy(route(), isFramed())

export const pageFacts: PageFacts = {
    build: version,
    route,
    screen: () => screenOf(route())
}
