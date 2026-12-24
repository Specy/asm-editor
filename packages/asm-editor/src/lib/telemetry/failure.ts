/**
 * The error behind the error page: SvelteKit gives that page only a safe message ("Internal Error"),
 * so the client's hook (hooks.client.ts) leaves the error itself here for it to report.
 */
let last: unknown

export function failedWith(error: unknown) {
    last = error
}

/** The error the page now shown failed with, once: another failure leaves its own. */
export function takeFailure(): unknown {
    const error = last
    last = undefined
    return error
}
