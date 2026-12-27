/**
 * Showing a manual popover in jsdom, which has no popover API, as the browsers from before it
 * (Firefox until 125, Safari until 17) have none: the element is marked shown, which `global.css`
 * draws it by there, and a Tooltip's card opens and closes without an error.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { flushSync } from 'svelte'
import { hideFromTopLayer, showInTopLayer } from './topLayer.ts'
import { TOOLTIP_DELAY, tooltip } from './tooltip.svelte.ts'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => {
    vi.runOnlyPendingTimers()
    vi.useRealTimers()
    document.body.replaceChildren()
})

describe('a manual popover', () => {
    it('is marked shown, and no longer, where the browser has no popovers', () => {
        const node = document.createElement('div')
        expect(typeof node.showPopover).toBe('undefined')
        showInTopLayer(node)
        expect(node.hasAttribute('data-popover-shown')).toBe(true)
        hideFromTopLayer(node)
        expect(node.hasAttribute('data-popover-shown')).toBe(false)
    })

    it("is the browser's own where it has them", () => {
        const node = document.createElement('div')
        node.showPopover = vi.fn()
        node.hidePopover = vi.fn()
        showInTopLayer(node)
        expect(node.showPopover).toHaveBeenCalledOnce()
        hideFromTopLayer(node)
        expect(node.hidePopover).toHaveBeenCalledOnce()
        expect(node.hasAttribute('data-popover-shown')).toBe(false)
    })

    it("opens and closes a Tooltip's card without them", () => {
        const button = document.createElement('button')
        document.body.append(button)
        const cleanup = tooltip('Zoom out')(button)
        flushSync()
        const card = document.querySelector('[role="tooltip"]')!
        expect(card.hasAttribute('data-popover-shown')).toBe(false)
        button.dispatchEvent(new MouseEvent('pointerenter'))
        vi.advanceTimersByTime(TOOLTIP_DELAY)
        flushSync()
        expect(card.hasAttribute('data-popover-shown')).toBe(true)
        button.dispatchEvent(new MouseEvent('pointerleave'))
        vi.advanceTimersByTime(1000)
        flushSync()
        expect(card.hasAttribute('data-popover-shown')).toBe(false)
        if (cleanup) cleanup()
    })
})
