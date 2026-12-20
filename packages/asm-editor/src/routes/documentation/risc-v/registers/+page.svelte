<script lang="ts">
    import { withSiteName } from '#lib/seo.ts'
    import ChapterView from '#cmp/documentation/ChapterView.svelte'
    import { chapters } from '#lib/documentation/riscv/riscv.ts'

    const chapter = chapters().find((chapter) => chapter.id === 'registers')!
</script>

<ChapterView
    {chapter}
    heading="RISC-V Registers"
    title={withSiteName('RISC-V registers table: x0 to x31, ABI names and uses')}
    description="Every RISC-V integer register, x0 to x31, with its ABI name such as zero, ra, sp, t0 or a0 and what it is for, plus the floating point registers and CSRs."
/>
