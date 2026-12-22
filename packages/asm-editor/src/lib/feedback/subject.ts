import type { FeedbackCategory } from '@specy/specy-client/feedback'

/** The kinds of message a person chooses from, in the order the form shows them. */
export const MESSAGE_KINDS = ['bug', 'suggestion', 'feedback', 'help'] as const
export type MessageKind = (typeof MESSAGE_KINDS)[number] & FeedbackCategory

/** An error screen the form was opened from (ErrorState.svelte). */
export type FailureSubject = {
    /** What failed, as the screen says it: "MARS didn't start". */
    title: string
    message: string
    /** The code of its Error Report, when one was sent. */
    code: string | null
}

export type MessageSubject = {
    kind: MessageKind
    failure?: FailureSubject
    /**
     * The page it was opened on: a page of the site by its path, and the editor by its route, since a
     * Project's id and what a link holds are the person's own. Never a query.
     */
    page: string
}
