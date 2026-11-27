/** True when Form Designer runs inside another page (the Study Designer iframe). */
export function isEmbedded(parent: Window | null = window.parent): boolean {
  return parent !== null && parent !== window
}

/** Keyboard users land in the form when it opens, unless something (e.g. a Userpilot step) already has focus. */
export function shouldFocusOnOpen(parent: Window | null = window.parent, doc: Document = document): boolean {
  return isEmbedded(parent) && (!doc.activeElement || doc.activeElement === doc.body)
}
