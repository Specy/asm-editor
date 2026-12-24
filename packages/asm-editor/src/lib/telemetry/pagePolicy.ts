/**
 * What a page may send (specy-services, decision 0073: an App counts usage only where the person can
 * turn the counting off). Every page reports its own errors. The counts and the form are left to
 * the pages where the person can reach the switch and the Privacy page:
 *
 * - **An exam session** counts nothing and has no form: a teacher handed the student that page, and
 *   it locks as soon as it loses the focus, as choosing a file to attach would make it.
 * - **A page inside a frame** counts nothing and has no form. In a frame on another site the
 *   person's choice cannot be read, since a browser keeps that frame's storage apart; in one of our
 *   own pages (a lecture's Playground, the home page's demo, an example) the page around it counts
 *   the visit.
 */
export type PagePolicy = { counts: boolean; form: boolean }

const ERRORS_ONLY: PagePolicy = { counts: false, form: false }
const EVERYTHING: PagePolicy = { counts: true, form: true }

export function pagePolicy(routeId: string | null, framed: boolean): PagePolicy {
    if (framed || routeId === '/exam/session') return ERRORS_ONLY
    return EVERYTHING
}

/** Whether this page is shown inside another page's frame. */
export function isFramed(): boolean {
    return typeof window !== 'undefined' && window.self !== window.top
}
