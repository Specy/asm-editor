<script lang="ts">
    import { page } from '$app/state'
    import { resolve } from '$app/paths'
    import ButtonLink from '#cmp/shared/button/ButtonLink.svelte'
    import DefaultNavbar from '#cmp/shared/layout/DefaultNavbar.svelte'
    import ErrorState from '#cmp/shared/layout/ErrorState.svelte'
    import Page from '#cmp/shared/layout/Page.svelte'
    import { takeFailure } from '#lib/telemetry/failure.ts'

    //a missing page is the reader's link or typing; anything else is the site's own failure
    const missing = $derived(page.status === 404)
</script>

<svelte:head>
    <title>{missing ? 'Page not found' : 'Something went wrong'} - ASM Editor</title>
</svelte:head>

<DefaultNavbar />
<Page hasNavbar fillsScreen>
    {#if missing}
        <ErrorState code="404" title="This page doesn't exist" pageTitle>
            Nothing is at <code>{page.url.pathname}</code>. The link may be out of date, or the
            address mistyped.
            {#snippet actions()}
                <ButtonLink href={resolve('/')}>Home</ButtonLink>
                <ButtonLink href={resolve('/projects')} kind="secondary">Your projects</ButtonLink>
                <ButtonLink href={resolve('/documentation')} kind="secondary">
                    Documentation
                </ButtonLink>
            {/snippet}
        </ErrorState>
    {:else}
        <!-- another failure met from here keeps this page, and is an error of its own -->
        {#key page.error}
            {@const cause = takeFailure()}
            <ErrorState
                code={String(page.status)}
                title="Something went wrong"
                pageTitle
                error={page.error?.message}
                {cause}
                reload
            >
                This page failed to load. Reloading it usually fixes that.
                {#snippet actions()}
                    <ButtonLink href={resolve('/')} kind="secondary">Home</ButtonLink>
                {/snippet}
            </ErrorState>
        {/key}
    {/if}
</Page>
