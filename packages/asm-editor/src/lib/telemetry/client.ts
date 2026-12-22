/**
 * The part of the site that sends, fetched once a page is idle (./start.ts): the shared client's
 * Usage Events and Error Reports, and its log of the page's last errors, which a message carries. It
 * keeps nothing on the device: the visit, its ID and the errors are in memory and go with the page.
 */
import { createErrorLog, type RecentErrors } from '@specy/specy-client/errors'
import { createEvents, type LAYOUTS, type POINTERS } from '@specy/specy-client/events'
import { COLLECTOR_ORIGIN } from './addresses.ts'
import { sendTo } from './emit.ts'
import { EVENT_NAMES } from './names.ts'
import { usageAllowed } from './usage.svelte.ts'

export type PageFacts = {
    /** The build, which names the source maps its stacks are read with. */
    build: string
    /** The route's pattern, such as `/projects/[project]`, never the address. */
    route: () => string | null
    screen: () => string
}

/** How an error reached the log: thrown, a rejected promise, or caught by the site and shown. */
export type HeardAs = 'uncaught' | 'rejection' | 'logged'

export type Sender = {
    /** Takes an error, and gives the code its report can be quoted by, when one was sent. */
    hear(error: unknown, as: HeardAs, source?: string): string | null
    /** Sends what was counted and not yet sent. */
    flush(): void
    /** The page's last errors as a message carries them, or `null` when there were none. */
    recentErrors(): RecentErrors | null
}

const matches = (query: string) => matchMedia(query).matches

export function startSender(facts: PageFacts): Sender {
    /** The screen of the event being counted: one held before now was counted on an earlier one. */
    let counted: string | null = null
    const events = createEvents({
        collector: COLLECTOR_ORIGIN,
        build: facts.build,
        names: EVENT_NAMES,
        //whether the page may count is settled as each event is counted (./emit.ts): what was counted
        //on the page before an exam is still that page's
        counting: usageAllowed,
        screen: () => counted ?? facts.screen(),
        //the route's pattern and never the address, which can hold a Project's id, or in its query
        //a shared program, an exam or an embed's code
        page: () => `${location.origin}${facts.route() ?? '/'}`,
        context: () => {
            const layout: (typeof LAYOUTS)[number] = matches('(orientation: portrait)')
                ? 'portrait'
                : 'landscape'
            const pointer: (typeof POINTERS)[number] = matches('(pointer: coarse)')
                ? 'coarse'
                : 'fine'
            return {
                language: 'en',
                layout,
                pointer,
                installed: matches('(display-mode: standalone)')
            }
        }
    })
    sendTo((name, { detail, value, value2 }, screen) => {
        counted = screen
        events.count(name, {
            ...(detail !== undefined && { detail }),
            ...(value !== undefined && { value }),
            ...(value2 !== undefined && { value2 })
        })
        counted = null
    })
    const errors = createErrorLog({
        build: facts.build,
        events,
        route: facts.route,
        screen: facts.screen
    })
    return {
        hear: (error, as, source) =>
            errors.capture(error, { kind: as, ...(source !== undefined && { source }) }),
        flush: () => events.send(),
        recentErrors: () => errors.document()
    }
}
