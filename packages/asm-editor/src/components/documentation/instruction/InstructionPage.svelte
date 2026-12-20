<script lang="ts">
    /**
     * Every language's instruction page, `/documentation/<language>/instruction/<name>`. Its `<head>`
     * has the title readers search for, and the summary of
     * [the shared header](../../../../../../docs/design/instruction-layout.md) (decision 6), with
     * the example when there is one, as its meta and schema.org description (`pageMeta.ts`). Its
     * example is in the prerendered HTML as highlighted source, which the Interactive editor
     * replaces once it loads.
     */
    import { page } from '$app/state'
    import { instructionLd, breadcrumbLd } from '#lib/seo.ts'
    import {
        instructionPageDescription,
        instructionPageTitle
    } from '#lib/documentation/instructions/pageMeta.ts'
    import PageMeta from '#cmp/shared/layout/PageMeta.svelte'
    import type { AvailableLanguages } from '#lib/Project.svelte.ts'
    import type { InstructionDocument } from '#lib/documentation/instructions/document.ts'
    import type { InstructionExample as Example } from '#lib/documentation/instructions/content.ts'
    import type { InstructionLesson } from '#lib/content/lectureInstructions.ts'
    import { documentationLanguageOf } from '#lib/search/scope.ts'
    import { DOCUMENTATION_SITES } from '#lib/documentation/site.ts'
    import Page from '#cmp/shared/layout/Page.svelte'
    import InstructionExample from '../site/InstructionExample.svelte'
    import InstructionDocumentView from './InstructionDocumentView.svelte'

    interface Props {
        /** The language whose documentation it is in, and that its forms are highlighted as. */
        language: AvailableLanguages
        /** What the page's load returned. */
        data: {
            props: {
                document: InstructionDocument
                /** None for the instructions there is no program to show for. */
                example?: Example
                aliases?: string[]
                lessons: readonly InstructionLesson[]
            }
        }
    }

    let { language, data }: Props = $props()

    let document = $derived(data.props.document)
    // As the title writes it: "x86-64", "MIPS".
    let architecture = $derived(DOCUMENTATION_SITES[documentationLanguageOf(language)].label)
    // The language's documentation root, for the breadcrumb: `/documentation/x86`.
    let root = $derived(`/documentation/${documentationLanguageOf(language)}`)
    // in the words of the searches that find these pages: "slt mips", "jne assembly"
    let pageTitle = $derived(
        instructionPageTitle({
            name: document.name,
            longName: document.longName,
            architecture,
            aliases: data.props.aliases
        })
    )
    let metaDescription = $derived(
        instructionPageDescription({
            name: document.name,
            summary: document.summary,
            hasExample: data.props.example !== undefined
        })
    )
    let structuredData = $derived(
        instructionLd({
            name: document.name,
            architecture,
            description: metaDescription,
            pathname: page.url.pathname
        })
    )
</script>

<PageMeta
    title={pageTitle}
    description={metaDescription}
    type="article"
    jsonLd={[
        structuredData,
        breadcrumbLd([
            { name: 'Documentation', pathname: '/documentation' },
            { name: architecture, pathname: root },
            { name: document.name.toUpperCase(), pathname: page.url.pathname }
        ])
    ]}
/>

<!-- the page ends on the example's card, not on prose: the content pages' room under the last
     paragraph would only be empty space under it, so the column's own padding is all it keeps -->
<Page style="padding-bottom: 0;" contentStyle="padding: 1rem; gap: 1rem;">
    <InstructionDocumentView
        {document}
        {language}
        aliases={data.props.aliases}
        lessons={data.props.lessons}
    >
        {#snippet example()}
            {#if data.props.example}
                <InstructionExample instructionKey={document.name} example={data.props.example} />
            {/if}
        {/snippet}
    </InstructionDocumentView>
</Page>
