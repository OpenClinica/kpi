/**
 * The item that the Library card "Add to form" button sends to
 * `ngScope.handleItem`. Its position is the end of the form, the same position
 * that a drop after the last top-level row gives.
 */
export function addToFormItem(survey: { rows: { length: number } } | undefined, itemUid: string) {
  return { position: survey?.rows.length ?? 0, itemUid }
}
