/**
 * An error met while moving between pages, as a page whose files could not be fetched, which SvelteKit
 * catches and shows as the error page (routes/+error.svelte). It is kept for that page, whose notice
 * reports it with the page's code to quote; an address that leads nowhere is no fault of the site's.
 */
import type { HandleClientError } from '@sveltejs/kit/hooks'
import { failedWith } from '#lib/telemetry/failure.ts'

export const handleError: HandleClientError = ({ kind, error }) => {
    if (kind !== 'unknown') return
    console.error(error)
    failedWith(error)
}
