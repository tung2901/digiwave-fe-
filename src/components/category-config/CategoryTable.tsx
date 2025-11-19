import React, {
  HTMLProps,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { cloneDeep } from "lodash";

type Props = {
  data: any[];
  columns: any[];
  onRowClick?: (row: any) => void;
  enableRowSelection?: boolean;
  enableIndexColumn?: boolean;
};

function IndeterminateCheckbox({
  indeterminate,
  className = "",
  ...rest
}: { indeterminate?: boolean } & HTMLProps<HTMLInputElement>) {
  const ref = React.useRef<HTMLInputElement>(null!);

  React.useEffect(() => {
    if (typeof indeterminate === "boolean") {
      ref.current.indeterminate = !rest.checked && indeterminate;
    }
  }, [ref, indeterminate]);

  return (
    <input
      type="checkbox"
      ref={ref}
      className={className + " cursor-pointer"}
      {...rest}
    />
  );
}

export const CategoryTable = forwardRef(
  (
    {
      columns,
      data,
      enableRowSelection = false,
      enableIndexColumn = false,
      onRowClick,
    }: Props,
    ref
  ) => {
    const rowSelectionColumn = {
      id: "select",
      header: ({ table }: any) => (
        <IndeterminateCheckbox
          {...{
            checked: table.getIsAllRowsSelected(),
            indeterminate: table.getIsSomeRowsSelected(),
            onChange: table.getToggleAllRowsSelectedHandler(),
          }}
        />
      ),
      cell: ({ row }: any) => (
        <div className="px-1">
          <IndeterminateCheckbox
            {...{
              checked: row.getIsSelected(),
              disabled: !row.getCanSelect(),
              indeterminate: row.getIsSomeSelected(),
              onChange: row.getToggleSelectedHandler(),
            }}
          />
        </div>
      ),
    };

    const indexColumn = {
      header: "STT",
      cell: ({ row }: any) => <span>{row.index + 1}</span>,
    };

    const renderedColumns = () => {
      const clone = cloneDeep(columns);
      if (enableIndexColumn) {
        clone.unshift(indexColumn);
      }
      if (enableRowSelection) {
        clone.unshift(rowSelectionColumn);
      }
      return clone;
    };

    const [rowSelection, setRowSelection] = useState({});

    const table = useReactTable({
      data,
      columns: renderedColumns(),
      getCoreRowModel: getCoreRowModel(),
      enableRowSelection: enableRowSelection,
      onRowSelectionChange: setRowSelection,
      state: {
        rowSelection,
      },
      manualPagination: true,
    });

    useImperativeHandle(ref, () => ({
      getTableData: () => {
        return {
          data: data,
        };
      },
    }));

    return (
      <div>
        <div className="border border-gray-20">
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-5">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="text-gray-950 text-sm">
                  {headerGroup.headers.map((header) => (
                    <th
                      className="text-start text-sm text-[#808080] font-medium py-3 px-4"
                      key={header.id}
                      style={{
                        width:
                          header.getSize() !== 150 ? header.getSize() : "auto",
                      }}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  className="border-b border-gray-20 hover:bg-blue-5 cursor-pointer"
                  key={row.id}
                  onClick={() => onRowClick?.(row)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td className="py-3 px-4" key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
);

CategoryTable.displayName = "CategoryTable";
