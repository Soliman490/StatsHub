import type { ReactNode } from 'react';

interface TableColumn {
  label: string;
  align?: 'left' | 'center' | 'right';
}

interface TableProps {
  headers: (string | TableColumn)[];
  children: ReactNode;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyMessage?: string;
}

const Table: React.FC<TableProps> = ({ headers, children, isLoading, isEmpty, emptyMessage = 'No results found.' }) => {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden shadow-lg">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-900/60 sticky top-0 z-10">
            <tr>
              {headers.map((header) => {
                const label = typeof header === 'string' ? header : header.label;
                const align = typeof header === 'string' ? 'left' : header.align ?? 'left';
                return (
                  <th
                    key={label}
                    className={`px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-700 text-${align}`}
                  >
                    {label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700/50">
            {isLoading ? (
              <tr>
                <td colSpan={headers.length} className="text-center text-green-400 py-8">
                  Loading...
                </td>
              </tr>
            ) : isEmpty ? (
              <tr>
                <td colSpan={headers.length} className="text-center text-gray-500 py-12">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Table;