import React, { ReactNode } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

export interface TableColumn<T = any> {
  key: string;
  header: string;
  sortable?: boolean;
  render?: (item: T, index: number) => ReactNode;
  className?: string;
  headerClassName?: string;
}

export interface TableProps<
  T = any,
  SortField extends string = string
> {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  error?: string | null;
  emptyMessage?: string;
  sortField?: SortField;
  sortDirection?: 'asc' | 'desc';
  onSort?: (field: SortField) => void;
  className?: string;
  headerTheme?: 'emerald' | 'green' | 'blue' | 'red' | 'yellow' | 'gray';
  striped?: boolean;
  hoverable?: boolean;
  bordered?: boolean;
  compact?: boolean;
  getRowKey?: (item: T, index: number) => string | number;
  renderActions?: (item: T, index: number) => ReactNode;
}

const Table = <
  T extends Record<string, any>,
  SortField extends string = string
>({
  columns,
  data,
  loading = false,
  error = null,
  emptyMessage = 'No data found',
  sortField,
  sortDirection = 'asc',
  onSort,
  className = '',
  headerTheme = 'emerald',
  striped = true,
  hoverable = true,
  bordered = true,
  compact = false,
  getRowKey,
  renderActions,
}: TableProps<T, SortField>) => {

  const headerThemes = {
    emerald: 'bg-emerald-50 text-emerald-700',
    green: 'bg-green-50 text-green-700',
    blue: 'bg-blue-50 text-blue-700',
    red: 'bg-red-50 text-red-700',
    yellow: 'bg-yellow-50 text-yellow-700',
    gray: 'bg-gray-50 text-gray-700',
  };

  const hoverThemes = {
    emerald: 'hover:bg-emerald-100',
    green: 'hover:bg-green-100',
    blue: 'hover:bg-blue-100',
    red: 'hover:bg-red-100',
    yellow: 'hover:bg-yellow-100',
    gray: 'hover:bg-gray-100',
  };

  const getSortIcon = (field: SortField) => {
    if (!onSort) return null;
    if (sortField === field) {
      return sortDirection === 'asc'
        ? <ChevronUp className="w-4 h-4 inline ml-1 text-emerald-600" />
        : <ChevronDown className="w-4 h-4 inline ml-1 text-emerald-600" />;
    }
    return <ChevronUp className="w-4 h-4 inline ml-1 text-gray-300" />;
  };

  const getRowClass = (index: number) => {
    const classes = [];
    if (striped) {
      classes.push(index % 2 === 0 ? 'bg-white' : 'bg-gray-50');
    } else {
      classes.push('bg-white');
    }
    if (hoverable) {
      classes.push('hover:bg-emerald-50 transition-colors duration-150');
    }
    return classes.join(' ');
  };

  const defaultGetRowKey = (item: T, index: number): string | number => {
    return item.id || index;
  };
  const actualGetRowKey = getRowKey || defaultGetRowKey;

  const cellPadding = compact ? 'px-2 sm:px-3 py-2' : 'px-3 sm:px-4 py-2 sm:py-3';

  return (
    <div className={`overflow-x-auto ${bordered ? 'border rounded-lg shadow-sm' : ''} ${className}`}>
      <table className="min-w-full table-fixed divide-y divide-gray-200 text-xs sm:text-sm">
        <thead className={`${headerThemes[headerTheme]} font-semibold`}>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={`${cellPadding} text-left min-w-24 ${
                  column.sortable && onSort
                    ? `cursor-pointer ${hoverThemes[headerTheme]} select-none active:bg-opacity-80`
                    : ''
                } ${column.headerClassName || ''}`}
                onClick={() =>
                  column.sortable && onSort && onSort(column.key as SortField)
                }
              >
                <span className="whitespace-nowrap text-xs sm:text-sm">
                  {column.header}
                </span>
                {column.sortable && getSortIcon(column.key as SortField)}
              </th>
            ))}
            {renderActions && (
              <th className={`${cellPadding} text-left w-32`}>
                <span className="whitespace-nowrap text-xs sm:text-sm">
                  Actions
                </span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {loading ? (
            <tr>
              <td
                colSpan={columns.length + (renderActions ? 1 : 0)}
                className="text-center text-gray-500 py-8 text-xs sm:text-sm"
              >
                <div className="flex justify-center items-center">
                  <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-emerald-600"></div>
                  <span className="ml-2 sm:ml-3">Loading...</span>
                </div>
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td
                colSpan={columns.length + (renderActions ? 1 : 0)}
                className="text-center text-red-500 py-8 text-xs sm:text-sm"
              >
                {error}
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (renderActions ? 1 : 0)}
                className="text-center text-gray-500 py-8 text-xs sm:text-sm"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item, index) => (
              <tr key={actualGetRowKey(item, index)} className={getRowClass(index)}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`${cellPadding} ${column.className || ''} text-xs sm:text-sm`}
                  >
                    {column.render ? column.render(item, index) : item[column.key]}
                  </td>
                ))}
                {renderActions && (
                  <td className={`${cellPadding}`}>
                    <div className="flex items-center gap-2 sm:gap-3 min-h-[44px]">
                      {renderActions(item, index)}
                    </div>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
