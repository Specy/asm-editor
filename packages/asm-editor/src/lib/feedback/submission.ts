/**
 * A person's message as the feedback service takes it (@specy/specy-client/feedback), as plain
 * functions: the title it is listed under, its text, and what goes beside it.
 */
import type { FeedbackDraft } from '@specy/specy-client/feedback'
import type { MessageKind, MessageSubject } from './subject.ts'

export type Written = { kind: MessageKind; text: string; email: string }

export type Sent = {
    build: string
    /** What the editor was doing, when it was open: the instruction set, the layout (`editorFacts`). */
    editor: Record<string, string | number | boolean>
    device: Record<string, string | number | boolean>
}

/** The service's bounds (FEEDBACK_LIMITS); the text is bounded in the form, and the title is cut here. */
export const TEXT_MAX = 9_500
const TITLE_MAX = 160
const VALUE_MAX = 512

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim()

function cut(text: string, max: number): string {
    const letters = Array.from(text)
    if (letters.length <= max) return text
    return `${letters
        .slice(0, max - 1)
        .join('')
        .trimEnd()}…`
}

/** The title a message is listed under: what failed and how it is described, or how it begins. */
export function titleOf(subject: MessageSubject, written: Written): string {
    const line = oneLine(written.text)
    return cut(subject.failure ? `${subject.failure.title}: ${line}` : line, TITLE_MAX)
}

export function draftOf(subject: MessageSubject, written: Written, sent: Sent): FeedbackDraft {
    const email = written.email.trim()
    const { failure } = subject
    return {
        app: 'asm-editor',
        version: sent.build,
        language: 'en',
        category: written.kind,
        title: titleOf(subject, written),
        description: written.text.trim(),
        ...(email !== '' && { email }),
        properties: {
            page: subject.page,
            ...(failure && { failure: cut(failure.title, VALUE_MAX) }),
            ...(failure?.code && { errorCode: failure.code }),
            ...sent.editor,
            ...sent.device
        }
    }
}

/** Whether an email could be one: the service checks it properly, and an empty one is none. */
export function emailLooksRight(email: string): boolean {
    const text = email.trim()
    return text === '' || (text.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text))
}

/** A message's number in fours, as it is read aloud. */
export function inFours(reference: string): string {
    return reference.replace(/(\d{4})(?=\d)/g, '$1 ')
}

/**
 * GitHub's form for a new issue, already filled in, which the person still reviews and sends. It is
 * the way left when the feedback service cannot be reached, and in a build that has no form. The
 * page's query is left out, since a playground's link carries the code in it.
 */
export function githubIssueUrl(title: string, message: string, page: string): string {
    return `https://github.com/Specy/asm-editor/issues/new?${new URLSearchParams({
        title,
        body: [
            '**Error**',
            '```',
            message,
            '```',
            `**Page:** ${page}`,
            `**Browser:** ${navigator.userAgent}`
        ].join('\n')
    })}`
}
