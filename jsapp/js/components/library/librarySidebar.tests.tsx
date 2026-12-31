import { expect } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '#/bemComponents'
import { ROUTES } from '#/router/routerConstants'
import LibrarySidebar from './librarySidebar'

const mockNavigate = jest.fn()
let mockCollectionUid: string | null = null
jest.mock('#/components/formBuilder/econsentSignature', () => ({
  navigatePreservingEConsent: (...args: unknown[]) => mockNavigate(...args),
}))
jest.mock('#/oc/subdomainLibraryStore', () => ({
  __esModule: true,
  default: {
    listen: jest.fn(() => jest.fn()),
    getCurrentUserRootAssets: () => 0,
    getCollectionUid: () => mockCollectionUid,
  },
}))
jest.mock('#/assetQuickActions', () => ({ deleteAsset: jest.fn(), manageAssetSettings: jest.fn() }))
jest.mock('#/router/legacy', () => ({ ...jest.requireActual('#/router/legacy'), routerIsActive: () => false }))
jest.mock('./managedCollectionsStore', () => ({
  __esModule: true,
  default: {
    listen: jest.fn(() => jest.fn()),
    data: { collections: [{ uid: 'c1', name: 'Collection 1' }] },
    find: jest.fn(),
  },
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

describe('LibrarySidebar icons', () => {
  afterEach(() => {
    mockCollectionUid = null
  })

  it('hides every icon from screen readers, also in the menus', () => {
    mockCollectionUid = 'c1'
    renderSidebar()
    const icons = Array.from(document.querySelectorAll('i'))
    expect(icons.map((el) => el.className)).toEqual(
      expect.arrayContaining([
        'k-icon-question',
        'k-icon-template',
        'k-icon-upload',
        'k-icon k-icon-library',
        'k-icon-folder',
        'k-icon-edit',
        'k-icon-trash',
      ]),
    )
    expect(icons.filter((el) => el.getAttribute('aria-hidden') !== 'true')).toEqual([])
  })
})
