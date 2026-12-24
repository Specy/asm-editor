/**
 * The site's screens as a Usage Event names them: the route's own words, never a part of the
 * address. `/documentation/m68k/instruction/[name]` is `documentation.m68k.instruction`: which page
 * of the documentation it is, and not which instruction.
 */
const NAMED: Readonly<Record<string, string>> = {
    '/': 'home',
    '/projects/[project]': 'editor',
    '/learn/courses/[courseId]/[moduleId]/[lectureId]': 'lecture',
    '/learn/courses/[courseId]': 'course',
    '/learn/courses': 'courses',
    '/blog/posts/[slug]': 'post',
    '/[page=privacy]': 'privacy'
}
const SCREEN_MAX = 48

export function screenOf(routeId: string | null): string {
    if (routeId === null) return 'error'
    const named = NAMED[routeId]
    if (named) return named
    const words = routeId
        .split('/')
        .filter((part) => part !== '' && !part.startsWith('[') && !part.startsWith('('))
        .map((part) => part.toLowerCase().replace(/[^a-z0-9]+/g, '-'))
    const word = words.join('.').slice(0, SCREEN_MAX)
    return word.replace(/[.-]+$/, '') || 'other'
}
