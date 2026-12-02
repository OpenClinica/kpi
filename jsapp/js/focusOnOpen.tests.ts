import chai from 'chai'
import { shouldFocusOnOpen } from '#/focusOnOpen'

describe('shouldFocusOnOpen', () => {
  const other = {} as Window

  it('is true only when embedded and nothing has focus', () => {
    chai.expect(shouldFocusOnOpen(other)).to.equal(true)
    chai.expect(shouldFocusOnOpen(window)).to.equal(false)
    chai.expect(shouldFocusOnOpen(null)).to.equal(false)
  })

  it('is false when an element already has focus', () => {
    const button = document.body.appendChild(document.createElement('button'))
    button.focus()
    chai.expect(shouldFocusOnOpen(other)).to.equal(false)
    button.remove()
  })
})
