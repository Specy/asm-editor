<script lang="ts">
    /** A search box on the page only while `shown`, as the panels that hold one have it. */
    import type { SearchScope } from '#lib/search/scope.ts'
    import SearchField from '../SearchField.svelte'

    let { shown, value, scope }: { shown: boolean; value: string; scope: SearchScope } = $props()
</script>

{#if shown}
    <SearchField {value} {scope} />
{/if}
