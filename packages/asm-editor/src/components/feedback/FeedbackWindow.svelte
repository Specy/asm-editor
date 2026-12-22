<script lang="ts">
    /**
     * The window a person writes to the makers in, over any page (feedbackDesk.svelte.ts): what the
     * message is about, the message, an email for an answer, and in the editor whether the open
     * Project goes with it. Opened from an error screen it says which error it is about. Filed, it
     * shows the number to quote.
     *
     * - The Project is attached only when the person ticks it, and only then is it read.
     * - With the message go the page, the browser and device, what the editor was doing and the
     *   site's last errors, which the line at its foot says.
     * - A message that could not be sent stays as it was written, and trying again sends the same
     *   one, so a lost answer never makes two. A problem can then go to GitHub instead.
     */
    import { tick } from 'svelte'
    import { resolve } from '$app/paths'
    import { version } from '$app/env'
    import type { FeedbackErrorCode } from '@specy/specy-client/feedback'
    import FloatingContainer from '#cmp/shared/layout/FloatingContainer.svelte'
    import Button from '#cmp/shared/button/Button.svelte'
    import CopyButton from '#cmp/shared/button/CopyButton.svelte'
    import Icon from '#cmp/shared/layout/Icon.svelte'
    import SegmentedControl from '#cmp/shared/input/SegmentedControl.svelte'
    import Switch from '#cmp/shared/input/Switch.svelte'
    import Textarea from '#cmp/shared/input/Textarea.svelte'
    import TextField from '#cmp/shared/input/TextField.svelte'
    import FaCheck from '~icons/fa-solid/check'
    import FaCopy from '~icons/fa-solid/copy'
    import FaExternalLinkAlt from '~icons/fa-solid/external-link-alt'
    import { feedbackDesk, type Draft } from '#lib/feedback/feedbackDesk.svelte.ts'
    import {
        draftOf,
        emailLooksRight,
        githubIssueUrl,
        inFours,
        TEXT_MAX,
        titleOf,
        type Written
    } from '#lib/feedback/submission.ts'
    import { MESSAGE_KINDS, type MessageKind } from '#lib/feedback/subject.ts'
    import { FEEDBACK_ORIGIN } from '#lib/telemetry/addresses.ts'
    import { emit } from '#lib/telemetry/emit.ts'
    import { pageFacts } from '#lib/telemetry/page.ts'
    import { getSender } from '#lib/telemetry/start.ts'
    import { ScopedTheme } from '#stores/themeStore.svelte.ts'
    import { copyText } from '#lib/utils.ts'
    import type { Project } from '#lib/Project.svelte.ts'

    const KIND_LABELS: Record<MessageKind, string> = {
        bug: 'Problem',
        suggestion: 'Idea',
        feedback: 'Comment',
        help: 'Question'
    }
    const kinds = MESSAGE_KINDS.map((id) => ({ id, label: KIND_LABELS[id] }))
    const TEXT_TITLES: Record<MessageKind, string> = {
        bug: 'What went wrong?',
        suggestion: 'What’s your idea?',
        feedback: 'Your comment',
        help: 'Your question'
    }

    const draft = $derived(feedbackDesk.draft)
    const failure = $derived(draft?.subject.failure)
    const title = $derived(failure ? 'Report a problem' : 'Write to us')
    const openProject = $derived(feedbackDesk.openProject)
    const attaches = $derived(!!openProject && draft?.attached === openProject.project)

    let textField = $state<HTMLTextAreaElement>()
    let emailField = $state<HTMLInputElement>()
    let filed = $state<HTMLElement>()
    let element = $state<HTMLElement>()

    //the window takes the keyboard as it opens, and gives it back to what opened it as it closes
    let returnTo: HTMLElement | null = null
    $effect(() => {
        if (!feedbackDesk.open) return
        const active = document.activeElement
        returnTo = active instanceof HTMLElement && active !== document.body ? active : null
        void tick().then(() => (textField ?? filed)?.focus())
        return () => {
            if (returnTo?.isConnected) returnTo.focus({ preventScroll: true })
            returnTo = null
        }
    })

    function problemOf(code: FeedbackErrorCode): string {
        if (code === 'network')
            return 'Your message wasn’t sent. What you wrote stays here until you close the page. Check your connection and try again.'
        if (code === 'rate_limited')
            return 'We’ve received too many messages from this connection. Try again in a minute.'
        return 'Your message wasn’t sent because of a problem on our end. What you wrote stays here until you close the page. Try again later.'
    }

    /** Says what is wrong with a field, and puts the keyboard in it while that message is in sight. */
    async function mend(message: Draft, field: 'text' | 'email', problem: string) {
        message.wrong = field
        message.problem = problem
        await tick()
        if (feedbackDesk.open && feedbackDesk.draft === message)
            (field === 'text' ? textField : emailField)?.focus()
    }
    const NO_TEXT = 'Write your message first.'
    const WRONG_EMAIL = 'Check your email address or leave the field blank.'

    /** A Project as the file its page exports, or `null` when it is too large to send. */
    async function projectFile(project: Project, limit: number): Promise<File | null> {
        const { projectArchiveName, projectToArchive } = await import('#lib/projectArchive.ts')
        const bytes = await projectToArchive(project)
        if (bytes.byteLength > limit) return null
        return new File([bytes], projectArchiveName(project.name), {
            type: 'application/octet-stream'
        })
    }

    /**
     * The window's keys stay in it: Escape closes it and nothing under it, Tab goes round its own
     * controls, and the Workbench's shortcuts leave it alone (`data-owns-keys`).
     */
    function ownKeys(event: KeyboardEvent) {
        event.stopPropagation()
        if (event.key === 'Escape') {
            feedbackDesk.open = false
            return
        }
        if (event.key !== 'Tab' || !element) return
        const controls = [
            ...element.querySelectorAll<HTMLElement>(
                'button:not(:disabled), a[href], input, textarea, [tabindex="0"]'
            )
        ]
        const [first, last] = [controls[0], controls.at(-1)]
        const active = document.activeElement
        const leaving = event.shiftKey ? active === first || active === filed : active === last
        if (!leaving) return
        event.preventDefault()
        ;(event.shiftKey ? last : first)?.focus()
    }

    //the number is seen once the window shows it
    $effect(() => {
        if (feedbackDesk.open && draft && draft.number !== '') draft.acknowledged = true
    })

    /** Sends the message in the window. All of it is taken before the first wait. */
    async function send() {
        const message = draft
        if (!message || message.sending) return
        if (message.text.trim() === '') return mend(message, 'text', NO_TEXT)
        if (!emailLooksRight(feedbackDesk.email)) return mend(message, 'email', WRONG_EMAIL)
        const written: Written = {
            kind: message.kind,
            text: message.text,
            email: feedbackDesk.email
        }
        const { subject } = message
        const project = attaches ? message.attached : null
        const editor = openProject?.facts() ?? {}
        message.problem = ''
        message.wrong = null
        message.unsent = false
        message.sending = true
        try {
            const [client, sender] = await Promise.all([
                import('@specy/specy-client/feedback'),
                getSender(pageFacts)
            ])
            const of = JSON.stringify([written, subject, project !== null])
            //a Project's Files are replaced whenever they change, so the same ones are the same message
            const files = project?.files ?? null
            if (message.prepared?.of !== of || message.prepared.files !== files) {
                const file = project
                    ? await projectFile(project, client.FEEDBACK_LIMITS.bytes)
                    : null
                if (project && !file) {
                    message.attached = null
                    message.wrong = 'project'
                    message.problem =
                        'This project is larger than 25 MB, so it can’t be attached. You can still send your message without it.'
                    return
                }
                message.prepared = {
                    of,
                    files,
                    request: client.createFeedbackClient({ origin: FEEDBACK_ORIGIN }).prepare(
                        draftOf(subject, written, {
                            build: version,
                            editor,
                            device: client.deviceDetails()
                        }),
                        file ? [file] : [],
                        { errors: sender?.recentErrors() ?? null }
                    )
                }
            }
            const receipt = await message.prepared.request.send()
            message.number = inFours(receipt.reference)
            emit('feedback.sent', { detail: written.kind })
            await tick()
            if (feedbackDesk.open && feedbackDesk.draft === message) filed?.focus()
        } catch (error) {
            const code =
                typeof error === 'object' && error !== null && 'code' in error
                    ? (error.code as FeedbackErrorCode)
                    : 'network'
            //the service is stricter about an email than the form, and nothing else can be refused
            if (code === 'invalid_submission' && written.email.trim() !== '')
                void mend(message, 'email', WRONG_EMAIL)
            else {
                message.problem = problemOf(code)
                message.unsent = code !== 'rate_limited'
            }
        } finally {
            message.sending = false
        }
    }
