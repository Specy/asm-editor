<script lang="ts">
    import { withSiteName } from '#lib/seo.ts'
    import ChapterView from '#cmp/documentation/ChapterView.svelte'
    import { chapters } from '#lib/documentation/mips/mips.ts'

    const chapter = chapters().find((chapter) => chapter.id === 'directives')!
</script>

<ChapterView
    {chapter}
    heading="MIPS directives"
    title={withSiteName('MIPS directives: .data, .text, .globl, .word, .asciiz, .space')}
    description="What each MIPS assembler directive does: the .data and .text sections, .globl main, data with .word, .byte, .ascii and .asciiz, .space, .align, and macros."
/>
