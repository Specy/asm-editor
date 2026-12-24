import { writable } from 'svelte/store'
enum Colors {
    Green = 'rgb(85, 143, 144)',
    Red = '#B33A3A',
    Orange = '#FFA500',
    Hint = 'var(--accent)'
}
/** How long a pill shows, unless its caller says otherwise; a copy button's "Copied" lasts as long. */
export const PILL_DURATION = 2000

export enum ToastType {
    Toast,
    Pill
}

/** What a toast's button says and does. */
export type ToastAction = { label: string; run: () => void }

type ToastData = {
    title: string
    message: string
    type: ToastType
    /** How long it shows, in milliseconds, or `null` for one that stays until it is closed. */
    duration: number | null
    visible: boolean
    color: string
    action: ToastAction | null
    id: number
}

function Toast() {
    const { update, subscribe } = writable<ToastData>({
        title: '',
        message: '',
        type: ToastType.Toast,
        duration: 3000,
        visible: false,
        color: '',
        action: null,
        id: 0
    })
    let id = 0
    let timeout: ReturnType<typeof setTimeout> | undefined
    function execute(
        message: string,
        duration: number | null,
        color: Colors,
        title = '',
        type = ToastType.Toast,
        action: ToastAction | null = null
    ) {
        update((data) => {
            id++
            return {
                ...data,
                title,
                color,
                message,
                type,
                duration,
                visible: true,
                action,
                id
            }
        })

        clearTimeout(timeout)
        if (duration !== null) timeout = setTimeout(close, duration)
    }
    function error(text: string, timeout = 3000) {
        execute(text, timeout, Colors.Red, 'Error')
    }
    function success(text: string, timeout = 3000) {
        execute(text, timeout, Colors.Green, 'Success')
    }
    function warn(text: string, timeout = 3000) {
        execute(text, timeout, Colors.Orange, 'Warning')
    }
    function logPill(text: string, timeout = PILL_DURATION) {
        execute(text, timeout, Colors.Hint, '', ToastType.Pill)
    }
    function close() {
        update((data) => {
            return { ...data, visible: false, duration: 0, message: '' }
        })
        clearTimeout(timeout)
    }
    function custom(title: string, text: string, timeout = 3000) {
        execute(text, timeout, Colors.Hint, title)
    }
    /** A toast with a button, which stays until it is pressed, closed, or another toast takes its place. */
    function offer(title: string, text: string, action: ToastAction) {
        execute(text, null, Colors.Hint, title, ToastType.Toast, action)
    }
    return {
        error,
        success,
        custom,
        closeToast: close,
        warn,
        offer,
        subscribe,
        logPill
    }
}

export const toast = Toast()
