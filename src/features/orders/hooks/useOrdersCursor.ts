import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'

import { listOrdersCursor } from 'src/features/orders/api/ordersApi'
import { orderKeys } from 'src/features/orders/api/keys'
import type {
  OrderCursorFilters,
  OrderCursorResult,
} from 'src/features/orders/types'

type Filters = Omit<OrderCursorFilters, 'cursor'>

const EMPTY: OrderCursorResult = {
  orders: [],
  next_cursor: null,
  has_more: false,
}

export function useOrdersCursor(filters: Filters) {
  return useInfiniteQuery({
    queryKey: orderKeys.picker(filters),
    queryFn: ({ pageParam }) =>
      listOrdersCursor({ ...filters, cursor: pageParam }).then(
        (response) => response.data ?? EMPTY,
      ),
    initialPageParam: null as string | null,
    getNextPageParam: (last) =>
      last.has_more && last.next_cursor ? last.next_cursor : undefined,
    placeholderData: keepPreviousData,
  })
}
