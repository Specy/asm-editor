/**
 * How the site counts something: `emit(name, extra)`, from anywhere. It never throws, never waits,
 * and does nothing in a build that sends nothing, while a page is prerendered, or on a page that may
 * not count (./pagePolicy.ts). The client that sends (./client.ts) is fetched once the page is idle,
 * so what is counted before is held here and handed to it, with the screen it was counted on.
 */
import { SENDS } from './addresses.ts'
import type { EventName } from './names.ts'

export type EventExtra = {
    /** A word from a fixed set, or a public page's name (`detailWord`). */
    detail?: string
    value?: number
    value2?: number
    /**
     * The screen it is counted on, where that is not the one in sight. Whoever names it has settled
     * that it may count (./screenTime.ts).
     */
    screen?: string
}

type Counted = [name: EventName, extra: EventExtra, screen: string | null]

/** What the page in sight is, and whether it may count, read as each event is counted. */
export type Sight = { screen: string; counts: boolean }

/** The most that is held before the client is there; a page that never becomes idle holds no more. */
const HELD_MAX = 50

let inSight: () => Sight | null = () => null
let sink: ((...event: Counted) => void) | null = null
let held: Counted[] = []

/** Says how to read the page in sight. It must track nothing: events are counted in effects too. */
export function onSight(read: () => Sight) {
    inSight = read
}

export function emit(name: EventName, extra: EventExtra = {}) {
    if (!SENDS || typeof window === 'undefined') return
    const sight = inSight()
    if (extra.screen === undefined && sight && !sight.counts) return
    const event: Counted = [name, extra, extra.screen ?? sight?.screen ?? null]
    if (sink) sink(...event)
    else if (held.length < HELD_MAX) held.push(event)
}

/** Hands what is held, and everything from now on, to the client. */
export function sendTo(next: (...event: Counted) => void) {
    sink = next
    const before = held
    held = []
    for (const event of before) next(...event)
}
