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
    const CHANGED = '22 December 2026'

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
                    Your projects, their files and your settings are saved in this browser. If you
                    link a project to a file on your computer, it’s also saved in that file. While
                    you take an exam, your answers are saved in this browser too. A share, embed or
                    exam link contains the program or exam itself, and anyone who receives the link
                    can read it.
                </p>
            </section>
            <section>
                <h2>What goes to other services</h2>
                <p>
                    When you compile C or C++, the site sends your source code to Compiler Explorer
                    (godbolt.org). On the MARS and RARS pages, the site loads CheerpJ from its
                    maker, Leaning Technologies, to run them in your browser. Both services see your
                    IP address.
                </p>
            </section>
            <section>
                <h2>Usage counts</h2>
                <p>
                    Usage counts show which pages you open and for how long, and what you do in the
                    editor, such as building or running a program, with its instruction set. Each
                    count also includes whether your screen is wide or tall, whether you use touch
                    or a mouse and whether the site is installed as an app. The counts never include
                    your code, a file’s name or what you type in a search. A random number links the
                    counts from a single visit. We store it with the counts on the server. It’s
                    never saved on your device, and it changes with every visit, so we can’t
                    recognize you when you return. We keep the counts for 3 months and daily totals
                    for longer. We don’t count anything in an exam or in an editor embedded in
                    another site.
                </p>
            </section>
            <section>
                <h2>Error reports</h2>
                <p>
                    When something goes wrong with the site, it sends us an error report. The report
                    includes the error, the type of page it happened on, your browser and operating
                    system, and the last few things you did before the error. It also says whether
                    your screen is wide or tall, whether you use touch or a mouse, whether the site
                    is installed as an app and whether your browser was online. The site also sends
                    error reports from exams and embedded editors. Mistakes in your own program are
                    not sent. Before sending the report, the site removes email addresses, the names
                    of most kinds of files, and anything that looks like an ID. We keep each report
                    for 3 months. We also group reports of the same error and keep a summary for 13
                    months after the error last occurred. The summary includes the error’s name, its
                    latest message and the number of times it occurred.
                </p>
            </section>
            <section>
                <h2>Messages you send</h2>
                <p>
                    We receive what you write, the address of the page you wrote from, details about
                    your browser and device, and recent errors on the site. If you write from the
                    editor, we also receive the instruction set, whether you were debugging and
                    whether the project came from a shared link. Your project is sent only if you
                    choose to attach it. If errors are sent with your message, we can link it to the
                    reports of those errors. You can leave your email address blank. If you include
                    it, we use it only to reply. We delete your message and any attached project 12
                    months after we close the message, or after 24 months of inactivity.
                </p>
            </section>
            <section>
                <h2>Who handles your data</h2>
                <p>
                    Specy is the online name of Enrico Menichelli, who runs ASM Editor from Italy
                    and is responsible for your data. Cloudflare, a US company, hosts the site and
                    the data it sends us. Messages and error reports are stored in the EU, but
                    Cloudflare can process requests and temporary data outside the EU. Usage counts
                    may be stored outside the EU. Cloudflare sees your IP address to deliver the
                    site to you. Specy doesn’t keep it. Zoho stores our email correspondence in the
                    EU.
                </p>
            </section>
            <section>
                <h2>Your rights</h2>
                <p>
                    Our legal basis for using this data is our legitimate interest in understanding
                    how people use the site, fixing problems and replying to you. To stop usage
                    counts, turn off “Send usage counts” above. You can write to
                    <a href="mailto:privacy@specy.app">privacy@specy.app</a> to get a copy of your message,
                    have it corrected or deleted, or object to how we use your data. Include the message
                    number if you have it. You can also file a complaint with your data protection authority.
                    In Italy, that’s the Garante per la protezione dei dati personali.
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
