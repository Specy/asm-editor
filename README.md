# Asm editor

A web IDE to write, run and learn M68K, MIPS, RISC-V, X86 and Z80 assembly code with a focus on teaching and learning assembly.

It includes many debugging and inspection tools aimed to help you understand assembly more easily.

> **Published research** ASM Editor is described in [_ASM Editor: Understanding Language Abstractions Through Assembly Programming_](https://doi.org/10.1109/EDUCON67543.2026.11574463), presented at the 2026 IEEE Global Engineering Education Conference (EDUCON), Cairo.
> If you use it in teaching or research, please [cite the paper](#citing-asm-editor).

[![Relay Maze running in ASM Editor](https://asm-editor.specy.app/images/ASM-RelayMaze.webp)](https://asm-editor.specy.app/)

## App features

- Code completion and syntax highlighting
- Run the program or step through it
- Breakpoints and undo of execution (backwards stepping)
- Compile C/C++ into assembly and then execute it to learn how C/C++ is run by a machine
- Built in peripherals like terminal, screen, keyboard, mouse and file system
- Inspect the value of each register and memory address to see what was changed with each instruction
- Create new projects and manage them all in the webapp then share it with others through links or project files
- Useful errors and warnings to help you learn better
- Built-in documentation and intellisense with addressing modes, descriptions and examples
- Customisable settings and shortcuts, including theme customization
- IDE can be embedded in other websites. You can also create exams, useful for schools and universities
- Interactive courses for each assembly language to learn low level coding from scratch

## IDE Tools

While running, there are many tools to help you understand what instructions did and debug the code.

- Values which changed between each instructions are highlighted and the old value is also visible. Registers and memory have tooltips to show the decimal/hexadecimal value.
- Follow the stack pointer with the dedicated tab, it's split in rows of 4 bytes to make it easier to see the changes. The stack is also color coded so that the frames of each function call can be more easily debugged.
- When calling functions, a callstack is built so that you can trace execution of code more easily.
- A view of the changes to the state of the simulator is visible so you can see what each instruction did, like register / memory writes and changes to the ccr, it is also possible to jump back to a previous state
- step/undo the code, add breakpoints, and jump to a specific execution step
- Testcase runner, with IO and initial memory/register setup to create "exercises" and test your code
- Full memory viewer to inspect a memory region, string conversion, hex/dec conversion, signed/unsigned conversion, and more
- The editor suggests you with the available instructions and the valid addressing modes for each operand, while also giving a simple description and example

## Documentation

The webapp comes with a [built-in documentation](https://asm-editor.specy.app/documentation), both available inside the editor and as a separate page. It explains brefly how each instruction works and the addressing modes, together with interactive examples.

## Projects

Projects are stored locally on your browser, and with the app also working offline, you can create and manage them all in the webapp.

## Embed the editor

You can embed the editor in your website [here](https://asm-editor.specy.app/embed), you can set the initial code and additional settings.

# Tech stack

The webapp is made with [sveltekit](https://kit.svelte.dev/), [rust](https://www.rust-lang.org/it), wasm, Java, [java TEAVM](https://teavm.org/), [emscripten](https://emscripten.org/), monaco editor (vs-code's editor), C and Typescript

- [M68K Simulator](https://github.com/Specy/s68k) compiled from rust to wasm
- [MIPS Simulator (mars)](https://github.com/Specy/mars) compiled from java to javascript
- [RISC-V Simulator (rars)](https://github.com/Specy/rars) compiled from java to javascript
- [Z80 assembler and machine](https://github.com/Specy/trs80)
- [X86 assembler and machine](https://github.com/Specy/x86-js) compiled from C to wasm
- C and C++ compilation is provided by [Compiler Explorer](https://godbolt.org/)

# Citing ASM Editor

If ASM Editor supports your course or your research, please cite the paper:

> E. Menichelli and L. Forlizzi, "ASM Editor: Understanding Language Abstractions Through
> Assembly Programming," _2026 IEEE Global Engineering Education Conference (EDUCON)_,
> Cairo, Egypt, 2026. doi: [10.1109/EDUCON67543.2026.11574463](https://doi.org/10.1109/EDUCON67543.2026.11574463)

```bibtex
@inproceedings{menichelli2026asmeditor,
    author    = {Menichelli, Enrico and Forlizzi, Luca},
    title     = {{ASM} {Editor}: {Understanding} {Language} {Abstractions} {Through} {Assembly} {Programming}},
    booktitle = {2026 IEEE Global Engineering Education Conference (EDUCON)},
    address   = {Cairo, Egypt},
    publisher = {IEEE},
    year      = {2026},
    month     = apr,
    doi       = {10.1109/EDUCON67543.2026.11574463}
}
```

# Local setup

Install [mise](https://mise.jdx.dev/), it is to setup the repository tools with: Node.js, pnpm, Java, Maven, Rust and wasm-pack.

```bash
git clone --recurse-submodules https://github.com/Specy/asm-editor.git
cd asm-editor
mise install
pnpm install
pnpm dev # builds the emulators, then runs the dev server
# pnpm build # builds the emulators, then the app into build/
```

The first run builds the emulators from source, which takes a few minutes, they are cached for next builds unless the emulator source is changed.

## Checking a change

While working, check only the files that differ from `main`, committed or not:

```bash
pnpm changed # formats them, lints them and runs the tests that import them
pnpm test:changed # one step: format:changed, lint:changed or test:changed
pnpm changed --since HEAD # only what is not committed yet
```

Before a change is done, run the whole checks, as CI does: `pnpm format:check`, `pnpm lint`, `pnpm check` and `pnpm test`.

## What the site sends

Nothing, unless a build is given the addresses of two servers of specy.app, both or neither:

```bash
PUBLIC_COLLECTOR_ORIGIN=https://collector.specy.app PUBLIC_FEEDBACK_ORIGIN=https://feedback.specy.app pnpm build
```

Such a build counts how it is used and reports its errors, has the form people write to the makers in, and says so on `/privacy` ([ADR 0081](./docs/adr/0081-the-site-counts-its-use-only-where-it-can-be-turned-off.md)). Every event is in `packages/asm-editor/src/lib/telemetry/names.ts`. Whoever adds one, or changes what is sent, reads the Privacy page again and changes its date. A fork builds with neither, and offers GitHub's issues for a problem.

To try a change on Beta, at `https://beta.asm-editor.specy.app`, build it with Beta's servers and deploy it to a Worker of its own, apart from the published site:

```bash
PUBLIC_COLLECTOR_ORIGIN=https://beta.collector.specy.app PUBLIC_FEEDBACK_ORIGIN=https://beta.feedback.specy.app pnpm build
pnpm exec wrangler deploy --config packages/asm-editor/wrangler.beta.jsonc
```

## Repository layout

The repository is a pnpm workspace:

| Path                  | Contents                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| `packages/asm-editor` | The SvelteKit app                                                                               |
| `packages/examples`   | [asm-examples](https://github.com/Specy/asm-examples), bundled example projects (Git submodule) |
| `packages/runtime`    | The C standard library that programs link                                                       |
| `packages/m68k`       | [s68k](https://github.com/Specy/s68k), the M68K emulator (Git submodule)                        |
| `packages/mips`       | [MARS](https://github.com/Specy/mars), the MIPS emulator (Git submodule)                        |
| `packages/risc-v`     | [RARS](https://github.com/Specy/rars), the RISC-V emulator (Git submodule)                      |
| `packages/x86`        | [x86-js](https://github.com/Specy/x86-js), the X86 assembler and emulator (Git submodule)       |
| `packages/z80`        | [trs80](https://github.com/Specy/trs80), the Z80 assembler and machine (Git submodule)          |

The app uses the emulators checked out in `packages/`. To rebuild them manually run `pnpm cores:build`.

# Contributing

If you wish to contribute, make a new issue to discuss the changes you want to make (or comment on an existing one).

We are looking for people to help with documentation and courses!
