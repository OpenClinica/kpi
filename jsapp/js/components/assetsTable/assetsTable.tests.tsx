import { expect } from '@jest/globals'
import { render } from '@testing-library/react'
import '#/bemComponents'
import AssetsTable from './assetsTable'
import { AssetsTableContextName, ORDER_DIRECTIONS } from './assetsTableConstants'

jest.mock('./assetsTableRow', () => ({ __esModule: true, default: () => null }))

describe('AssetsTable sort arrow', () => {
  it.each([
    [ORDER_DIRECTIONS.ascending, 'k-icon-angle-up'],
    [ORDER_DIRECTIONS.descending, 'k-icon-angle-down'],
  ])('is hidden from screen readers when the order is %s', (orderValue, iconClass) => {
    const { container } = render(
      <AssetsTable
        context={AssetsTableContextName.MY_LIBRARY}
        assets={[]}
        totalAssets={0}
        orderColumnId='name'
        orderValue={orderValue}
        onOrderChange={jest.fn()}
        filterColumnId={null}
        filterValue={null}
        onFilterChange={jest.fn()}
      />,
    )
    expect(container.querySelector(`.${iconClass}`)?.getAttribute('aria-hidden')).toBe('true')
  })
})