</script>

<!-- drawn above the page, so the colours of a page that wears its own theme are passed in -->
<!-- its key handler only keeps the window's own keys in it -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
    class="feedback"
    style={ScopedTheme.variables}
    data-owns-keys
    bind:this={element}
    onkeydown={ownKeys}
>
    <FloatingContainer bind:visible={feedbackDesk.open} {title} modal style="width: 32rem">
        <!-- the bar's room, which keeps Close at its right -->
        {#snippet header()}<span class="bar-room"></span>{/snippet}
        {#if draft && draft.number !== ''}
            <!-- takes the focus as it comes, which reads it out: a live region that arrives with its
                 words already in it is not -->
            <div class="body sent">
                <div
                    class="filed"
                    role="group"
                    aria-label="Message sent"
                    tabindex="-1"
                    bind:this={filed}
                >
                    <p class="thanks">
                        <span class="check"><Icon size="small"><FaCheck /></Icon></span>
                        Thank you. We read every message.
                    </p>
                    <p class="number-line">
                        Message number
                        <strong class="number">{draft.number}</strong>
                    </p>
                    <p class="muted">
                        If you write to us again about this message, include this number.
                    </p>
                </div>
                <div class="actions">
                    <CopyButton
                        kind="secondary"
                        copy={() => copyText(draft.number, 'Message number')}
                    >
                        <Icon size="small"><FaCopy /></Icon>
                        Copy number
                    </CopyButton>
                    <Button onClick={() => (feedbackDesk.open = false)}>Close</Button>
                </div>
            </div>
        {:else if draft}
            <form
                class="body"
                novalidate
                onsubmit={(event) => {
                    event.preventDefault()
                    void send()
                }}
            >
                {#if failure}
                    <p class="failure">
                        About: <strong>{failure.title}</strong>
                    </p>
                {:else}
                    <SegmentedControl
                        options={kinds}
                        selected={draft.kind}
                        ariaLabel="What’s it about?"
                        fill
                        size="md"
                        onSelect={(id) => {
                            const kind = MESSAGE_KINDS.find((one) => one === id)
                            if (kind && !draft.sending) draft.kind = kind
                        }}
                    />
                {/if}
                <Textarea
                    title={TEXT_TITLES[draft.kind]}
                    placeholder={draft.kind === 'bug' ? 'What you did, and what happened' : ''}
                    bind:value={draft.text}
                    bind:el={textField}
                    rows={5}
                    maxlength={TEXT_MAX}
                    readonly={draft.sending}
                    invalid={draft.wrong === 'text'}
                    aria-invalid={draft.wrong === 'text' ? 'true' : undefined}
                    aria-describedby={draft.wrong === 'text' ? 'feedback-problem' : undefined}
                    oninput={() => {
                        if (draft.wrong === 'text') draft.wrong = null
                    }}
                />
                <TextField
                    label="Your email"
                    hint="Optional"
                    type="email"
                    inputmode="email"
                    autocomplete="email"
                    maxlength={254}
                    placeholder="If you’d like a reply"
                    bind:value={feedbackDesk.email}
                    bind:el={emailField}
                    readonly={draft.sending}
                    invalid={draft.wrong === 'email'}
                    aria-invalid={draft.wrong === 'email' ? 'true' : undefined}
                    aria-describedby={draft.wrong === 'email' ? 'feedback-problem' : undefined}
                    oninput={() => {
                        if (draft.wrong === 'email') draft.wrong = null
                    }}
                />
                {#if openProject}
                    <div class="attach">
                        <div>
                            <span id="feedback-attach">Attach this project</span>
                            <p class="muted" id="feedback-attach-what">
                                Sends its files and settings, so we can open it and see what you
                                see.
                            </p>
                        </div>
                        <Switch
                            checked={attaches}
                            onChange={(on) => (draft.attached = on ? openProject.project : null)}
                            disabled={draft.sending}
                            aria-labelledby="feedback-attach"
                            aria-describedby="feedback-attach-what"
                        />
                    </div>
                {/if}

                <p
                    class="problem"
                    class:blank={draft.problem === ''}
                    id="feedback-problem"
                    role="alert"
                >
                    {draft.problem}
                    {#if draft.unsent && draft.kind === 'bug'}
                        <!-- eslint-disable svelte/no-navigation-without-resolve -- a page on another site, which resolve() has no part in -->
                        <a
                            href={githubIssueUrl(
                                titleOf(draft.subject, {
                                    kind: draft.kind,
                                    text: draft.text,
                                    email: ''
                                }),
                                failure?.message ?? draft.text,
                                draft.subject.page
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Report it on GitHub instead
                            <FaExternalLinkAlt />
                        </a>
                        <!-- eslint-enable svelte/no-navigation-without-resolve -->
                    {/if}
                </p>
                <div class="foot">
                    <p class="muted">
                        Your message includes this page’s address, details about your browser and
                        device, and recent errors on the site.
                        <a href={resolve('/[page=privacy]', { page: 'privacy' })}>Privacy</a>
                    </p>
                    <Button type="submit" disabled={draft.sending} aria-busy={draft.sending}>
                        {draft.sending ? 'Sending…' : 'Send'}
                    </Button>
                </div>
            </form>
        {/if}
    </FloatingContainer>
</div>

<style lang="scss">
    /* over the editor's drawer on a phone, on the layer of the prompts and toasts, which come after
       it in the page and so stay on top */
    .feedback {
        position: relative;
        z-index: var(--z-tray);
    }

    .body {
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
        max-height: calc(var(--screen-height) - 6rem);
        padding: 0.9rem;
        overflow-y: auto;
        font-size: var(--fs-small);
        line-height: 1.5;
    }

    p {
        margin: 0;
    }

    .bar-room {
        flex: 1;
    }

    .muted {
        font-size: var(--fs-caption);
        color: var(--text-muted);
    }

    a {
        color: var(--accent);
    }

    .failure strong {
        font-weight: 600;
    }

    .attach {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
    }

    .problem {
        color: var(--danger-text-on-surface, var(--danger));

        &.blank {
            display: none;
        }

        a {
            display: inline-flex;
            align-items: center;
            gap: 0.3rem;

            :global(svg) {
                width: var(--fs-caption);
            }
        }
    }

    /* the way on at the right, what goes with the message beside it */
    .foot {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 1rem;

        :global(.btn) {
            flex: none;
        }
    }

    .thanks {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        font-size: var(--fs-body);
    }

    .check {
        display: flex;
        padding: 0.35rem;
        border-radius: var(--r-pill);
        background: var(--success);
        color: var(--success-text);
    }

    .number-line {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 0.2rem 0.6rem;
    }

    .number {
        font-family: var(--font-mono);
        font-size: var(--fs-body);
        user-select: all;
    }

    .actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
    }

    .filed {
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
        outline: none;
    }
</style>
