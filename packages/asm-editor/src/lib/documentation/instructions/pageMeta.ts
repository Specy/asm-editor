import { SEARCH_TITLE_LENGTH, toMetaDescription, withSiteName } from '#lib/seo.ts'

/**
 * The <title> and meta description of an instruction's page, written for the searches that find
 * it: "slt mips", "jne assembly", "what does sll do in mips". They are built from the instruction's
 * own **Documentation entry**, so every page of every language gets them without a word written by
 * hand.
 */

/** "Set on less than (signed)" → "Set on less than". */
function withoutParentheses(text: string) {
    return text
        .replace(/\s*\([^)]*\)/g, '')
        .replace(/\s+/g, ' ')
        .trim()
}

/**
 * "SLT in MIPS assembly: Set on less than (signed) - ASM Editor". The mnemonic, its other names and
 * the architecture come first, as people type them; then what the instruction does, which the
 * mnemonic alone does not say. Where it does not fit in a search result, the parts that matter
 * least go first: the parentheses of the long name, the other names, the word "assembly". The
 * site's name follows only when there is room left.
 */
export function instructionPageTitle(opts: {
    name: string
    longName: string
    /** As the documentation writes it: "MIPS", "x86-64". */
    architecture: string
    /** The other mnemonics of the same instruction, which redirect here: `jz` for `je`. */
    aliases?: readonly string[]
}): string {
    const name = opts.name.toUpperCase()
    const allNames = [name, ...(opts.aliases ?? []).map((alias) => alias.toUpperCase())].join('/')
    // a long name that only repeats the mnemonic ("STOP") says nothing the mnemonic does not
    const longName = opts.longName.trim().toUpperCase() === name ? '' : opts.longName.trim()
    const shortName = withoutParentheses(longName)
    const variants = [
        [allNames, ' assembly', longName],
        [allNames, ' assembly', shortName],
        [name, ' assembly', shortName],
        [name, '', shortName]
    ].map(([names, assembly, what]) =>
        what
            ? `${names} in ${opts.architecture}${assembly}: ${what}`
            : `${names} instruction in ${opts.architecture}${assembly}`
    )
    const title =
        variants.find((variant) => variant.length <= SEARCH_TITLE_LENGTH) ??
        variants[variants.length - 1] ??
        name
    return withSiteName(title)
}

/** The words a summary can open with that are not the verb it says what the instruction does with. */
const NOT_A_VERB = /^(the|a|an|on|in|if|when|this|its)\b/i

/**
 * "slt sets the first register to 1 if …": the summary, which says what the instruction does,
 * with the mnemonic as its subject.
 */
function whatItDoes(name: string, summary: string) {
    const text = toMetaDescription(summary, Infinity)
    const sentence = /[.!?]$/.test(text) ? text : `${text}.`
    if (NOT_A_VERB.test(sentence) || !/^[A-Z][a-z]/.test(sentence)) return `${name}: ${sentence}`
    return `${name} ${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}`
}

/** What the page offers beyond the definition, longest first, for the room the summary leaves. */
const EXAMPLE_SENTENCES = [
    'Run the example in your browser and step through it.',
    'Run the example in your browser.',
    'Run the example.'
]

/**
 * What the instruction does, in its summary's words, and that the page has an example to run, if
 * it has one. The example's sentence is what a search result shows only on this page, so a long
 * summary loses its trailing clause before the example loses its sentence.
 */
export function instructionPageDescription(opts: {
    name: string
    summary: string
    hasExample: boolean
    maxLength?: number
}): string {
    const maxLength = opts.maxLength ?? 160
    const full = whatItDoes(opts.name, opts.summary)
    if (!opts.hasExample) return toMetaDescription(full, maxLength)
    // "…into the first; the address must be word-aligned." keeps its first clause
    const clause = full.includes('; ') ? `${full.slice(0, full.indexOf('; '))}.` : undefined
    for (const sentence of [full, clause]) {
        if (!sentence) continue
        for (const example of EXAMPLE_SENTENCES) {
            const description = `${sentence} ${example}`
            if (description.length <= maxLength) return description
        }
    }
    return toMetaDescription(full, maxLength)
}
