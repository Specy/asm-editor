<script lang="ts">
    import { withSiteName } from '#lib/seo.ts'
    import ChapterView from '#cmp/documentation/ChapterView.svelte'
    import { chapters } from '#lib/documentation/mips/mips.ts'

    const chapter = chapters().find((chapter) => chapter.id === 'registers')!
</script>

<ChapterView
    {chapter}
    heading="MIPS Registers"
    title={withSiteName('MIPS registers table: names, numbers and what each is for')}
    description="Every MIPS register with its number and name, from $zero ($0) to $ra ($31), and what each is for, plus HI, LO, the floating point and coprocessor 0 registers."
/>
