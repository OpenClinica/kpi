import '#/bemComponents' // registers the bem.Modal__* components

import { fireEvent, render, screen } from '@testing-library/react'
import chai from 'chai'
import React from 'react'
import Modal from './modal'

function renderModal(props: Partial<React.ComponentProps<typeof Modal>> = {}) {
  return render(
    <Modal open onClose={props.onClose ?? (() => undefined)} title='Edit thing' {...props}>
      <Modal.Body>
        <button type='button'>Inside</button>
      </Modal.Body>
    </Modal>,
  )
}

describe('Modal close control', () => {
  it('names the close button and calls onClose on click', () => {
    const onClose = jest.fn()
    renderModal({ onClose })
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    chai.expect(onClose.mock.calls.length).to.equal(1)
  })

  it('keeps the close control as an anchor with the modal__x class', () => {
    renderModal()
    const close = screen.getByRole('button', { name: 'Close' })
    chai.expect(close.tagName).to.equal('A')
    chai.expect(close.classList.contains('modal__x')).to.equal(true)
  })

  it('closes on keyup, once each for Enter and Space, not on keydown', () => {
    const onClose = jest.fn()
    renderModal({ onClose })
    const close = screen.getByRole('button', { name: 'Close' })
    chai.expect(fireEvent.keyDown(close, { key: 'Enter' })).to.equal(false)
    chai.expect(fireEvent.keyDown(close, { key: ' ' })).to.equal(false)
    chai.expect(onClose.mock.calls.length).to.equal(0)
    fireEvent.keyUp(close, { key: ' ' })
    chai.expect(onClose.mock.calls.length).to.equal(1)
    fireEvent.keyDown(close, { key: 'Enter' })
    fireEvent.keyUp(close, { key: 'Enter' })
    chai.expect(onClose.mock.calls.length).to.equal(2)
    chai.expect(fireEvent.keyDown(close, { key: 'a' })).to.equal(true)
  })

  it('keeps Enter and Space on the close control from reaching window handlers', () => {
    renderModal({ onClose: jest.fn() })
    const seen: string[] = []
    const onWindowKeyDown = (evt: KeyboardEvent) => seen.push(evt.key)
    window.addEventListener('keydown', onWindowKeyDown)
    const close = screen.getByRole('button', { name: 'Close' })
    fireEvent.keyDown(close, { key: 'Enter' })
    fireEvent.keyDown(close, { key: ' ' })
    fireEvent.keyDown(close, { key: 'a' })
    window.removeEventListener('keydown', onWindowKeyDown)
    chai.expect(seen).to.deep.equal(['a'])
  })

  it('ignores a keyup that did not start on the close control', () => {
    const onClose = jest.fn()
    renderModal({ onClose })
    fireEvent.keyUp(screen.getByRole('button', { name: 'Close' }), { key: 'Enter' })
    chai.expect(onClose.mock.calls.length).to.equal(0)
  })
})
