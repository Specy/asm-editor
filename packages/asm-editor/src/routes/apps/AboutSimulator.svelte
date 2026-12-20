<script lang="ts">
    /**
     * What the MARS and RARS pages say under their simulator, which fills the screen above it: what
     * the simulator is, how it runs here, and where the editor's own MIPS or RISC-V and their
     * documentation and course are. It is the text a search engine reads on a page whose app is
     * drawn in a canvas, and a reader finds it by scrolling past the app.
     */
    import type { Snippet } from 'svelte'

    interface Props {
        /** The section's heading. */
        title: string
        children: Snippet
    }

    let { title, children }: Props = $props()
</script>

<section class="about" aria-labelledby="about-simulator">
    <h2 id="about-simulator">{title}</h2>
    {@render children()}
</section>

<style>
    .about {
        display: flex;
        flex-direction: column;
        gap: 0.8rem;
        width: 100%;
        max-width: 70ch;
        margin: 0 auto;
        padding: 3rem 1rem 4rem;
        font-size: var(--fs-prose);
        line-height: 1.65;
    }
    h2 {
        margin: 0 0 0.4rem;
        font-size: var(--fs-h2);
        line-height: 1.2;
    }
    .about :global(p) {
        margin: 0;
    }
    .about :global(a) {
        color: var(--accent);
        text-decoration: underline;
        text-underline-offset: 0.18em;
        text-decoration-thickness: 1px;
    }
    .about :global(code) {
        font-family: var(--font-mono);
        font-size: 0.9em;
    }
</style>
