import { describe, expect, it } from 'vite-plus/test'
import {
    createFeedbackClient,
    FEEDBACK_LIMITS,
    feedbackCategories
} from '@specy/specy-client/feedback'
import { draftOf, emailLooksRight, inFours, TEXT_MAX, titleOf, type Written } from './submission.ts'
import { MESSAGE_KINDS, type MessageSubject } from './subject.ts'

const failure: MessageSubject = {
    kind: 'bug',
    page: '/projects/[project]',
    failure: { title: 'MARS didn’t start', message: 'network', code: 'ABCD-EFGH' }
}
const plain: MessageSubject = { kind: 'feedback', page: '/documentation/mips' }
const written: Written = { kind: 'bug', text: 'It stops\n at 40%.', email: '' }
const sent = {
    build: '1766390400000',
    editor: { instructionSet: 'MIPS', debugging: false },
    device: { platform: 'Linux' }
}

describe('a message', () => {
    it('offers the kinds the service takes from this site', () => {
        expect([...MESSAGE_KINDS].sort()).toEqual([...feedbackCategories('asm-editor')].sort())
    })

    it('is listed under what failed, or how it begins', () => {
        expect(titleOf(failure, written)).toBe('MARS didn’t start: It stops at 40%.')
        expect(titleOf(plain, written)).toBe('It stops at 40%.')
        expect(Array.from(titleOf(plain, { ...written, text: '😀'.repeat(400) }))).toHaveLength(160)
    })

    it('carries the page, the error and what the editor was doing, and an email only when given', () => {
        const draft = draftOf(failure, written, sent)
        expect(draft.properties).toEqual({
            page: '/projects/[project]',
            failure: 'MARS didn’t start',
            errorCode: 'ABCD-EFGH',
            instructionSet: 'MIPS',
            debugging: false,
            platform: 'Linux'
        })
        expect(draft).not.toHaveProperty('email')
        expect(draftOf(plain, { ...written, email: ' a@example.org ' }, sent).email).toBe(
            'a@example.org'
        )
    })

    it('is taken by the client at its longest, with a project attached', () => {
        const client = createFeedbackClient({ origin: 'https://feedback.example.org' })
        const file = new File([new Uint8Array(1000)], 'My project.asmproj')
        for (const kind of MESSAGE_KINDS)
            expect(() =>
                client.prepare(
                    draftOf(failure, { ...written, kind, text: 'x'.repeat(TEXT_MAX) }, sent),
                    [file]
                )
            ).not.toThrow()
        expect(TEXT_MAX).toBeLessThan(FEEDBACK_LIMITS.description)
    })

    it('checks an email lightly, and shows its number in fours', () => {
        expect(['', ' ', 'a@example.org'].every(emailLooksRight)).toBe(true)
        expect(['a', 'a@b', 'a b@example.org'].some(emailLooksRight)).toBe(false)
        expect(inFours('12345678901234')).toBe('1234 5678 9012 34')
    })
})
