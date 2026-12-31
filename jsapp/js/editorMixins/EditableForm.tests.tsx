import { expect } from '@jest/globals'
import { MantineProvider } from '@mantine/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import '#/bemComponents'
import type { RouterProp } from '#/router/legacy'
import EditableForm from './EditableForm'

// The question editor itself is not under test.
jest.mock('../../xlform/src/_xlform.init', () => {
  const survey = {
    on: jest.fn(),
    forEachRow: jest.fn(),
    rows: { on: jest.fn() },
    surveyDetails: { filter: () => [{ attributes: { value: false } }] },
  }
  class SurveyApp {
    survey = survey
    $el = { appendTo: jest.fn() }
    render = jest.fn()
    remove = jest.fn()
  }
  return { __esModule: true, default: { model: { Survey: { create: () => survey } }, view: { SurveyApp } } }
})
// Ships as ESM only, which jest does not transform.
jest.mock('react-markdown', () => ({ __esModule: true, default: () => null }))
jest.mock('./AssetNavigator', () => ({ __esModule: true, default: () => null }))
jest.mock('#/components/metadataEditor', () => ({ __esModule: true, default: () => null }))

describe('EditableForm headings', () => {
  it.each(['Layout', 'Add from Library'])('h1 comes first with the %s panel open', (panel) => {
    sessionStorage.clear()
    const routerProp = { location: { pathname: '/library/new' }, navigate: jest.fn() } as unknown as RouterProp
    const router = createMemoryRouter([
      { path: '/', element: <EditableForm isNewAsset backRoute={null} router={routerProp} /> },
    ])
    render(
      <MantineProvider>
        <QueryClientProvider client={new QueryClient()}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </MantineProvider>,
    )
    fireEvent.click(screen.getByText(panel))
    const headings = screen.getAllByRole('heading').map((el) => el.tagName)
    expect(headings.length).toBeGreaterThan(1)
    expect(headings[0]).toBe('H1')
    expect(headings.slice(1)).not.toContain('H1')
  })
})
