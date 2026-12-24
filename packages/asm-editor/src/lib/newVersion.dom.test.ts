/** The offer of a reload once a deploy took away code the open page had not fetched yet. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { get } from 'svelte/store'

const state = vi.hoisted(() => ({
    navigating: { to: null as null | object },
    page: { route: { id: '/projects/[project]' as string | null } },
    updated: { check: vi.fn(async () => true) }
}))
vi.mock('$app/state', () => state)

import { isPageCode, mayOfferReload, watchCodeNotFound } from './newVersion.ts'
import { toast } from '#stores/toastStore.ts'

const ORIGIN = 'https://asm-editor.specy.app/_app/immutable'
const notFetched = (file: string) =>
    `Failed to fetch dynamically imported module: ${ORIGIN}/${file}`

/** Vite's word that a file could not be fetched, and the answer about a newer version after it. */
async function fail(message: string) {
    window.dispatchEvent(
        Object.assign(new Event('vite:preloadError'), { payload: new TypeError(message) })
    )
    await Promise.resolve()
    await Promise.resolve()
}

let stop: () => void
beforeEach(() => {
    toast.closeToast()
    state.navigating.to = null
    state.page.route.id = '/projects/[project]'
    state.updated.check.mockReset().mockResolvedValue(true)
    stop = watchCodeNotFound()
})
afterEach(() => {
    stop()
    document.body.replaceChildren()
    vi.useRealTimers()
})

describe('a part of the page that could not be fetched', () => {
    it('offers a reload that stays until it is closed, once a newer version is out', async () => {
        vi.useFakeTimers()
        await fail(notFetched('chunks/B-szBMqm.js'))
        expect(get(toast)).toMatchObject({ visible: true, action: { label: 'Reload the page' } })
        vi.advanceTimersByTime(60_000)
        expect(get(toast).visible).toBe(true)
        toast.closeToast()
        expect(get(toast).visible).toBe(false)
    })

    it('offers nothing with no newer version, or when that cannot be asked', async () => {
        state.updated.check.mockResolvedValue(false)
        await fail(notFetched('chunks/B-szBMqm.js'))
        state.updated.check.mockRejectedValue(new TypeError('Failed to fetch'))
        await fail(notFetched('chunks/B-szBMqm.js'))
        expect(get(toast).visible).toBe(false)
    })

    it('leaves a page being moved to, or made ready, to SvelteKit', async () => {
        await fail(notFetched('nodes/94.BPWPLDlW.js'))
        state.navigating.to = {}
        await fail('Importing a module script failed.')
        expect(state.updated.check).not.toHaveBeenCalled()
        expect(get(toast).visible).toBe(false)
    })

    it('offers nothing in an exam session, which a reload would lose', async () => {
        state.page.route.id = '/exam/session'
        await fail(notFetched('chunks/B-szBMqm.js'))
        expect(get(toast).visible).toBe(false)
    })

    it('offers nothing beside a failure that offers the reload itself', async () => {
        const shown = document.createElement('div')
        shown.dataset.offersReload = 'true'
        document.body.append(shown)
        await fail(notFetched('chunks/B-szBMqm.js'))
        expect(get(toast).visible).toBe(false)
    })

    it('drops the button from the next toast', async () => {
        await fail(notFetched('chunks/B-szBMqm.js'))
        toast.success('Saved')
        expect(get(toast)).toMatchObject({ visible: true, action: null, duration: 3000 })
    })
})

it('knows a page’s own code and styles from a part’s', () => {
    expect(isPageCode(notFetched('nodes/94.BPWPLDlW.js'))).toBe(true)
    expect(isPageCode('Unable to preload CSS for /_app/immutable/assets/94.DjBbIINq.css')).toBe(
        true
    )
    expect(isPageCode(notFetched('chunks/B-szBMqm.js'))).toBe(false)
    expect(isPageCode('Unable to preload CSS for /_app/immutable/assets/Card.BJfhOgDb.css')).toBe(
        false
    )
    expect(isPageCode('Importing a module script failed.')).toBe(false)
})

it('is not offered in a frame, where nothing warns before typed code goes', () => {
    expect(mayOfferReload('/embed', true)).toBe(false)
    expect(mayOfferReload('/embed', false)).toBe(true)
    expect(mayOfferReload('/exam/session', false)).toBe(false)
})
