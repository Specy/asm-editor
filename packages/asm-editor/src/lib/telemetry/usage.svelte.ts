/**
 * The person's choice about the counts, for the "Send usage counts" switch (the editor's Settings and
 * the Privacy page): on until they turn it off, kept in this browser alone. It stops the Usage
 * Events; Error Reports go on, and the words beside the switch say so.
 */
import { usageChoice } from '@specy/specy-client/events'

export const USAGE_KEY = 'asm-editor_usage-counts'

const choice = usageChoice(USAGE_KEY)

class UsageSetting {
    /** What the switch shows; until the page has started, on, as every prerendered page shows it. */
    on = $state(true)
    /** Whether the choice could not be kept, and ends with this page. */
    unsaved = $state(false)

    /** Reads the choice and follows other tabs. Returns a function that stops. */
    start(): () => void {
        return choice.watch((on) => {
            this.on = on
            this.unsaved = choice.unsaved()
        })
    }

    set(on: boolean) {
        choice.set(on)
        this.on = choice.allowed()
        this.unsaved = choice.unsaved()
    }
}

export const usageSetting = new UsageSetting()

/** Whether an event may be counted now, as storage says at this moment. */
export const usageAllowed = choice.allowed
