/**
 * Shows and hides a manual popover (`popover="manual"`), also in a browser from before popovers
 * (Firefox until 125, Safari until 17). There the call does not exist and the attribute hides
 * nothing, so the element is marked instead, and `global.css` hides it until it is and draws it
 * over the page while it is: in the page's own layers rather than the browser's top one, which is
 * as near as such a browser comes.
 */
const SHOWN = 'data-popover-shown'

export function showInTopLayer(node: HTMLElement) {
    if (typeof node.showPopover === 'function') node.showPopover()
    else node.setAttribute(SHOWN, '')
}

export function hideFromTopLayer(node: HTMLElement) {
    if (typeof node.hidePopover === 'function') node.hidePopover()
    else node.removeAttribute(SHOWN)
}
