<script lang="ts">
    /**
     * The switch over the usage counts, in the editor's Settings and on the Privacy page
     * (lib/telemetry/usage.svelte.ts): on until the person turns it off, and kept in this browser.
     * Both read one setting, so each shows what the other set.
     */
    import { onMount } from 'svelte'
    import Switch from '#cmp/shared/input/Switch.svelte'
    import { usageSetting } from '#lib/telemetry/usage.svelte.ts'

    let { id }: { id: string } = $props()

    onMount(() => usageSetting.start())
</script>

<div class="usage">
    <div>
        <span class="name" {id}>Send usage counts</span>
        <p id="{id}-what">
            Usage counts show us how people use the site without identifying you. Turn this off to
            stop the counts. The site sends error reports either way.
        </p>
        {#if usageSetting.unsaved}
            <p role="status">
                Your browser couldn’t save your choice. It applies only until you close this page.
            </p>
        {/if}
    </div>
    <Switch
        checked={usageSetting.on}
        aria-labelledby={id}
        aria-describedby="{id}-what"
        onChange={(on) => usageSetting.set(on)}
    />
</div>

<style>
    /* a Setting's row, its name over the sentences that say what it stops */
    .usage {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
        padding: 0.3rem 0.6rem;
        font-size: var(--fs-small);
    }

    p {
        margin: 0.25rem 0 0;
        font-size: var(--fs-caption);
        line-height: 1.45;
        color: var(--text-muted);
    }
</style>
