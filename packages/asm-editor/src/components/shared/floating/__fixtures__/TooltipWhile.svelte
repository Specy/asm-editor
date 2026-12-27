<script lang="ts">
    /** A button with a Tooltip, on the page only while `shown`. */
    import { tooltip } from '../tooltip.svelte.ts'

    let { shown }: { shown: boolean } = $props()
</script>

{#if shown}
    <button type="button" {@attach tooltip('Zoom out')}>−</button>
{/if}
