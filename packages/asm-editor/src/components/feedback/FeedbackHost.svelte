<script lang="ts">
    /**
     * Holds the site's one feedback window (FeedbackWindow.svelte) in the root layout, fetched the
     * first time it is asked for, so that a page nobody writes from carries none of it.
     */
    import type { Component } from 'svelte'
    import { feedbackDesk } from '#lib/feedback/feedbackDesk.svelte.ts'
    import { SENDS } from '#lib/telemetry/addresses.ts'
    import { toast } from '#stores/toastStore.ts'

    let Window = $state.raw<Component | null>(null)
    let asked = false

    $effect(() => {
        if (!SENDS || !feedbackDesk.open || asked) return
        asked = true
        import('./FeedbackWindow.svelte').then(
            (module) => (Window = module.default),
            () => {
                //no connection: the next press asks again
                asked = false
                feedbackDesk.open = false
                toast.error('The form didn’t load. Check your connection and try again.')
            }
        )
    })
</script>

{#if Window}<Window />{/if}
