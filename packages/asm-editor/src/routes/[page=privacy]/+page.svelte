<script lang="ts">
    /**
     * What the site keeps in the browser, what it sends, how long that is kept and whom to write to
     * (specy-services, decision 0074: each site keeps its own). What it says of the servers is what
     * specy-services' docs/current-state.md says: a change there, or to what the site sends
     * (lib/telemetry/names.ts), changes this page and CHANGED below. The AI assistant is left out while
     * AI_FEATURES_ENABLED (lib/Config.ts) is off: turning it on sends a program to another service,
     * which this page must then say.
     */
    import '#cmp/content/contentPages.css'
    import DefaultNavbar from '#cmp/shared/layout/DefaultNavbar.svelte'
    import Header from '#cmp/shared/layout/Header.svelte'
    import Page from '#cmp/shared/layout/Page.svelte'
    import PageMeta from '#cmp/shared/layout/PageMeta.svelte'
    import Card from '#cmp/shared/layout/Card.svelte'
    import Button from '#cmp/shared/button/Button.svelte'
    import UsageSwitch from '#cmp/feedback/UsageSwitch.svelte'
    import { feedbackDesk } from '#lib/feedback/feedbackDesk.svelte.ts'
    import { currentPolicy } from '#lib/telemetry/page.ts'
    import { onMount } from 'svelte'

    /** The day the page's words last changed. */
    const CHANGED = '28 December 2026'

    /** Whether the page stands on its own: in another site's frame it counts nothing and has no form. */
    let own = $state(true)
    onMount(() => (own = currentPolicy().form))
</script>

<DefaultNavbar />
<PageMeta
    title="Privacy - ASM Editor"
    description="What ASM Editor saves in your browser, what the site sends us and how long we keep it."
/>

<div class="content-pages">
    <Page cropped="70rem" hasNavbar contentStyle="padding: 1rem">
        <Header>Privacy</Header>
        <p class="intro">
            ASM Editor saves your projects and settings in your browser. We receive error reports,
            usage counts when enabled and any messages you send us.
        </p>
        <div class="privacy">
            {#if own}
                <Card element="section" aria-label="Usage counts">
                    <div class="switch"><UsageSwitch id="privacy-usage" /></div>
                </Card>
            {/if}

            <section>
                <h2>What stays in your browser</h2>
                <p>
                    Your projects, settings and exam answers are saved in this browser. A share,
                    embed or exam link contains the program or exam. Anyone with the link can read
                    it.
                </p>
            </section>
            <section>
                <h2>What goes to other services</h2>
                <p>
                    When you compile C or C++, the site sends your source code to Compiler Explorer
                    (godbolt.org). The MARS and RARS pages load software from Leaning Technologies.
                    Both services see your IP address.
                </p>
            </section>
            <section>
                <h2>Usage counts</h2>
                <p>
                    Usage counts show us how people use the site. They record which pages you open,
                    how long you stay and what you do, such as building or running a program. Each
                    count also includes the country you connect from and basic details about your
                    device. The counts never include your code, file names or what you type in a
                    search. We don’t count anything in exams or embedded editors. We can’t identify
                    you or tell when you return. We keep each count for up to 3 months, and we keep
                    daily totals longer. Turn off “Send usage counts” above to stop them.
                </p>
            </section>
            <section>
                <h2>Error reports</h2>
                <p>
                    When something goes wrong on the site, it sends us an error report, even if
                    usage counts are off. The report describes what went wrong and what you did just
                    before it happened. It also includes the country you connect from and basic
                    details about your browser and device. The site also sends reports from exams
                    and embedded editors. Mistakes in your own program are not sent. The site tries
                    to remove personal details such as email addresses before sending. We keep each
                    report for up to 3 months. We also keep a short summary for up to 13 months
                    after the error last happened.
                </p>
            </section>
            <section>
                <h2>Messages you send</h2>
                <p>
                    We receive what you write, the page you wrote from, basic details about your
                    browser and device and recent errors on the site. Your open project is sent only
                    if you choose to attach it. Your email address is optional. If you include it,
                    we use it only to reply. We keep your message for up to 12 months after we
                    finish with it. If it stays open, we keep it for up to 24 months after the last
                    activity. Any attached project is kept and deleted with the message.
                </p>
            </section>
            <section>
                <h2>Who handles your data</h2>
                <p>
                    Specy is the online name of Enrico Menichelli, who runs ASM Editor from Italy
                    and is responsible for your data. Cloudflare, a US company, hosts the site and
                    this data. Cloudflare sees your IP address to deliver the site, but Specy
                    doesn’t keep it. Messages and error reports are stored in the EU, but Cloudflare
                    may process data and store usage counts outside the EU. Zoho stores our email
                    correspondence in the EU. Deleted data can stay in recovery copies for up to 30
                    days.
                </p>
            </section>
            <section>
                <h2>Your rights</h2>
                <p>
                    Our legal basis for using this data is our legitimate interest in understanding
                    how the site is used, fixing problems and replying to you. You can write to <a
                        href="mailto:privacy@specy.app">privacy@specy.app</a
                    > to get a copy of your data, have it corrected or deleted, or object to its use.
                    Include your message number if you have it. You can also complain to your data protection
                    authority. In Italy, that’s the Garante per la protezione dei dati personali.
                </p>
            </section>
            <p class="changed">Last changed on {CHANGED}.</p>
            {#if own}
                <div>
                    <Button kind="secondary" onClick={() => feedbackDesk.write()}
                        >Write to us</Button
                    >
                </div>
            {/if}
        </div>
    </Page>
</div>

<style>
    .privacy {
        display: flex;
        flex-direction: column;
        gap: 1.6rem;
        max-width: 70ch;
    }

    /* the editor's Setting at a page's size, with a Card's room round it */
    .switch {
        padding: 0.7rem 0.4rem;
        --fs-small: var(--fs-body);
        --fs-caption: 0.85rem;
    }

    .privacy h2 {
        margin: 0 0 0.4rem;
        font-size: var(--fs-h3);
    }

    .privacy section p {
        margin: 0;
        font-size: var(--fs-prose);
        line-height: 1.6;
    }

    .privacy a {
        color: var(--accent);
        text-decoration: underline;
    }

    .changed {
        margin: 0;
        color: var(--text-muted);
    }
</style>
