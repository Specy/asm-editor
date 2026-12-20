<script lang="ts">
    import { withSiteName } from '#lib/seo.ts'
    import ChapterView from '#cmp/documentation/ChapterView.svelte'
    import { chapters } from '#lib/documentation/riscv/riscv.ts'

    const chapter = chapters().find((chapter) => chapter.id === 'directives')!
</script>

<ChapterView
    {chapter}
    heading="RISC-V directives"
    title={withSiteName('RISC-V directives: .data, .text, .globl, .word, .string')}
    description="What each RISC-V assembler directive does: the .data and .text sections, .globl, data with .word, .byte, .string and .asciz, .space, .align, .eqv and macros."
/>
