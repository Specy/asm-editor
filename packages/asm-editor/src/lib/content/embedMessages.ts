/**
 * What an embed (`/embed`) tells the page framing it. A frame has a fixed height the embed cannot
 * change from inside, so an embed whose panels wait for a Build (`hideUntilBuilt`) says when its
 * program is built and when it is no longer, and the page may size the frame to what it shows.
 * Only a boolean travels, so it is posted to any origin: a site embedding the editor can listen
 * for it as well as a lecture.
 */
export const EMBED_BUILT_MESSAGE = 'asm-editor:embed-built'

export type EmbedBuiltMessage = { type: typeof EMBED_BUILT_MESSAGE; built: boolean }

export function isEmbedBuiltMessage(data: unknown): data is EmbedBuiltMessage {
    return (
        typeof data === 'object' &&
        data !== null &&
        (data as EmbedBuiltMessage).type === EMBED_BUILT_MESSAGE &&
        typeof (data as EmbedBuiltMessage).built === 'boolean'
    )
}

/**
 * The embed's program was run, and on which instruction set. It is told only to a page of ours, which
 * counts it among its Usage Events: a frame counts nothing itself (lib/telemetry/pagePolicy.ts).
 */
export const EMBED_RUN_MESSAGE = 'asm-editor:embed-run'

export type EmbedRunMessage = { type: typeof EMBED_RUN_MESSAGE; language: string }

export function isEmbedRunMessage(data: unknown): data is EmbedRunMessage {
    return (
        typeof data === 'object' &&
        data !== null &&
        (data as EmbedRunMessage).type === EMBED_RUN_MESSAGE &&
        typeof (data as EmbedRunMessage).language === 'string'
    )
}

/**
 * The embed's editor is drawn and its emulator loaded: it can be typed into and built. A page that
 * shows the code as a plain block while the frame loads may put the frame in its place now.
 */
export const EMBED_READY_MESSAGE = 'asm-editor:embed-ready'

export type EmbedReadyMessage = { type: typeof EMBED_READY_MESSAGE }

export function isEmbedReadyMessage(data: unknown): data is EmbedReadyMessage {
    return (
        typeof data === 'object' &&
        data !== null &&
        (data as EmbedReadyMessage).type === EMBED_READY_MESSAGE
    )
}
