import { describe, expect, it } from 'vite-plus/test'
import { EventName, EventWord } from '@specy/specy-client/events'
import { AVAILABLE_LANGUAGES } from '../Project.svelte.ts'
import { serverOrigins } from './addresses.ts'
import { DETAIL_MAX, detailWord, EVENT_NAMES, lectureWord } from './names.ts'
import { pagePolicy } from './pagePolicy.ts'
import { screenOf } from './screens.ts'
import { ScreenTime } from './screenTime.ts'

describe('names', () => {
    it('are all of the shape the Collector takes, each once', () => {
        for (const name of EVENT_NAMES) expect(EventName.safeParse(name).success, name).toBe(true)
        expect(new Set(EVENT_NAMES).size).toBe(EVENT_NAMES.length)
    })

    it('says every instruction set, lecture and long name as a word the Collector takes', () => {
        const words = [...AVAILABLE_LANGUAGES, 'Hello, World! (v2)', 'a-word-'.repeat(20)]
        for (const text of words) {
            const word = detailWord(text)
            expect(EventWord.safeParse(word).success, text).toBe(true)
            expect(word!.length).toBeLessThanOrEqual(DETAIL_MAX)
        }
        expect(detailWord('RISC-V')).toBe('risc-v')
        expect(detailWord('…')).toBeUndefined()
    })
})

it('tells every lecture from every other, though many share a name between courses', () => {
    const lectures = Object.keys(import.meta.glob('/src/content/*/*/*/meta.json')).map((file) => {
        const [, , , course, , lecture] = file.split('/')
        return lectureWord(course, lecture)
    })
    expect(lectures.length).toBeGreaterThan(200)
    expect(new Set(lectures).size).toBe(lectures.length)
    for (const word of lectures) expect(EventWord.safeParse(word).success, word).toBe(true)
})

describe('addresses', () => {
    const collector = 'https://collector.specy.app'
    const feedback = 'https://feedback.specy.app'

    it('are both or neither, each an exact origin over https or on this machine', () => {
        expect(serverOrigins({})).toEqual({ collector: '', feedback: '' })
        expect(
            serverOrigins({ PUBLIC_COLLECTOR_ORIGIN: collector, PUBLIC_FEEDBACK_ORIGIN: feedback })
        ).toEqual({ collector, feedback })
        expect(
            serverOrigins({
                PUBLIC_COLLECTOR_ORIGIN: 'http://collector.specy.localhost:8705',
                PUBLIC_FEEDBACK_ORIGIN: 'http://feedback.specy.localhost:8707'
            }).collector
        ).toBe('http://collector.specy.localhost:8705')
        expect(() => serverOrigins({ PUBLIC_COLLECTOR_ORIGIN: collector })).toThrow('together')
        for (const wrong of ['collector.specy.app', 'http://collector.specy.app', `${collector}/x`])
            expect(() =>
                serverOrigins({ PUBLIC_COLLECTOR_ORIGIN: wrong, PUBLIC_FEEDBACK_ORIGIN: feedback })
            ).toThrow('PUBLIC_COLLECTOR_ORIGIN')
    })
})

describe('what a page may send', () => {
    it('is errors alone in an exam and in any frame, and everything elsewhere', () => {
        const errorsOnly = { counts: false, form: false }
        const everything = { counts: true, form: true }
        expect(pagePolicy('/exam/session', false)).toEqual(errorsOnly)
        expect(pagePolicy('/embed', true)).toEqual(errorsOnly)
        expect(pagePolicy('/projects/[project]', true)).toEqual(errorsOnly)
        for (const route of ['/', '/embed', '/exam', '/projects/[project]', null])
            expect(pagePolicy(route, false), String(route)).toEqual(everything)
    })
})

describe('screens', () => {
    it('are the words of the route, never a part of the address', () => {
        expect(screenOf('/')).toBe('home')
        expect(screenOf('/projects/[project]')).toBe('editor')
        expect(screenOf('/documentation/m68k/instruction/[instructionName]')).toBe(
            'documentation.m68k.instruction'
        )
        expect(screenOf('/learn/courses/[courseId]/[moduleId]/[lectureId]')).toBe('lecture')
        expect(screenOf(null)).toBe('error')
    })

    it('of every page are words the Collector takes', () => {
        const pages = Object.keys(import.meta.glob('/src/routes/**/+page.svelte')).map(
            (file) => file.replace('/src/routes', '').replace('/+page.svelte', '') || '/'
        )
        expect(pages.length).toBeGreaterThan(50)
        for (const route of pages)
            expect(EventWord.safeParse(screenOf(route)).success, route).toBe(true)
    })

    it('never count an exam, whichever page comes before and after it', () => {
        const sent: unknown[] = []
        let now = 0
        const page = Object.assign(new EventTarget(), { visibilityState: 'visible' })
        const time = new ScreenTime(
            (name, extra) => void sent.push([name, extra?.screen]),
            page,
            () => now
        )
        time.start()
        time.reached('exam')
        now = 5000
        time.reached('exam.session', false)
        now = 3_600_000
        page.visibilityState = 'hidden'
        page.dispatchEvent(new Event('visibilitychange'))
        page.visibilityState = 'visible'
        page.dispatchEvent(new Event('visibilitychange'))
        now = 3_700_000
        time.reached('home')
        expect(sent).toEqual([
            ['screen.view', 'exam'],
            ['screen.leave', 'exam'],
            ['screen.view', 'home']
        ])
    })

    it('count the time a page is in sight, on the screen that was left', () => {
        const sent: unknown[] = []
        let now = 0
        const page = Object.assign(new EventTarget(), { visibilityState: 'visible' })
        const time = new ScreenTime(
            (name, extra) => void sent.push([name, extra?.screen, extra?.value]),
            page,
            () => now
        )
        const show = (state: string) => {
            page.visibilityState = state
            page.dispatchEvent(new Event('visibilitychange'))
        }
        time.start()
        time.reached('editor')
        now = 4000
        show('hidden')
        now = 90_000
        show('visible')
        now = 91_000
        time.reached('home')
        expect(sent).toEqual([
            ['screen.view', 'editor', undefined],
            ['screen.leave', 'editor', 4000],
            ['screen.leave', 'editor', 1000],
            ['screen.view', 'home', undefined]
        ])
    })
})
