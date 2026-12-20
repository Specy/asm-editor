<script lang="ts">
    import { onMount } from 'svelte'
    import DefaultNavbar from '#cmp/shared/layout/DefaultNavbar.svelte'
    import Page from '#cmp/shared/layout/Page.svelte'
    import { isClipboardReadSupported } from '../appsUtils'
    import ErrorState from '#cmp/shared/layout/ErrorState.svelte'
    import PageMeta from '#cmp/shared/layout/PageMeta.svelte'
    import { withSiteName } from '#lib/seo.ts'
    import { resolve } from '$app/paths'
    import AboutSimulator from '../AboutSimulator.svelte'

    type CheerpJWindow = Window &
        typeof globalThis & {
            cheerpjInit(options: {
                version: number
                clipboardMode: 'permission' | 'system'
            }): Promise<void>
        }
    type LoadedCheerpJWindow = CheerpJWindow & {
        cheerpjRunJar(jarUrl: string): void
        cheerpjCreateDisplay(width?: number, height?: number, container?: HTMLElement): void
    }

    let CHEERP = $state<null | {
        cheerpjRunJar: (jarUrl: string) => void
        cheerpjCreateDisplay: (width?: number, height?: number, container?: HTMLElement) => void
    }>(null)
    /** Why CheerpJ did not load or start, said in place of the empty page it would leave. */
    let failure = $state<unknown>(undefined)
    onMount(() => {
        async function onload() {
            const clipboardSupported = await isClipboardReadSupported()
            const cheerpJWindow = window as CheerpJWindow
            if (!('cheerpjRunJar' in cheerpJWindow)) {
                await cheerpJWindow.cheerpjInit({
                    version: 11,
                    clipboardMode: clipboardSupported ? 'permission' : 'system'
                })
            }
            const loadedCheerpJWindow = cheerpJWindow as LoadedCheerpJWindow
            CHEERP = {
                cheerpjRunJar: loadedCheerpJWindow.cheerpjRunJar,
                cheerpjCreateDisplay: loadedCheerpJWindow.cheerpjCreateDisplay
            }
        }

        //a CheerpJ that fails to load or start would otherwise leave the page empty without a word
        function fail(error: unknown) {
            console.error(error)
            failure = error
        }
        function start() {
            onload().catch(fail)
        }

        if ('cheerpjInit' in window) {
            start()
        } else {
            const script = document.createElement('script')
            script.src = 'https://cjrtnc.leaningtech.com/5.0/loader.js'
            script.async = true
            document.head.appendChild(script)
            script.onload = start
            script.onerror = () => fail(new Error(`Could not load ${script.src}`))
        }
    })

    let wrapper = $state<HTMLElement | null>(null)

    $effect(() => {
        if (CHEERP && wrapper) {
            CHEERP.cheerpjCreateDisplay(-1, -1, wrapper)
            CHEERP.cheerpjRunJar('/app/native-apps/mars.jar')
        }
    })
</script>

<PageMeta
    title={withSiteName('MARS MIPS simulator online, no Java install')}
    description="Run the MARS 4.5 MIPS simulator in your browser, with no Java to install. Write MIPS assembly, assemble it, and run it or step through it one instruction at a time."
/>

<DefaultNavbar />

<Page hasNavbar>
    <h1 class="visually-hidden">MARS MIPS simulator</h1>
    <!-- MARS fills the screen under the navbar as it always has; what it is comes after it,
         for the reader who scrolls on and for the crawler, which sees no text in its canvas -->
    <div class="app">
        {#if failure !== undefined}
            <ErrorState title="MARS didn't start" error={failure} reload>
                MARS is a Java program, run in the browser by CheerpJ, which could not be downloaded
                or started. Check the connection and reload the page.
            </ErrorState>
        {:else}
            <div bind:this={wrapper} class="wrapper"></div>
        {/if}
    </div>
    <AboutSimulator title="About MARS">
        <p>
            MARS, the MIPS Assembler and Runtime Simulator, is a Java program for writing,
            assembling and running MIPS assembly. This page runs MARS 4.5, the desktop program, in
            your browser through CheerpJ, a Java virtual machine for the web, so you don't need to
            install Java or download MARS. The first visit downloads CheerpJ and MARS, which can
            take a moment.
        </p>
        <p>
            Write your program in the Edit tab, assemble it, then run it or step through it one
            instruction at a time in the Execute tab while you watch the registers and memory.
            Programs print and read through syscalls: put the service number in <code>$v0</code>,
            then run <code>syscall</code>.
        </p>
        <p>
            ASM Editor runs MIPS too, with the MARS simulator compiled to JavaScript, so it takes
            the same instructions, directives and syscalls. It adds highlights of what each
            instruction changed, a view of the stack and the call stack, Testcases, and C and C++
            compiled to MIPS. <a href={resolve('/projects/create')}>Create a MIPS project</a> to try it.
        </p>
        <p>
            To learn MIPS from the start, follow the
            <a href={resolve('/learn/courses/[courseId]', { courseId: 'mips' })}>MIPS course</a>.
            The <a href={resolve('/documentation/mips')}>MIPS documentation</a> has a page for every
            instruction, with an example to run, and lists the
            <a href={resolve('/documentation/mips/syscall')}>syscalls</a> and
            <a href={resolve('/documentation/mips/registers')}>registers</a>.
        </p>
    </AboutSimulator>
</Page>

<style>
    .app {
        display: flex;
        flex-direction: column;
        height: calc(var(--screen-height) - var(--navbar-height));
    }
    .wrapper {
        display: flex;
        flex: 1;
    }
</style>
