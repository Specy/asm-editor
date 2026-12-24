/**
 * A newer version of the site deployed while this page was open. A deploy takes the older build's
 * files away, from the site and two deploys later from the service worker's caches, so code the page
 * fetches when it is first needed, such as the AI panel's, may no longer be found. A move to another
 * page needs nothing from here: SvelteKit loads that page afresh when its files are gone and a newer
 * version is out.
 *
 * The person is offered a reload, never given one: they may be in the middle of writing a program.
 */
import { navigating, page, updated } from '$app/state'
import { toast } from '#stores/toastStore.ts'
import { isFramed } from '#lib/telemetry/pagePolicy.ts'

/**
 * Whether a failed load, as Vite's `vite:preloadError` says it, is of a page's own code or styles,
 * which SvelteKit names by the page's number (`nodes/94.BPWPLDlW.js`): a page being moved to, or made
 * ready under the pointer, which SvelteKit sees to. Safari names no file, and answers `false`.
 */
export function isPageCode(message: string): boolean {
    return /\/_app\/immutable\/(?:nodes|assets)\/\d+\./.test(message)
}

/**
 * Whether a reload may be offered here. Not in an exam session, which is only in memory and would be
 * lost, nor in a frame, where nothing warns before what was typed goes.
 */
export function mayOfferReload(routeId: string | null, framed: boolean): boolean {
    return !framed && routeId !== '/exam/session'
}

/**
 * Listens for code that could not be fetched, and offers a reload when a newer version is out: the
 * error goes on, as it would, to whatever asked for the code. Gives back what stops it.
 */
export function watchCodeNotFound(): () => void {
    const failed = (event: VitePreloadErrorEvent) => {
        if (navigating.to !== null || isPageCode(String(event.payload?.message))) return
        if (!mayOfferReload(page.route.id, isFramed())) return
        //with no newer version out the connection dropped, which a reload would only make worse
        updated.check().then(
            (newer) => {
                //an emulator that did not load already offers the reload in its place (ErrorState)
                if (!newer || document.querySelector('[data-offers-reload]')) return
                toast.offer(
                    'Part of this page didn’t load',
                    'The site was updated while you had this page open.',
                    { label: 'Reload the page', run: () => location.reload() }
                )
            },
            () => undefined
        )
    }
    window.addEventListener('vite:preloadError', failed)
    return () => window.removeEventListener('vite:preloadError', failed)
}
