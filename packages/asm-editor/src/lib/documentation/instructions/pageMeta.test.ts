import { describe, expect, it } from 'vite-plus/test'
import { instructionPageDescription, instructionPageTitle } from './pageMeta'

describe('instructionPageTitle', () => {
    it('puts the mnemonic, the architecture and what it does first, and the site name after', () => {
        expect(
            instructionPageTitle({
                name: 'slt',
                longName: 'Set on less than (signed)',
                architecture: 'MIPS'
            })
        ).toBe('SLT in MIPS assembly: Set on less than (signed) - ASM Editor')
    })

    it('leaves the site name out when it would not fit', () => {
        expect(
            instructionPageTitle({
                name: 'jne',
                longName: 'Jump if not equal (ZF == 0)',
                architecture: 'x86-64',
                aliases: ['jnz']
            })
        ).toBe('JNE/JNZ in x86-64 assembly: Jump if not equal (ZF == 0)')
    })

    it('drops the parentheses of a long name that does not fit', () => {
        expect(
            instructionPageTitle({
                name: 'addiu',
                longName: 'Add immediate unsigned (no overflow trap)',
                architecture: 'MIPS'
            })
        ).toBe('ADDIU in MIPS assembly: Add immediate unsigned - ASM Editor')
    })

    it('drops the other names, then the word assembly, when still too long', () => {
        expect(
            instructionPageTitle({
                name: 'jae',
                longName: 'Jump if above or equal, unsigned',
                architecture: 'x86-64',
                aliases: ['jnb', 'jnc']
            })
        ).toBe('JAE in x86-64 assembly: Jump if above or equal, unsigned')
        expect(
            instructionPageTitle({
                name: 'movn.d',
                longName: 'Move double-precision if integer register not zero',
                architecture: 'MIPS'
            })
        ).toBe('MOVN.D in MIPS: Move double-precision if integer register not zero')
    })

    it('does not repeat a long name that is only the mnemonic', () => {
        expect(instructionPageTitle({ name: 'stop', longName: 'STOP', architecture: 'M68K' })).toBe(
            'STOP instruction in M68K assembly - ASM Editor'
        )
    })
})

describe('instructionPageDescription', () => {
    it('makes the mnemonic the subject of its summary and offers the example', () => {
        expect(
            instructionPageDescription({
                name: 'slt',
                summary:
                    'Sets the first register to 1 if the second is less than the third as signed integers, otherwise to 0.',
                hasExample: true
            })
        ).toBe(
            'slt sets the first register to 1 if the second is less than the third as signed integers, otherwise to 0. Run the example in your browser and step through it.'
        )
    })

    it('says nothing of an example the page does not have', () => {
        expect(
            instructionPageDescription({
                name: 'aaa',
                summary: 'Adjusts `al` after an unpacked BCD addition.',
                hasExample: false
            })
        ).toBe('aaa adjusts al after an unpacked BCD addition.')
    })

    it('keeps a shorter example sentence when the summary is long', () => {
        expect(
            instructionPageDescription({
                name: 'sll',
                summary:
                    'Shifts the second register left by a fixed amount of 0 to 31 bits, filling vacated bits with zeros, and stores the result in the first.',
                hasExample: true
            })
        ).toBe(
            'sll shifts the second register left by a fixed amount of 0 to 31 bits, filling vacated bits with zeros, and stores the result in the first. Run the example.'
        )
    })

    it('ends a long summary at its semicolon to make room for the example', () => {
        expect(
            instructionPageDescription({
                name: 'lwr',
                summary:
                    'Loads the right part of an unaligned word at the address in the second register plus an offset into the first; the rest of the first register is unchanged.',
                hasExample: true
            })
        ).toBe(
            'lwr loads the right part of an unaligned word at the address in the second register plus an offset into the first. Run the example in your browser.'
        )
    })

    it('keeps a summary that does not open with a verb as it is', () => {
        expect(
            instructionPageDescription({
                name: 'divs',
                summary: 'The default word form divides a signed 32-bit dividend.',
                hasExample: false
            })
        ).toBe('divs: The default word form divides a signed 32-bit dividend.')
    })

    it('cuts a summary too long for any example sentence at a word', () => {
        const description = instructionPageDescription({
            name: 'fnmadd.s',
            summary:
                'Multiplies the second and third registers, adds the fourth and negates the sum, in single precision with a single rounding, and stores the result in the first.',
            hasExample: true
        })
        expect(description.length).toBeLessThanOrEqual(160)
        expect(description).toMatch(/^fnmadd\.s multiplies .*…$/)
    })
})
