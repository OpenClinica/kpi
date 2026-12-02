import { expect } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '#/bemComponents'
import { ROUTES } from '#/router/routerConstants'
import LibrarySidebar from './librarySidebar'

const mockNavigate = jest.fn()
jest.mock('#/components/formBuilder/econsentSignature', () => ({
  navigatePreservingEConsent: (...args: unknown[]) => mockNavigate(...args),
}))
jest.mock('#/oc/subdomainLibraryStore', () => ({
  __esModule: true,
  default: {
    listen: jest.fn(() => jest.fn()),
    getCurrentUserRootAssets: () => 0,
    getCollectionUid: () => null,
  },
}))
jest.mock('#/assetQuickActions', () => ({ deleteAsset: jest.fn(), manageAssetSettings: jest.fn() }))
jest.mock('#/router/legacy', () => ({ ...jest.requireActual('#/router/legacy'), routerIsActive: () => false }))
jest.mock('./managedCollectionsStore', () => ({
  __esModule: true,
  default: { listen: jest.fn(() => jest.fn()), data: { collections: [] }, find: jest.fn() },
}))

const renderSidebar = () =>
  render(
    <MemoryRouter>
      <LibrarySidebar />
    </MemoryRouter>,
  )

describe('LibrarySidebar NEW menu keyboard', () => {
  it('is a named combobox that opens with ArrowDown on 4 options', () => {
    renderSidebar()
    const toggle = screen.getByRole('combobox', { name: 'new' })
    fireEvent.keyDown(toggle, { key: 'ArrowDown' })
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(toggle.getAttribute('aria-activedescendant')).toBe('library-new-question')
    const ids = Array.from(document.querySelectorAll('[role=option]')).map((el) => el.id)
    expect(ids).toEqual([
      'library-new-question',
      'library-new-template',
      'library-new-upload',
      'library-new-collection',
    ])
  })

  it('Enter on Question opens the Question creator', () => {
    mockNavigate.mockClear()
    renderSidebar()
    const toggle = screen.getByRole('combobox', { name: 'new' })
    fireEvent.keyDown(toggle, { key: 'ArrowDown' })
    fireEvent.keyDown(toggle, { key: 'Enter' })
    expect(mockNavigate).toHaveBeenCalledWith(expect.anything(), ROUTES.NEW_LIBRARY_ITEM)
  })

  it('Enter on Upload opens the file dialog', () => {
    const inputClick = jest.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {})
    renderSidebar()
    const toggle = screen.getByRole('combobox', { name: 'new' })
    fireEvent.keyDown(toggle, { key: 'ArrowDown' })
    fireEvent.keyDown(toggle, { key: 'ArrowDown' })
    fireEvent.keyDown(toggle, { key: 'ArrowDown' })
    expect(toggle.getAttribute('aria-activedescendant')).toBe('library-new-upload')
    fireEvent.keyDown(toggle, { key: 'Enter' })
    expect(inputClick).toHaveBeenCalledTimes(1)
    inputClick.mockRestore()
  })
})
