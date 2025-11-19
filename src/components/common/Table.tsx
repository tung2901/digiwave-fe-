// CommonTable.jsx
import React from "react";

export const Table = ({ columns, data }: { columns: any[]; data: any[] }) => {
  return (
    <table className="w-full rounded-lg">
      <thead className="mb-2 border-b bg-gray-10">
        <tr className="text-gray-950 text-sm">
          {columns.map((col, index) => (
            <th className="text-start px-8 py-4 font-medium" key={index}>
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, rowIndex) => (
          <tr key={rowIndex} className="border-b border-gray-20">
            {columns.map((col, colIndex) => (
              <td className="px-8 py-4" key={colIndex}>
                {row[col]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
