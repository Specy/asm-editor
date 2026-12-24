/**
 * How long each screen is in sight: `screen.view` as a page is reached, and `screen.leave`, on the
 * screen that was left, with the milliseconds it was shown. A page hidden behind another tab is not
 * in sight, so its time stops there and is sent then, since a phone may never show it again; one
 * opened behind another tab is not in sight until it is shown.
 *
 * Whether a screen counts is settled as it is reached and holds until it is left: the page that comes
 * after an exam may count, and the exam's own time may not.
 */
import type { emit } from './emit.ts'

/** Shorter than this and nothing was seen: a page moved through on the way to another. */
const SEEN_MS = 250

/** What says whether the page is in sight: the document. */
type SightSource = Pick<EventTarget, 'addEventListener' | 'removeEventListener'> & {
    readonly visibilityState: string
}

export class ScreenTime {
    /** The screen in sight, or `null` before the first and on one that may not count. */
    #screen: string | null = null
    /** When the screen came into sight, or `null` while it is not. */
    #since: number | null = null
    readonly #emit: typeof emit
    readonly #sight: SightSource
    readonly #now: () => number

    constructor(
        send: typeof emit,
        sight: SightSource,
        now: () => number = () => performance.now()
    ) {
        this.#emit = send
        this.#sight = sight
        this.#now = now
    }

    reached(screen: string, counts = true) {
        this.#stop()
        this.#screen = counts ? screen : null
        this.#since = this.#sight.visibilityState === 'hidden' ? null : this.#now()
        if (counts) this.#emit('screen.view', { screen })
    }

    /** Follows the page out of sight and back. Returns a function that stops. */
    start(): () => void {
        const follow = () => {
            if (this.#sight.visibilityState === 'hidden') this.#stop()
            else if (this.#screen !== null) this.#since ??= this.#now()
        }
        this.#sight.addEventListener('visibilitychange', follow)
        return () => this.#sight.removeEventListener('visibilitychange', follow)
    }

    #stop() {
        if (this.#since === null || this.#screen === null) return
        const shown = Math.round(this.#now() - this.#since)
        this.#since = null
        if (shown < SEEN_MS) return
        this.#emit('screen.leave', { detail: this.#screen, value: shown, screen: this.#screen })
    }
}
