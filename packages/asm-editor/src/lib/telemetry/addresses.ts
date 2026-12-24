/**
 * Where the site sends what it sends: Usage Events and Error Reports to the Collector, and what a
 * person writes to the feedback service, both the private servers of specy.app. A build is given
 * their addresses in the environment variables PUBLIC_COLLECTOR_ORIGIN and PUBLIC_FEEDBACK_ORIGIN,
 * both or neither (vite.config.ts checks them). A build given neither sends nothing and shows
 * nothing of it: no form, no switch, no Privacy page.
 */

declare const __COLLECTOR_ORIGIN__: string | undefined
declare const __FEEDBACK_ORIGIN__: string | undefined

/** The Collector's address, or `''` in a build that sends nothing. */
export const COLLECTOR_ORIGIN: string =
    typeof __COLLECTOR_ORIGIN__ === 'string' ? __COLLECTOR_ORIGIN__ : ''
/** The feedback service's address, or `''` in a build that sends nothing. */
export const FEEDBACK_ORIGIN: string =
    typeof __FEEDBACK_ORIGIN__ === 'string' ? __FEEDBACK_ORIGIN__ : ''

/** Whether this build sends anything, and so has the form, the switch and the Privacy page. */
export const SENDS = COLLECTOR_ORIGIN !== '' && FEEDBACK_ORIGIN !== ''

/**
 * Both addresses as a build is given them, or neither: with one alone the Privacy page and the form
 * would say things that are not so, and it is most likely a name misspelt.
 */
export function serverOrigins(given: Readonly<Record<string, string | undefined>>): {
    collector: string
    feedback: string
} {
    const collector = serverOrigin(given.PUBLIC_COLLECTOR_ORIGIN, 'PUBLIC_COLLECTOR_ORIGIN')
    const feedback = serverOrigin(given.PUBLIC_FEEDBACK_ORIGIN, 'PUBLIC_FEEDBACK_ORIGIN')
    if ((collector === '') !== (feedback === ''))
        throw new Error(
            'Give PUBLIC_COLLECTOR_ORIGIN and PUBLIC_FEEDBACK_ORIGIN together, or neither'
        )
    return { collector, feedback }
}

/**
 * A server's address as a build is given it: `''` for none, or an exact origin, over https or, for
 * the servers on this machine, http at a name under `.localhost`. Anything else would send what
 * people write to the wrong place, so it stops the build.
 */
export function serverOrigin(given: string | undefined, variable: string): string {
    const text = given?.trim() ?? ''
    if (text === '') return ''
    const url = URL.canParse(text) ? new URL(text) : null
    const here = url?.protocol === 'http:' && url.hostname.endsWith('.localhost')
    if (url === null || url.origin !== text || (url.protocol !== 'https:' && !here))
        throw new Error(
            `${variable} is not a server's address, such as https://collector.specy.app: ${text}`
        )
    return text
}
