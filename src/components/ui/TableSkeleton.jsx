import React from 'react';
import { Skeleton } from './Skeleton';
import { Card } from './Card';

export function TableSkeleton({ rows = 5, hasHeader = true }) {
  return (
    <Card glass className="p-0 overflow-hidden w-full">
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse">
          {hasHeader && (
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <th className="px-6 py-4"><Skeleton className="h-4 w-24" /></th>
                <th className="px-6 py-4 hidden sm:table-cell"><Skeleton className="h-4 w-32" /></th>
                <th className="px-6 py-4 hidden md:table-cell"><Skeleton className="h-4 w-20" /></th>
                <th className="px-6 py-4"><Skeleton className="h-4 w-20" /></th>
                <th className="px-6 py-4 text-right hidden xs:table-cell"><Skeleton className="h-4 w-8 ml-auto" /></th>
              </tr>
            </thead>
          )}
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {Array.from({ length: rows }).map((_, i) => (
              <tr key={i}>
                 <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />
                      <div className="flex flex-col gap-1.5">
                         <Skeleton className="h-4 w-32" />
                         <Skeleton className="h-2 w-20 sm:hidden" />
                      </div>
                    </div>
                 </td>
                 <td className="px-6 py-4 hidden sm:table-cell"><Skeleton className="h-4 w-24" /></td>
                 <td className="px-6 py-4 hidden md:table-cell"><Skeleton className="h-4 w-16" /></td>
                 <td className="px-6 py-4"><Skeleton className="h-5 w-16 rounded-full" /></td>
                 <td className="px-6 py-4 text-right hidden xs:table-cell"><Skeleton className="h-4 w-4 ml-auto" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
