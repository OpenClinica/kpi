import './modal.scss'

import React from 'react'

import { FocusTrap } from '@mantine/core'
import classNames from 'classnames'
import bem from '#/bem'
import Button from '#/components/common/button'
import { KEY_CODES } from '#/constants'

let nextModalId = 0

interface ModalPartialProps {
  children?: React.ReactNode
}

class Footer extends React.Component<ModalPartialProps> {
  render() {
    return <bem.Modal__footer>{this.props.children}</bem.Modal__footer>
  }
}

class Body extends React.Component<ModalPartialProps> {
  render() {
    return <bem.Modal__body>{this.props.children}</bem.Modal__body>
  }
}

class Tabs extends React.Component<ModalPartialProps> {
  render() {
    return <bem.Modal__tabs>{this.props.children}</bem.Modal__tabs>
  }
}

interface ModalProps {
  onClose: () => void
  open: boolean
  children: React.ReactNode
  title: string
  icon?: string
  small?: boolean
  large?: boolean
  isDuplicated?: boolean
  disableEscClose?: boolean
  disableBackdropClose?: boolean
  customModalHeader?: React.ReactNode
  className?: string
  /** Set when the content holds a cross-origin iframe, whose Tab presses FocusTrap cannot see. */
  hasIframe?: boolean
}

/**
 * A generic modal component.
 *
 * @deprecated Please use `KoboModal`.
 */
export default class Modal extends React.Component<ModalProps> {
  static Footer = Footer
  static Body = Body
  static Tabs = Tabs

  escFunctionBound = this.escFunction.bind(this)

  modalEl: HTMLDivElement | null = null

  titleId = `modal-title-${nextModalId++}`

  /** Captured at construction, i.e. before FocusTrap moves the focus into the modal. */
  opener = document.activeElement as HTMLElement | null

  componentDidMount() {
    document.addEventListener('keydown', this.escFunctionBound)
  }

  componentWillUnmount() {
    document.removeEventListener('keydown', this.escFunctionBound)
    if (this.opener?.isConnected) {
      this.opener.focus()
    }
  }

  escFunction(evt: KeyboardEvent) {
    if (this.props.disableEscClose || !(evt.keyCode === KEY_CODES.ESC || evt.key === 'Escape')) {
      return
    }
    // Ignore Escape aimed at something stacked on top (e.g. an alertify confirm
    // opened from onClose), so the same keypress does not close twice.
    const target = evt.target as Node | null
    if (target && target !== document.body && !this.modalEl?.contains(target)) {
      return
    }
    this.props.onClose.call(evt)
  }

  /** Last tab stop after an iframe: Tab out of the frame lands here, so send it back to the start. */
  onSentinelFocus = (evt: React.FocusEvent<HTMLSpanElement>) => {
    const first = this.modalEl?.querySelector<HTMLElement>('.modal__x, button, [href], input, select, textarea')
    if (evt.relatedTarget && evt.relatedTarget === first) {
      // FocusTrap wrapped Shift+Tab from the first control; continue into the frame instead
      this.modalEl?.querySelector('iframe')?.focus()
    } else {
      // Tab out of the frame (relatedTarget is the iframe, null, or outside): wrap to the first control
      first?.focus()
    }
  }

  backdropClick(evt: TouchEvent) {
    if (evt.currentTarget === evt.target && !this.props.disableBackdropClose) {
      this.props.onClose.call(evt)
    }
  }

  renderTitle() {
    if (!this.props.title) {
      return null
    } else if (this.props.small) {
      return (
        <div>
          <bem.Modal__title id={this.titleId}>{this.props.title}</bem.Modal__title>
          <h6>{this.props.small}</h6>
        </div>
      )
    } else {
      return <bem.Modal__title id={this.titleId}>{this.props.title}</bem.Modal__title>
    }
  }

  // Close on keyup: closing on keydown returns focus to the opener, and the same
  // Enter keypress then clicks it. Only a keyup that follows a keydown on the
  // close control counts, so the keyup of the Enter that opened the modal is ignored.
  closeKeyDown: string | null = null

  onCloseKeyDown = (evt: React.KeyboardEvent<HTMLAnchorElement>) => {
    if (evt.key === 'Enter' || evt.key === ' ') {
      evt.preventDefault()
      // The editor's window Enter handler would otherwise click the control on keydown.
      evt.stopPropagation()
      this.closeKeyDown = evt.key
    }
  }

  onCloseKeyUp = (evt: React.KeyboardEvent<HTMLAnchorElement>) => {
    if (evt.key === this.closeKeyDown) {
      this.closeKeyDown = null
      this.props.onClose()
    }
  }

  renderClose() {
    if (this.props.isDuplicated) {
      return <Button type='text' size='l' label={t('DONE')} onClick={this.props.onClose} />
    } else {
      return (
        <a
          className='modal__x'
          type='button'
          role='button'
          tabIndex={0}
          aria-label={t('Close')}
          onClick={this.props.onClose}
          onKeyDown={this.onCloseKeyDown}
          onKeyUp={this.onCloseKeyUp}
        >
          <i className='k-icon k-icon-close' />
        </a>
      )
    }
  }

  render() {
    // A custom header names the dialog only when there is no title to use.
    const hasCustomHeader = !!this.props.customModalHeader
    const labelledByTitle = !!this.props.title && !hasCustomHeader
    const labelledByHeader = hasCustomHeader && !this.props.title && React.isValidElement(this.props.customModalHeader)
    return (
      <bem.Modal__backdrop onClick={this.backdropClick.bind(this)}>
        <FocusTrap active innerRef={(el: HTMLDivElement | null) => (this.modalEl = el)}>
          <div
            role='dialog'
            aria-modal='true'
            aria-labelledby={labelledByTitle || labelledByHeader ? this.titleId : undefined}
            aria-label={labelledByTitle || labelledByHeader ? undefined : this.props.title}
            className={classNames(
              'modal',
              this.props.className,
              this.props.open ? 'modal--open' : null,
              this.props.large ? 'modal--large' : null,
              this.props.icon ? 'modal--withicon' : null,
            )}
          >
            {this.props.icon && <i className={classNames('modal_icon', `modal_icon--${this.props.icon}`)} />}
            <bem.Modal__content>
              <bem.Modal__header>
                {!this.props.customModalHeader && this.renderTitle()}
                {labelledByHeader && React.isValidElement(this.props.customModalHeader)
                  ? React.cloneElement(this.props.customModalHeader as React.ReactElement<{ id?: string }>, {
                      id: this.titleId,
                    })
                  : this.props.customModalHeader}
                {this.renderClose()}
              </bem.Modal__header>
              {this.props.children}
              {this.props.hasIframe && (
                <span
                  tabIndex={0}
                  onFocus={this.onSentinelFocus}
                  style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}
                />
              )}
            </bem.Modal__content>
          </div>
        </FocusTrap>
      </bem.Modal__backdrop>
    )
  }
}
