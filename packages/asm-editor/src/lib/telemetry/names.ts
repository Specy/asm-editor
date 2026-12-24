/**
 * Every Usage Event the site counts, with what its detail and its number hold. A detail is a word
 * from a fixed set, such as the instruction set, or the name of a public page: never anything a
 * person typed, a file's name or their code. Nothing is counted for a step, an instruction or a key.
 */
export const EVENT_NAMES = [
    /** A page was reached, on the screen the event carries. */
    'screen.view',
    /** A page was left, or hidden: value, the milliseconds it was in sight. */
    'screen.leave',
    /** A Project was made, opened in the editor, imported, or its link copied: the instruction set. */
    'project.created',
    'project.opened',
    'project.imported',
    'project.shared',
    /** A Build ended: the instruction set; value, how many errors it found; value2, how long it took in ms. */
    'program.built',
    /** A Run, and a Debug session's first step: the instruction set. */
    'program.run',
    'debug.started',
    /** Testcases ran: the instruction set; value, how many passed; value2, of how many. */
    'testcases.run',
    /** A C or C++ source was compiled: `c` or `cpp`; value, how many errors. */
    'source.compiled',
    /** A lecture was opened, by its course and its name, and an example, by its ID: both are public. */
    'lecture.viewed',
    'example.opened',
    /** The program of a Playground ran: the instruction set. */
    'playground.run',
    /** A search of the documentation or the courses: its scope, never what was typed; value, how many results. */
    'docs.searched',
    /** The link of an exam, and of an embed, was made: the instruction set, where there is one. */
    'exam.link.created',
    'embed.link.created',
    /** An emulator did not load: the instruction set. */
    'emulator.failed',
    /** The site was installed as an app. */
    'app.installed',
    /** A message was sent: its kind. */
    'feedback.sent'
] as const

export type EventName = (typeof EVENT_NAMES)[number]

/** The longest detail the Collector takes (EVENT_NAME_MAX of @specy/specy-client/events). */
export const DETAIL_MAX = 48

/** A lecture as a detail: its course's slug and its own. */
export function lectureWord(course: string, lecture: string): string | undefined {
    return detailWord(`${course}-${lecture}`)
}

/**
 * An instruction set, an ID or a scope as a detail: in lower case, with `-` for whatever a detail
 * cannot hold, cut after the last whole word that fits. `undefined` for one with nothing left.
 */
export function detailWord(text: string): string | undefined {
    const word = text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    if (word.length <= DETAIL_MAX) return word || undefined
    const cut = word.slice(0, DETAIL_MAX + 1).lastIndexOf('-')
    return word.slice(0, cut > 0 ? cut : DETAIL_MAX)
}
