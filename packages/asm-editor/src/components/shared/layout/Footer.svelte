<script lang="ts">
    import { SPECY_LOGO_SRCSET } from '#lib/images/logos.ts'
    import FaGithub from '~icons/fa-brands/github'
    import FaCopyright from '~icons/fa-solid/copyright'
    import Icon from './Icon.svelte'
    import { toast } from '#stores/toastStore.ts'
    import { page } from '$app/state'
    import { hexStrip } from '#cmp/specific/landing/landing.ts'
    import FaDonate from '~icons/fa-solid/heart'
    import { resolve } from '$app/paths'
    import { tooltip } from '#cmp/shared/floating/tooltip.svelte.ts'
    import { feedbackDesk } from '#lib/feedback/feedbackDesk.svelte.ts'
    import { SENDS } from '#lib/telemetry/addresses.ts'
    import { currentPolicy } from '#lib/telemetry/page.ts'
    import { onMount } from 'svelte'
    interface Props {
        pages?: RegExp[]
    }

    let { pages = [] }: Props = $props()
    /** Whether this page has the form: known in the browser only, where it may be in a frame. */
    let writes = $state(SENDS)
    onMount(() => (writes = SENDS && currentPolicy().form))
    /** More rows than the tallest footer, a phone's, has room for; the rest are cut off. */
    const HEX_ROWS = Array.from({ length: 12 }, (_, i) => 7 + i)
</script>

{#if pages.some((p) => page.url.pathname.match(p))}
    <footer class="footer">
        <!-- the page dissolving into bytes: rows of hex, like a memory view, fading in from the
             top of the footer and running down behind it to its bottom edge -->
        <div class="footer-hex" aria-hidden="true">
            {#each HEX_ROWS as row (row)}
                <div>
                    {#each hexStrip(row) as segment, i (i)}{#if segment.hot}<b>{segment.text}</b
                            >{:else}{segment.text}{/if}{/each}
                </div>
            {/each}
        </div>
        <div class="footer-inner">
            <div class="footer-justify">
                <a
                    class="logo-wrapper"
                    href="https://specy.app"
                    {@attach tooltip('View my other websites')}
                >
                    <div class="logo-content">
                        <img
                            src="/images/logo.png"
                            srcset={SPECY_LOGO_SRCSET}
                            sizes="32px"
                            alt="logo"
                            class="logo"
                        />
                        <div>Specy</div>
                    </div>
                </a>
                <div class="text-links">
                    <a href={resolve('/changelog')}>Changelog</a>
                    {#if writes}
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            onclick={() => feedbackDesk.write()}>Write to us</button
                        >
                    {/if}
                    {#if SENDS}
                        <a href={resolve('/[page=privacy]', { page: 'privacy' })}>Privacy</a>
                    {/if}
                </div>
                <div class="icon-wrapper">
                    <a
                        class="icon"
                        href={resolve('/donate')}
                        {@attach tooltip('Donate and support me')}
                        aria-label="Donate"
                    >
                        <Icon size="h2">
                            <FaDonate />
                        </Icon>
                    </a>
                    <button
                        type="button"
                        class="icon"
                        aria-label="Copyright"
                        onclick={() => {
                            toast.custom(
                                'Copyright',
                                `© ${new Date().getFullYear()} Specy. All rights reserved.`,
                                4000
                            )
                        }}
                    >
                        <Icon size="h2">
                            <FaCopyright />
                        </Icon>
                    </button>
                    <a
                        class="icon"
                        href="https://github.com/Specy/asm-editor"
                        target="_blank"
                        rel="noreferrer"
                        {@attach tooltip('Visit on github')}
                        aria-label="GitHub"
                    >
                        <Icon size="h2">
                            <FaGithub />
                        </Icon>
                    </a>
                </div>
            </div>
        </div>
    </footer>
{/if}

<style lang="scss">
    .logo-content {
        display: flex;
        align-items: center;
        > .logo {
            width: 2rem;
            height: 2rem;
            margin-right: 0.5rem;
        }
        > div {
            font-size: var(--fs-body);
        }
    }
    a {
        color: var(--primary-text);
        transition: color var(--dur-fast) ease-in-out;
    }
    a:hover {
        color: var(--accent);
    }

    .text-links {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.3rem 1.25rem;

        /* opens the window to write in, drawn as the links beside it */
        button {
            padding: 0;
            border: none;
            font: inherit;
            color: var(--primary-text);
            background: none;
            cursor: pointer;
            transition: color var(--dur-fast) ease-in-out;

            &:hover {
                color: var(--accent);
            }
        }
    }

    .icon-wrapper {
        display: flex;
        flex-direction: row;
        align-items: center;
        > .icon {
            display: flex;
            align-items: center;
            color: var(--primary-text);
            margin-left: 1rem;
            cursor: pointer;
            transition: transform var(--dur-base);
            &:hover {
                transform: rotate(25deg) scale(1.1);
            }
        }
        /* Copyright, which shows a toast, drawn as the two links beside it */
        > button.icon {
            padding: 0;
            border: none;
            background: none;
            font: inherit;
        }
    }
    .footer {
        position: relative;
        margin-top: auto;
        width: 100%;
        background-color: var(--primary);
    }

    /* the rows of bytes are wider than any screen, so they sit out of the flow, or they would
       widen the whole page to their own width */
    .footer-hex {
        position: absolute;
        inset: 0;
        overflow: hidden;
        white-space: pre;
        font-family: var(--font-mono);
        font-size: var(--fs-prose);
        line-height: 1.3;
        letter-spacing: 0.08em;
        color: color-mix(in srgb, var(--background-text) 9%, transparent);
        user-select: none;
        pointer-events: none;
        /* nothing at the top, building slowly to whole at the bottom, and long gone at the sides */
        mask-image:
            linear-gradient(
                transparent,
                rgb(0 0 0 / 0.08) 35%,
                rgb(0 0 0 / 0.3) 65%,
                rgb(0 0 0 / 0.65) 90%,
                #000
            ),
            linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent);
        mask-composite: intersect;

        b {
            font-weight: 400;
            color: color-mix(in srgb, var(--accent) 30%, transparent);
        }
    }

    .footer-justify {
        display: flex;

        justify-content: space-between;
        align-items: center;
    }
    /* over the bytes, with room above for them to fade in */
    .footer-inner {
        position: relative;
        color: var(--primary-text);
        justify-content: center;
        padding: 3rem 1.5rem 1.2rem;
        display: flex;
        z-index: 2;
        flex-direction: column;
    }
    @media (max-width: 480px) {
        .footer-justify {
            flex-wrap: wrap;
            gap: 0.5rem;
        }
        .footer-inner {
            padding: 3rem 1rem 1rem;
        }
    }
</style>
