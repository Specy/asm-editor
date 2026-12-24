/**
 * The error screens and the feedback window in each place an error can be shown: an ordinary page
 * offers the form, an exam and a frame only the code of the report, and a build that sends nothing
 * GitHub, as the site always has.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test'
import { flushSync, mount, tick, unmount } from 'svelte'

const addresses = vi.hoisted(() => ({
    COLLECTOR_ORIGIN: 'https://collector.invalid',
    FEEDBACK_ORIGIN: 'https://feedback.invalid',
    SENDS: true
}))
const page = vi.hoisted(() => ({
    route: { id: '/apps/mars' as string | null },
    url: new URL('https://asm-editor.example/apps/mars?program=secret'),
    status: 200,
    error: null
}))
vi.mock('#lib/telemetry/addresses.ts', () => addresses)
vi.mock('$app/state', () => ({ page }))
vi.mock('$app/env', () => ({ version: '1766390400000', browser: true, dev: false }))
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }))
vi.mock('$app/navigation', () => ({ beforeNavigate: () => {}, goto: async () => {} }))
vi.hoisted(() => {
    window.matchMedia = (() => ({
        matches: true,
        addEventListener() {},
        removeEventListener() {}
    })) as unknown as typeof window.matchMedia
    // jsdom has no Web Animations API, which the page's transitions use.
    Element.prototype.animate ??= function () {
        return { onfinish: null, cancel() {}, finish() {} } as unknown as Animation
    }
    Element.prototype.getAnimations ??= () => []
})

import ErrorState from '#cmp/shared/layout/ErrorState.svelte'
import FeedbackHost from './FeedbackHost.svelte'
import FeedbackWindow from './FeedbackWindow.svelte'
import { feedbackDesk, type OpenProject } from '#lib/feedback/feedbackDesk.svelte.ts'
import { getSender } from '#lib/telemetry/start.ts'
import { pageFacts } from '#lib/telemetry/page.ts'
import { makeProject, type Project } from '#lib/Project.svelte.ts'
import { projectArchiveName, projectToArchive } from '#lib/projectArchive.ts'

type Sent = { url: string; body: unknown }
let sent: Sent[] = []
let answer: () => Response
const mounted: ReturnType<typeof mount>[] = []

beforeEach(() => {
    sent = []
    answer = () => Response.json({ reference: '12345678901234' })
    addresses.SENDS = true
    page.route.id = '/apps/mars'
    vi.stubGlobal('fetch', async (url: string | URL, init?: RequestInit) => {
        sent.push({ url: String(url), body: init?.body })
        return String(url).startsWith('https://feedback')
            ? answer()
            : new Response(null, { status: 204 })
    })
})
afterEach(async () => {
    for (const app of mounted.splice(0)) await unmount(app)
    feedbackDesk.open = false
    feedbackDesk.email = ''
    feedbackDesk.openProject = null
    document.body.replaceChildren()
    vi.unstubAllGlobals()
})

function show(error: Error) {
    mounted.push(
        mount(ErrorState, { target: document.body, props: { title: "MARS didn't start", error } })
    )
    flushSync()
}
/** A Project as the editor's page offers it. */
const opened = (project: Project, facts: Record<string, string> = {}): OpenProject => ({
    project,
    facts: () => facts,
    archive: async () => ({
        name: projectArchiveName(project.name),
        bytes: await projectToArchive(project)
    })
})
const reported = () => document.querySelector('.report')?.textContent?.replace(/\s+/g, ' ').trim()
const submission = (): Record<string, unknown> => {
    const form = sent.find(({ url }) => url.startsWith('https://feedback'))?.body
    if (!(form instanceof FormData)) throw new Error('nothing was sent')
    return JSON.parse(String(form.get('submission')))
}
const field = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!
function type(element: HTMLInputElement | HTMLTextAreaElement, text: string) {
    element.value = text
    element.dispatchEvent(new Event('input', { bubbles: true }))
    flushSync()
}
async function openWindow() {
    mounted.push(mount(FeedbackWindow, { target: document.body }))
    flushSync()
    await tick()
}
async function send() {
    field<HTMLFormElement>('form').requestSubmit()
    await vi.waitFor(() => {
        flushSync()
        expect(feedbackDesk.draft?.sending).toBe(false)
        expect(feedbackDesk.draft?.number || feedbackDesk.draft?.problem).toBeTruthy()
    })
    flushSync()
}

