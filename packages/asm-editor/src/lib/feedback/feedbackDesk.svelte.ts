/**
 * What a person is writing to the makers, and whether its window is open
 * (FeedbackWindow.svelte). One window serves the whole site: the root layout holds it, and anything
 * on a page opens it here.
 *
 * A message about an error screen and any other message are drafts of their own, kept while the page
 * is open, so closing the window loses nothing. A message on its way belongs to its draft, so its
 * answer never lands on another, and one filed while the window was closed is shown when it opens
 * again. A draft taken up on another page, or about another error, keeps its text and takes the new
 * page and error with it.
 */
import type { PreparedFeedback } from '@specy/specy-client/feedback'
import { page } from '$app/state'
import { untrack } from 'svelte'
import type { Project } from '#lib/Project.svelte.ts'
import { currentPolicy } from '#lib/telemetry/page.ts'
import type { FailureSubject, MessageKind, MessageSubject } from './subject.ts'

/** One message, as it is written and sent. */
export class Draft {
    subject = $state.raw<MessageSubject>({ kind: 'bug', page: '' })
    kind = $state<MessageKind>('bug')
    text = $state('')
    /** The Project the person ticked to go with it, and never another opened since. */
    attached = $state.raw<Project | null>(null)
    /** What went wrong with sending it, said in the window. */
    problem = $state('')
    /** The field the problem is with. */
    wrong = $state<'text' | 'email' | 'project' | null>(null)
    /** Whether the service could not take it, so the window offers GitHub instead. */
    unsent = $state(false)
    sending = $state(false)
    /** The number it was filed under, once it is. */
    number = $state('')
    /** Whether the person has seen that number. */
    acknowledged = false
    /** The message as it was prepared, sent again as it is while nothing in it changes. */
    prepared: { of: string; files: Project['files'] | null; request: PreparedFeedback } | null =
        null

    constructor(subject: MessageSubject) {
        this.subject = subject
        this.kind = subject.kind
    }
}

/** The Project open in the editor, which its page offers while it is shown. */
export type OpenProject = {
    project: Project
    /** What the message says of the editor: never the Project's name, its files or its code. */
    facts: () => Record<string, string | number | boolean>
    /** The Project as the file its page exports, made by the page, which has the code for it already. */
    archive: () => Promise<{ name: string; bytes: Uint8Array<ArrayBuffer> }>
}

class FeedbackDesk {
    open = $state(false)
    /** The message in the window, or last in it. */
    draft = $state.raw<Draft | null>(null)
    /** The person's email, the same for every message. */
    email = $state('')
    openProject = $state.raw<OpenProject | null>(null)
    readonly #drafts = new Map<string, Draft>()

    /** Opens the window for any message. */
    write(kind: MessageKind = 'bug') {
        this.#show('message', { kind, page: pageName() })
    }

    /** Opens the window about an error the site showed. */
    report(failure: FailureSubject) {
        this.#show(`failure:${failure.title}`, { kind: 'bug', failure, page: pageName() })
    }

    /** Offers the Project open in the editor to a message, until the function it returns is called. */
    offer(open: OpenProject): () => void {
        this.openProject = open
        return () => {
            if (this.openProject === open) this.openProject = null
        }
    }

    /** A draft with something written is taken up again; one filed, or never begun, gives way to a new one. */
    #show(key: string, subject: MessageSubject) {
        //an exam and a frame have no form, whatever on them asks for it (lib/telemetry/pagePolicy.ts)
        if (!currentPolicy().form) return
        const kept = this.#drafts.get(key)
        const unfiled = kept?.number === '' && (kept.text.trim() !== '' || kept.sending)
        const unseen = kept !== undefined && kept.number !== '' && !kept.acknowledged
        const draft = kept && (unfiled || unseen) ? kept : new Draft(subject)
        if (unfiled && !draft.sending) draft.subject = subject
        this.#drafts.set(key, draft)
        this.draft = draft
        this.open = true
    }
}

/** The page as a message names it: its path, or for the editor and an exam the route's pattern. */
function pageName(): string {
    return untrack(() => {
        const route = page.route.id
        const own = route?.startsWith('/projects/[') || route?.startsWith('/exam')
        return own && route ? route : page.url.pathname
    })
}

export const feedbackDesk = new FeedbackDesk()
