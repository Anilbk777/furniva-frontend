import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'

import { listEmployeesCursor } from 'src/features/employees/api/employeesApi'
import { employeeKeys } from 'src/features/employees/api/keys'
import type {
  EmployeeCursorFilters,
  EmployeeCursorResult,
} from 'src/features/employees/types'

type Filters = Omit<EmployeeCursorFilters, 'cursor'>

const EMPTY: EmployeeCursorResult = {
  employees: [],
  next_cursor: null,
  has_more: false,
}

export function useEmployeesCursor(filters: Filters) {
  return useInfiniteQuery({
    queryKey: employeeKeys.picker(filters),
    queryFn: ({ pageParam }) =>
      listEmployeesCursor({ ...filters, cursor: pageParam }).then(
        (response) => response.data ?? EMPTY,
      ),
    initialPageParam: null as string | null,
    getNextPageParam: (last) =>
      last.has_more && last.next_cursor ? last.next_cursor : undefined,
    placeholderData: keepPreviousData,
  })
}
