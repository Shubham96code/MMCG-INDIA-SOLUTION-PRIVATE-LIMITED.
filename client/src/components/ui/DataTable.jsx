import React from 'react';
import { Inbox } from 'lucide-react';
import { SkeletonBlock } from './MotionPrimitives';

/**
 * Accessible Light-Theme responsive data table wrapper (Modern Web Guidance).
 */
export function DataTable({
  label,
  columns,
  rows,
  rowKey,
  loading = false,
  emptyTitle = 'No records yet',
  emptyDescription = 'Records will appear here as activity is recorded.',
  renderRow,
}) {
  if (loading) {
    return (
      <div className="space-y-2.5 p-5">
        <SkeletonBlock className="h-9 w-full" />
        <SkeletonBlock className="h-12 w-full" />
        <SkeletonBlock className="h-12 w-full" />
        <SkeletonBlock className="h-12 w-full" />
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8EDF2] bg-[#F7FAFC] text-[#718096]">
          <Inbox className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="mt-3.5 text-[0.95rem] font-semibold text-[#123B45]">{emptyTitle}</p>
        <p className="mt-1 max-w-sm text-[0.84rem] text-[#718096]">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={label}
      className="max-w-full overflow-x-auto focus-visible:outline-offset-[-2px]"
    >
      <table className="w-full min-w-[680px] border-separate border-spacing-0 text-left text-[0.86rem]">
        <thead className="sticky top-0 z-10 bg-[#F7FAFC]">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key || col.label}
                scope="col"
                className={`whitespace-nowrap border-b border-[#E8EDF2] px-4 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.07em] text-[#718096] ${
                  col.className || ''
                }`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F1F5F9] bg-white">
          {rows.map((row, idx) => (
            <React.Fragment key={rowKey ? rowKey(row, idx) : idx}>
              {renderRow(row, idx)}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
