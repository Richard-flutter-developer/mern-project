import React from 'react';
import { Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

export const DataTable = ({
  columns = [],
  data = [],
  isLoading = false,
  emptyMessage = 'No records found',
  emptySubtext,
  emptyAction,
  pagination,
  onPageChange,
  density = 'normal',
  stickyHeader = false,
  onRowClick,
  className = '',
  headerClassName = '',
  showSerialNo = true,
}) => {
  const isCompact = density === 'compact';

  const hasSerialCol = columns.some(
    (c) =>
      c.header === 'S.No' ||
      c.header === 'S.No.' ||
      c.header === '#' ||
      c.accessor === 'serialNo' ||
      c.id === 'serialNo'
  );

  const effectiveColumns = React.useMemo(() => {
    if (!showSerialNo || hasSerialCol) return columns;
    const page = Number(pagination?.page) || 1;
    const limit = Number(pagination?.limit) || Number(pagination?.pageSize) || (data.length > 0 ? data.length : 20);
    const serialCol = {
      header: 'S.No',
      width: '64px',
      align: 'center',
      className: 'w-16 text-center',
      cellClassName: 'font-mono text-neutral-500 font-semibold text-[11px] text-center w-16',
      render: (_row, idx) => ((page - 1) * limit) + idx + 1,
    };
    return [serialCol, ...columns];
  }, [columns, showSerialNo, hasSerialCol, pagination?.page, pagination?.limit, pagination?.pageSize, data.length]);

  return (
    <div
      className={`w-full bg-white rounded-2xl border border-neutral-200/90 shadow-card-clean overflow-hidden flex flex-col ${className}`}
    >
      <div className="overflow-x-auto w-full touch-pan-x overscroll-x-contain scrollbar-thin">
        <table className="w-full text-left text-xs text-neutral-800 border-collapse">
          <thead
            className={`bg-[#18191B] text-white border-b border-neutral-800 text-[11px] font-bold uppercase tracking-wider ${
              stickyHeader ? 'sticky top-0 z-10' : ''
            } ${headerClassName}`}
          >
            <tr>
              {effectiveColumns.map((col, idx) => (
                <th
                  key={idx}
                  className={`${isCompact ? 'px-4 py-3' : 'px-5 py-3.5'} text-white font-bold tracking-wider ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                  } ${col.className || ''}`}
                  style={col.width ? { width: col.width } : {}}
                >
                  <span className="text-white font-bold tracking-wider inline-block">
                    {col.header}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-normal">
            {isLoading ? (
              <tr>
                <td colSpan={effectiveColumns.length} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2.5">
                    <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
                    <span className="text-xs font-medium text-slate-500">
                      Loading records...
                    </span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={effectiveColumns.length} className="px-6 py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto text-center">
                    <p className="text-xs font-semibold text-slate-700">{emptyMessage}</p>
                    {emptySubtext && (
                      <p className="text-[11px] text-slate-400 mt-1">{emptySubtext}</p>
                    )}
                    {emptyAction && <div className="mt-3">{emptyAction}</div>}
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, rowIdx) => (
                <tr
                  key={row._id || row.id || rowIdx}
                  onClick={(e) => {
                    if (e.target.closest('button, a, input, select, textarea, [data-prevent-row-click]')) {
                      return;
                    }
                    if (onRowClick) onRowClick(row, e);
                  }}
                  title={onRowClick ? 'Click row to view details' : undefined}
                  className={`transition-colors ${
                    onRowClick ? 'cursor-pointer hover:bg-neutral-50/90 group/row' : 'hover:bg-slate-50/50'
                  }`}
                >
                  {effectiveColumns.map((col, colIdx) => (
                    <td
                      key={colIdx}
                      className={`${isCompact ? 'px-4 py-2.5' : 'px-5 py-3'} whitespace-nowrap ${
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                      } ${col.cellClassName || ''}`}
                    >
                      {col.render ? col.render(row, rowIdx) : row[col.accessor]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3 bg-slate-50/50 border-t border-slate-200/80 text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-900">{pagination.page}</span> of{' '}
            <span className="font-semibold text-slate-900">{pagination.totalPages}</span> pages{' '}
            {pagination.total !== undefined && (
              <span className="text-slate-400">({pagination.total} total items)</span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onPageChange && onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <button
              onClick={() => onPageChange && onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