it('reports the error shown, and offers the form about it on an ordinary page', async () => {
    show(new Error('the jar did not load'))
    await getSender(pageFacts)
    await vi.waitFor(() => expect(sent.some(({ url }) => url.endsWith('/reports'))).toBe(true))
    const report = JSON.parse(String(sent.find(({ url }) => url.endsWith('/reports'))!.body))
    //the kind of page, and nothing of the address, whose query can hold a program
    expect(report.page).toMatch(/\/apps\/mars$/)
    expect(JSON.stringify(report)).not.toContain('secret')
    expect(reported()).toBe('Still failing? Report this problem')
    expect(document.querySelector('.report a')).toBeNull()

    field<HTMLButtonElement>('.report button').click()
    await openWindow()
    expect(feedbackDesk.draft?.subject.failure?.code).toBe(report.code)
    expect(document.querySelector('.failure')?.textContent).toContain("MARS didn't start")
    type(field('textarea'), 'It stops at 40%.')
    await send()
    expect(submission()).toMatchObject({
        app: 'asm-editor',
        category: 'bug',
        title: "MARS didn't start: It stops at 40%.",
        properties: { page: '/apps/mars', errorCode: report.code }
    })
    expect(document.querySelector('.number')?.textContent).toBe('1234 5678 9012 34')
})

it('shows only the report’s code in an exam', async () => {
    page.route.id = '/exam/session'
    show(new Error('another failure'))
    await vi.waitFor(() => {
        flushSync()
        expect(reported()).toMatch(/^This error was reported\. Its code is \S{4}-\S{4}\s?\.$/)
    })
    expect(document.querySelector('.report button, .report a')).toBeNull()
})

it('offers GitHub in a build that sends nothing', () => {
    addresses.SENDS = false
    show(new Error('no jar'))
    expect(reported()).toContain('Report it on GitHub')
    const href = field<HTMLAnchorElement>('.report a').href
    expect(href).toContain('github.com/Specy/asm-editor/issues/new')
    expect(href).not.toContain('secret')
    expect(sent).toEqual([])
})

it('keeps a message that could not be sent, offers GitHub for a problem, and sends the same one again', async () => {
    feedbackDesk.write('bug')
    await openWindow()
    await send()
    expect(feedbackDesk.draft?.problem).toBe('Write your message first.')
    expect(sent).toEqual([])

    type(field('textarea'), 'The Stack panel is empty.')
    answer = () => Response.json({ error: { code: 'unavailable' } }, { status: 503 })
    await send()
    expect(field('[role="alert"]').textContent).toContain('a problem on our end')
    expect(field<HTMLAnchorElement>('[role="alert"] a').textContent).toContain('GitHub')
    const first = submission().idempotencyKey
    sent = []
    answer = () => Response.json({ reference: '12345678901234' })
    await send()
    expect(submission()).toMatchObject({ idempotencyKey: first })
})

it('does not ask for the window without a connection, and opens it once there is one', async () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    mounted.push(mount(FeedbackHost, { target: document.body }))
    feedbackDesk.write()
    flushSync()
    expect(feedbackDesk.open).toBe(false)

    online.mockReturnValue(true)
    feedbackDesk.write()
    await vi.waitFor(() => {
        flushSync()
        expect(document.querySelector('.feedback form')).not.toBeNull()
    })
    online.mockRestore()
})

it('attaches the open project only when it is ticked', async () => {
    const project = makeProject({ name: 'My secret project', language: 'MIPS', code: 'li $v0, 10' })
    feedbackDesk.offer(opened(project, { instructionSet: project.language }))
    feedbackDesk.write('bug')
    await openWindow()
    type(field('textarea'), 'The program ends early.')
    await send()
    const form = sent.at(-1)!.body as FormData
    expect(submission()).toMatchObject({ properties: { instructionSet: 'MIPS' } })
    expect(JSON.stringify(submission())).not.toContain('secret')
    expect([...form.values()].filter((value) => value instanceof File)).toHaveLength(0)

    sent = []
    feedbackDesk.write('bug')
    flushSync()
    type(field('textarea'), 'The program ends early, with the project.')
    field<HTMLButtonElement>('.attach [role="switch"]').click()
    flushSync()
    await send()
    const files = [...(sent.at(-1)!.body as FormData).values()].filter(
        (value): value is File => value instanceof File
    )
    expect(files.map((file) => file.name)).toEqual([expect.stringMatching(/\.asmproj$/)])
})

