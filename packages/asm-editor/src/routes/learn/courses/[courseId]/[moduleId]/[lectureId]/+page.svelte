<script lang="ts">
    import { withoutLeadingTitle } from '#lib/content/lectureTitle.ts'
    import type { PageData } from './$types'
    import Page from '#cmp/shared/layout/Page.svelte'
    import { AI_FEATURES_ENABLED } from '#lib/Config.ts'
    import Header from '#cmp/shared/layout/Header.svelte'
    import MarkdownRenderer from '#cmp/shared/markdown/MarkdownRenderer.svelte'
    import ButtonLink from '#cmp/shared/button/ButtonLink.svelte'
    import Row from '#cmp/shared/layout/Row.svelte'
    import FaChevronLeft from '~icons/fa-solid/chevron-left'
    import FaChevronRight from '~icons/fa-solid/chevron-right'
    import { page } from '$app/state'
    import Icon from '#cmp/shared/layout/Icon.svelte'
    import type { SupportedLanguage } from '#cmp/shared/agent/DefaultCodingAgent.svelte'
    import type { AvailableLanguages } from '#lib/Project.svelte.ts'
    import type { Emulator } from '#lib/languages/Emulator.ts'
    import { GENERAL_COURSE_SLUG, type TopicSibling } from '#lib/content/getters.ts'
    import { resolve } from '$app/paths'
    import { lectureAgent } from '../../lectureAgent.svelte'
    import { courseLanguage } from '#lib/search/scope.ts'
    import PageMeta from '#cmp/shared/layout/PageMeta.svelte'
    import { breadcrumbLd, lectureLd, withSiteName } from '#lib/seo.ts'
    import LectureInstructions from '#cmp/content/LectureInstructions.svelte'
    import { emit } from '#lib/telemetry/emit.ts'
    import { lectureWord } from '#lib/telemetry/names.ts'

    interface Props {
        data: PageData & { content: string }
    }

    let { data }: Props = $props()

    let coursePathname = $derived(`/learn/courses/${data.course.slug}`)
    //the searches a Lecture is found by can use other words than its name in the course
    let pageTitle = $derived(
        data.lecture.searchTitle
            ? withSiteName(data.lecture.searchTitle)
            : `${data.lecture.name} - ${data.course.name} - ASM Editor`
    )
    let pageDescription = $derived(data.lecture.searchDescription ?? data.lecture.description)
    let jsonLd = $derived([
        breadcrumbLd([
            { name: 'Courses', pathname: '/learn/courses' },
            { name: data.course.name, pathname: coursePathname },
            { name: data.lecture.name, pathname: page.url.pathname }
        ]),
        lectureLd({
            name: data.lecture.name,
            description: pageDescription,
            pathname: page.url.pathname,
            course: { name: data.course.name, pathname: coursePathname }
        })
    ])

    /** The editor and emulator the AI assistant opens under the lecture, loaded when it does. */
    const loadLectureEditor = () =>
        Promise.all([
            import('#cmp/shared/providers/EmulatorLoader.svelte'),
            import('#cmp/shared/InteractiveInstructionEditor.svelte')
        ])

    let editorLanguage: SupportedLanguage | null = $state(null)
    let editorCode = $state('')
    let emulatorInstance: Emulator | null = $state(null)
    let editorSection: HTMLElement | null = $state(null)

    //the course navbar shows the Ask AI toggle only while a lecture is on screen
    $effect(() => {
        lectureAgent.available = AI_FEATURES_ENABLED
        return () => {
            lectureAgent.available = false
            lectureAgent.open = false
        }
    })

    $effect(() => {
        if (editorLanguage && editorSection) {
            editorSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
    })

    let currentLectureName = $derived(page.params.lectureId)
    //the same component shows the next lecture, so each is counted as it comes, with its course: many
    //lectures are taught in several under one name
    $effect(() => {
        const { courseId, lectureId } = page.params
        if (courseId && lectureId)
            emit('lecture.viewed', { detail: lectureWord(courseId, lectureId) })
    })

    let currentModuleName = $derived(page.params.moduleId)

    //the same Topic is taught once in the General course and once in each Language course, so a
    //reader of the overview is pointed down into the languages and a reader of one language is
    //pointed back at the overview and across at the others. An Example has no overview, only the
    //same program elsewhere. All of it comes from the `topic` key of the lectures' `meta.json`
    let inGeneralCourse = $derived(data.course.slug === GENERAL_COURSE_SLUG)
    let isExample = $derived(currentModuleName === 'examples')
    let topicLinks = $derived(data.topicLinks)

    let lectures = $derived(
        data.course.modules.flatMap((m) =>
            m.lectures.map((l) => ({
                ...l,
                module: m
            }))
        )
    )

    let currentLectureIndex = $derived(
        lectures.findIndex(
            (l) => l.slug === currentLectureName && l.module.slug === currentModuleName
        )
    )
    let nextLecture = $derived(
        currentLectureIndex === -1 ? null : (lectures[currentLectureIndex + 1] ?? null)
    )
    let previousLecture = $derived(
        currentLectureIndex === -1 ? null : (lectures[currentLectureIndex - 1] ?? null)
    )
</script>

<PageMeta title={pageTitle} description={pageDescription} type="article" {jsonLd} />

{#snippet topicList(siblings: TopicSibling[])}
    {#each siblings as sibling, index (sibling.courseSlug + sibling.lectureSlug)}
        {index === 0 ? '' : ', '}<a
            href={resolve('/learn/courses/[courseId]/[moduleId]/[lectureId]', {
                courseId: sibling.courseSlug,
                moduleId: sibling.moduleSlug,
                lectureId: sibling.lectureSlug
            })}>{sibling.courseName}</a
        >
    {/each}
{/snippet}

<Page cropped="110ch" contentStyle="padding: 1rem; gap: 1rem;">
    <!-- a reading page: its title, body and topic links a step larger (design-system.md, D11) -->
    <div class="reading">
        <div class="lecture-title">
            <Header noMargin style="width: min(100%, var(--lecture-text-width)); margin: 0 auto">
                {data.lecture.name}
            </Header>
        </div>
        {#if topicLinks && !inGeneralCourse}
            <p class="topic-links">
                {#if isExample}
                    The same program in {@render topicList(topicLinks.siblings)}.
                {:else}
                    {#if topicLinks.overview}
                        The overview of this topic is in {@render topicList([topicLinks.overview])}.
                    {/if}
                    {#if topicLinks.siblings.length > 0}
                        The same topic in {@render topicList(topicLinks.siblings)}.
                    {/if}
                {/if}
            </p>
        {/if}
        <div class="reading-copy">
            <!-- the title above is the lecture's name, which a `# ` heading opening it would repeat -->
            <MarkdownRenderer
                source={withoutLeadingTitle(data.content)}
                spacing="1.2rem"
                headingIds
            />
        </div>
        {#if topicLinks && inGeneralCourse && topicLinks.siblings.length > 0}
            <p class="topic-links">
                Go deeper: this topic in {@render topicList(topicLinks.siblings)}.
            </p>
        {/if}
        <LectureInstructions
            groups={data.instructions}
            language={courseLanguage(data.course.slug)}
        />
    </div>
    {#if editorLanguage}
        <div class="editor-section" bind:this={editorSection}>
            {#await loadLectureEditor() then [{ default: EmulatorLoader }, { default: InteractiveInstructionEditor }]}
                {#key editorLanguage}
                    <EmulatorLoader
                        language={editorLanguage as AvailableLanguages}
                        code={editorCode}
                        bind:emulator={emulatorInstance}
                        settings={{
                            globalPageElementsPerRow: 4,
                            globalPageSize: 4 * 8
                        }}
                    >
                        {#snippet children(emulator)}
                            <InteractiveInstructionEditor
                                bind:code={editorCode}
                                language={editorLanguage as AvailableLanguages}
                                {emulator}
                                embedded={true}
                                showConsole={true}
                                showRegisters={true}
                                showMemory={true}
                                showFlags={true}
                                forceMemoryRight={true}
                            />
                        {/snippet}
                    </EmulatorLoader>
                {/key}
            {/await}
        </div>
    {/if}

    <!-- after the editor, which takes the page's whole width, back in the text's column -->
    <div class="reading">
        <Row
            justify="between"
            wrap
            gap="1rem"
            style="width: min(100%, var(--lecture-text-width)); margin: 3rem auto 0"
        >
            {#if previousLecture}
                <ButtonLink
                    style="gap: 1rem"
                    kind="secondary"
                    href={resolve('/learn/courses/[courseId]/[moduleId]/[lectureId]', {
                        courseId: data.course.slug,
                        moduleId: previousLecture.module.slug,
                        lectureId: previousLecture.slug
                    })}
                >
                    <Icon>
                        <FaChevronLeft />
                    </Icon>
                    Previous Lecture
                </ButtonLink>
            {:else}
                <div></div>
            {/if}

            {#if nextLecture}
                <ButtonLink
                    style="gap: 1rem"
                    href={resolve('/learn/courses/[courseId]/[moduleId]/[lectureId]', {
                        courseId: data.course.slug,
                        moduleId: nextLecture.module.slug,
                        lectureId: nextLecture.slug
                    })}
                >
                    Next Lecture
                    <Icon>
                        <FaChevronRight />
                    </Icon>
                </ButtonLink>
            {:else}
                <div></div>
            {/if}
        </Row>
    </div>
</Page>

<!-- the assistant's code loads only when it is turned on (AI_FEATURES_ENABLED) -->
{#if AI_FEATURES_ENABLED}
    {#await import('#cmp/shared/agent/FloatingAgentSidebar.svelte') then { default: FloatingAgentSidebar }}
        <FloatingAgentSidebar
            bind:open={lectureAgent.open}
            openSize="28rem"
            verticalOffset="var(--navbar-height)"
            bind:editorLanguage
            bind:editorCode
            {emulatorInstance}
            canUpdateLanguage={true}
            searchPlace={{ language: courseLanguage(data.course.slug), lectures: true }}
            additionalInstructions={`
        The user is reading the lecture "${data.lecture.name}" from the course "${data.course.name}".
        Lecture description: ${data.lecture.description}
        Course description: ${data.course.description}

        This context is primarily the *Teach with a runnable example (course lecture)* workflow:
        - Ground every explanation in the lecture content below. Stay on-topic for this specific lecture; don't drift into unrelated material.
        - Match the lecture's assembly language when writing examples. You may switch the editor language via write_to_file if the lecture calls for it.
        - The editor below the lecture exists for demonstrations, so you are free to use write_to_file to load examples there.

        Here is the lecture content for reference:
        <lecture_content>
        ${data.content}
        </lecture_content>
    `}
            workflows={[
                {
                    name: 'Teach with a runnable example (course lecture)',
                    intentTriggers: [
                        'explain the lecture',
                        'lecture topic',
                        'demonstrate this concept',
                        'show me an example',
                        'walk me through it',
                        'practice example',
                        'how does this concept work',
                        'what does this instruction do here',
                        'run an example from the lesson'
                    ],
                    requiredTools: [
                        'view_file',
                        'compile',
                        'list_breakpoints',
                        'set_breakpoint',
                        'remove_breakpoint',
                        'run_to_completion',
                        'step',
                        'get_emulator_state',
                        'write_to_file',
                        'replace_file_content'
                    ],
                    verification:
                        'Tie each explanation to lecture content and compile results; do not execute examples unless the user explicitly asks for execution.',
                    description: `
When the user asks a question about the lecture topic or for a demonstration of the concept being taught.
1. Put a small focused example in the editor via write_to_file so the user can see it next to the lecture content. A markdown code block in chat is not enough — the editor lets them run and modify it.
2. Compile the example and report whether it is valid.
3. Do not call run_to_completion or step unless the user explicitly asks to execute/debug the example.
4. If the user asks a follow-up, modify the example in-place via replace_file_content and compile again.
`
                }
            ]}
        />
    {/await}
{/if}

<style>
    /* the lecture text's column, which the Markdown sets as 38em of its own text
       (--md-text-width), so the title, these links, the lesson's instructions and the Previous and
       Next buttons start and end where the text does; the wrapper lays out nothing of its own, its
       children staying the column's */
    .reading {
        display: contents;
        --lecture-text-width: calc(38 * var(--fs-prose));
    }

    /* room above and below the title */
    .lecture-title {
        padding: 1.5rem 0;
    }

    .topic-links {
        font-family: var(--font-read);
        font-weight: 500;
        width: min(100%, var(--lecture-text-width));
        margin: 0 auto;
        color: var(--text-muted);
        background: var(--secondary);
        padding: 0.5rem;
        border-radius: var(--r-control);
    }

    .topic-links a {
        color: var(--accent);
    }

    .editor-section {
        width: 100%;
        min-height: 30rem;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border-radius: var(--r-overlay);
        padding: 0.4rem;
        border: 1px solid var(--line);
    }
</style>
