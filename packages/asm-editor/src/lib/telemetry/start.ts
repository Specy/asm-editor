/**
 * Starts what the site sends, from the root layout. Errors are heard from the first moment, by a few
 * lines that need nothing fetched; the client that sends (./client.ts, about 15 KB) is fetched once
 * the browser is idle, or after `LATE_MS` on a page that never is, such as one running a program. In
 * a build that sends nothing, none of this runs.
 */
import { SENDS } from './addresses.ts'
import type { HeardAs, PageFacts, Sender } from './client.ts'

const LATE_MS = 10_000
/** The most errors kept until the client is there: the first ones say what went wrong. */
const EARLY_MAX = 5

type Heard = { error: unknown; as: HeardAs; source?: string; told?: (code: string | null) => void }

const early: Heard[] = []
const keep = (heard: Heard) => {
    if (early.length < EARLY_MAX) early.push(heard)
    else heard.told?.(null)
}
const onError = (event: ErrorEvent) => keep({ error: event.error ?? event.message, as: 'uncaught' })
const onRejection = (event: PromiseRejectionEvent) => keep({ error: event.reason, as: 'rejection' })

/** Hears the page's errors from now on. Called as the layout is made, before anything can fail. */
export function hearEarly() {
    if (!SENDS) return
    addEventListener('error', onError)
    addEventListener('unhandledrejection', onRejection)
}

/** The client, once it is there. */
let made: Sender | null = null
let sender: Promise<Sender | null> | null = null

/** Fetches the client, once; a fetch that failed, as with no connection, is tried again by the next to ask. */
export function getSender(facts: PageFacts): Promise<Sender | null> {
    sender ??= import('./client.ts').then(
        ({ startSender }) => {
            const started = startSender(facts)
            made = started
            removeEventListener('error', onError)
            removeEventListener('unhandledrejection', onRejection)
            for (const { error, as, source, told } of early.splice(0)) {
                const code = started.hear(error, as, source)
                told?.(code)
            }
            return started
        },
        () => {
            sender = null
            return null
        }
    )
    return sender
}

/**
 * Reports an error the site caught itself and shows, such as an emulator that did not load, and
 * resolves with the code the person can quote, or `null` when no report was sent. `source` is the
 * site's word for where it was caught. A person's own mistakes are never given to it: a Build that
 * fails on their code, a Testcase that fails and a program that crashes quote the code.
 */
export function reportError(error: unknown, source: string): Promise<string | null> {
    if (!SENDS) return Promise.resolve(null)
    if (made) return Promise.resolve(made.hear(error, 'logged', source))
    return new Promise((told) => keep({ error, as: 'logged', source, told }))
}

/** Sends what was counted so far, before a page that counts nothing: an exam makes no such request. */
export function flushCounts() {
    made?.flush()
}

/** Fetches the client when the browser is idle. Returns a function that stops waiting. */
export function startWhenIdle(facts: PageFacts): () => void {
    if (!SENDS) return () => {}
    if (typeof requestIdleCallback !== 'function') {
        const timer = setTimeout(() => void getSender(facts), 2000)
        return () => clearTimeout(timer)
    }
    const idle = requestIdleCallback(() => void getSender(facts), { timeout: LATE_MS })
    return () => cancelIdleCallback(idle)
}