it('keeps the tick to the project it was given for', async () => {
    const first = makeProject({ name: 'First', language: 'MIPS', code: '' })
    const second = makeProject({ name: 'Second', language: 'MIPS', code: '' })
    feedbackDesk.offer(opened(first))
    feedbackDesk.write('bug')
    await openWindow()
    type(field('textarea'), 'About the first project.')
    field<HTMLButtonElement>('.attach [role="switch"]').click()
    flushSync()
    expect(field('.attach [role="switch"]').getAttribute('aria-checked')).toBe('true')

    feedbackDesk.open = false
    feedbackDesk.offer(opened(second))
    feedbackDesk.write('bug')
    flushSync()
    expect(field<HTMLTextAreaElement>('textarea').value).toBe('About the first project.')
    expect(field('.attach [role="switch"]').getAttribute('aria-checked')).toBe('false')
})

it('sends the same message again with the project attached, and the project ticked even if its page is left', async () => {
    const project = makeProject({ name: 'Mine', language: 'MIPS', code: 'nop' })
    const withdraw = feedbackDesk.offer(opened(project))
    feedbackDesk.write('bug')
    await openWindow()
    type(field('textarea'), 'It ends early here.')
    field<HTMLButtonElement>('.attach [role="switch"]').click()
    flushSync()
    answer = () => Response.json({ error: { code: 'unavailable' } }, { status: 503 })
    await send()
    const first = submission().idempotencyKey
    sent = []
    answer = () => Response.json({ reference: '12345678901234' })
    field<HTMLFormElement>('form').requestSubmit()
    //the editor is left while the message is on its way
    withdraw()
    await vi.waitFor(() => expect(feedbackDesk.draft?.number).not.toBe(''))
    expect(submission()).toMatchObject({ idempotencyKey: first })
    const files = [...(sent.at(-1)!.body as FormData).values()].filter((v) => v instanceof File)
    expect(files).toHaveLength(1)
})

it('takes the new error with an old draft, and shows a number that came while it was closed', async () => {
    const failed = (code: string) => ({ title: 'Something went wrong', message: code, code })
    feedbackDesk.report(failed('AAAA-AAAA'))
    await openWindow()
    type(field('textarea'), 'It broke while I was saving.')
    feedbackDesk.open = false
    page.url = new URL('https://asm-editor.example/projects')
    page.route.id = '/projects'
    feedbackDesk.report(failed('BBBB-BBBB'))
    flushSync()
    expect(field<HTMLTextAreaElement>('textarea').value).toBe('It broke while I was saving.')
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    const now = globalThis.fetch
    vi.stubGlobal('fetch', async (...args: Parameters<typeof fetch>) => {
        if (String(args[0]).startsWith('https://feedback')) await held
        return now(...args)
    })
    field<HTMLFormElement>('form').requestSubmit()
    feedbackDesk.open = false
    flushSync()
    release()
    await vi.waitFor(() => expect(feedbackDesk.draft?.number).not.toBe(''))
    expect(submission()).toMatchObject({
        properties: { page: '/projects', errorCode: 'BBBB-BBBB' }
    })
    feedbackDesk.report(failed('CCCC-CCCC'))
    flushSync()
    expect(document.querySelector('.number')?.textContent).toBe('1234 5678 9012 34')
    //seen, so the next one is new
    feedbackDesk.open = false
    flushSync()
    feedbackDesk.report(failed('CCCC-CCCC'))
    flushSync()
    expect(field<HTMLTextAreaElement>('textarea').value).toBe('')
})

it('does not open in an exam, and keeps its keys from the page', async () => {
    page.route.id = '/exam/session'
    feedbackDesk.write()
    expect(feedbackDesk.open).toBe(false)

    page.route.id = '/projects/[project]'
    feedbackDesk.write()
    await openWindow()
    const heard = vi.fn()
    window.addEventListener('keydown', heard)
    const press = (key: string, target: Element) =>
        target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
    press('R', field('.feedback button'))
    expect(heard).not.toHaveBeenCalled()
    const close = field<HTMLButtonElement>('.feedback button')
    const controls = [...document.querySelectorAll<HTMLElement>('.feedback button, .feedback a')]
    controls.at(-1)!.focus()
    press('Tab', controls.at(-1)!)
    expect(document.activeElement).toBe(close)
    press('Escape', close)
    expect(feedbackDesk.open).toBe(false)
    window.removeEventListener('keydown', heard)
})
