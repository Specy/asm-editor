<script lang="ts">
    import '../global.css'
    import ErrorLogger from '#cmp/shared/providers/LoggerProvider.svelte'
    import PageTransition from '#cmp/shared/providers/PageTransition.svelte'
    import { page } from '$app/state'
    import ThemeProvider from '#cmp/shared/providers/ThemeProvider.svelte'
    import PromptProvider from '#cmp/shared/providers/PromptProvider.svelte'
    import SearchPalette from '#cmp/search/SearchPalette.svelte'
    import { searchPalette } from '#cmp/search/paletteState.svelte.ts'
    import { SITE_SCOPE } from '#lib/search/scope.ts'
    import Footer from '#cmp/shared/layout/Footer.svelte'
    import { onMount } from 'svelte'
    import { ScopedTheme, ThemeStore } from '#stores/themeStore.svelte.ts'
    import { afterNavigate, beforeNavigate } from '$app/navigation'
    import { browser } from '$app/env'
    import FeedbackHost from '#cmp/feedback/FeedbackHost.svelte'
    import { emit, onSight } from '#lib/telemetry/emit.ts'
    import { currentPolicy, pageFacts } from '#lib/telemetry/page.ts'
    import { ScreenTime } from '#lib/telemetry/screenTime.ts'
    import { flushCounts, hearEarly, startWhenIdle } from '#lib/telemetry/start.ts'
    import { watchCodeNotFound } from '#lib/newVersion.ts'
    import { navigationStore } from '#stores/navigationStore.ts'
    import { toAbsoluteUrl } from '#lib/seo.ts'
    import { twinPathname } from '#lib/twins/urls.ts'

    interface Props {
        children?: import('svelte').Snippet
    }

    let { children }: Props = $props()
    let metaTheme: HTMLMetaElement | null = $state(null)

    // Emitted once here rather than in each of the ~40 pages that write their own
    // head block: both values derive from the URL, so a page has nothing to add. The
    // exception is a page that duplicates another, such as an instruction's other
    // spelling, which names the page it duplicates as `canonicalPath`.
    let canonicalUrl = $derived(toAbsoluteUrl(page.data.canonicalPath ?? page.url.pathname))
    // The page's Markdown twin, for an agent that fetched the HTML (ADR 0077). An error page has none.
    let twinUrl = $derived.by(() => {
        if (page.error) return undefined
        const twin = twinPathname(page.url.pathname)
        return twin ? toAbsoluteUrl(twin) : undefined
    })
    let socialImage = $derived(
        page.data.socialImage ?? {
            src: '/images/ASM-editor.webp',
            alt: 'The ASM Editor assembly Workbench'
        }
    )

    onMount(() => {
        // The service worker is registered automatically by SvelteKit from
        // src/service-worker/index.ts — no manual registration needed here.
        metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    })
    //code a deploy took away while the page was open: a reload is offered
    onMount(watchCodeNotFound)
    beforeNavigate((p) => {
        if (p.shallow && p.type === 'goto') return
        if (!p.to || !p.from) return

        navigationStore.navigatingTo(p.to.url.pathname, p.from.url.pathname, p.to.url.searchParams)
    })

    //what the site sends, how it is used and its errors (lib/telemetry): nothing, in a build given no
    //addresses, and errors alone in an exam or a frame
    if (browser) {
        hearEarly()
        onSight(() => ({ screen: pageFacts.screen(), counts: currentPolicy().counts }))
    }
    const screenTime = browser ? new ScreenTime(emit, document) : null
    onMount(() => {
        const stopTime = screenTime?.start()
        const stopWaiting = startWhenIdle(pageFacts)
        const installed = () => emit('app.installed')
        window.addEventListener('appinstalled', installed)
        return () => {
            stopTime?.()
            stopWaiting()
            window.removeEventListener('appinstalled', installed)
        }
    })
    afterNavigate((navigation) => {
        //a step within a page, as a change of its query, is not another page, nor is a shared Project
        //given its own address as it is saved
        const { from, to } = navigation
        const samePage =
            navigation.type !== 'enter' &&
            (from?.url.pathname === to?.url.pathname ||
                (from?.route.id === '/projects/[project]' && to?.route.id === from.route.id))
        if (samePage) return
        const { counts } = currentPolicy()
        screenTime?.reached(pageFacts.screen(), counts)
        if (!counts) flushCounts()
    })

    const color = ThemeStore.theme.secondary

    $effect(() => {
        if (metaTheme) {
            //a subtree showing a language's colours dresses the browser chrome too: the tag lives
            //in this head, so it is the one part of that theme the subtree cannot write itself
            metaTheme.content = ScopedTheme.theme?.theme.secondary.color ?? color.color
        }
    })
</script>

<svelte:head>
    <link rel="canonical" href={canonicalUrl} />
    {#if twinUrl}
        <link rel="alternate" type="text/markdown" href={twinUrl} />
    {/if}
    <meta property="og:url" content={canonicalUrl} />
    <meta property="og:site_name" content="ASM Editor" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta property="og:image" content={toAbsoluteUrl(socialImage.src)} />
    <meta property="og:image:alt" content={socialImage.alt} />
    <meta name="twitter:image" content={toAbsoluteUrl(socialImage.src)} />
    <meta name="twitter:image:alt" content={socialImage.alt} />
</svelte:head>

<ThemeProvider>
    <ErrorLogger>
        <PromptProvider>
            <PageTransition refresh={page.url.pathname} />
            {@render children?.()}
            <!-- the navbar's search, mounted here, outside the navbar, whose backdrop filter would
                 hold a fixed palette inside it; only on pages with the navbar, so it never takes
                 Ctrl+K from the editor -->
            {#if searchPalette.navbars > 0}
                <SearchPalette
                    site
                    scope={SITE_SCOPE}
                    placeholder="Search the documentation and the courses"
                />
            {/if}

            <!-- fix this -->
            <Footer
                pages={[
                    /^\/projects$/,
                    /^\/projects\/create$/,
                    /^\/learn\/courses$/,
                    /^\\$/,
                    /^\/$/,
                    /^\/donate$/,
                    /^\/changelog$/,
                    /^\/documentation$/
                ]}
            />
            <!-- the window a person writes to the makers in, opened from anywhere on the site -->
            <FeedbackHost />
        </PromptProvider>
    </ErrorLogger>
</ThemeProvider>
