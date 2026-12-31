import { expect } from '@jest/globals'
import { render } from '@testing-library/react'
import '#/bemComponents'
import SearchBox from './searchBox'

describe('SearchBox', () => {
  it('hides the search icon from screen readers', () => {
    const { container } = render(<SearchBox />)
    expect(container.querySelector('.k-icon-search')?.getAttribute('aria-hidden')).toBe('true')
  })
})
