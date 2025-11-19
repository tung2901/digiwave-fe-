import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import React, { HTMLProps, useEffect, useMemo, useState } from "react";
import { VerticalDivider } from "./VerticalDivider";
import { NoData } from "./NoData";
import { cloneDeep, set, size } from "lodash";
import classNames from "classnames";
import { DEFAULT_DOCS_PER_PAGE } from "@/const/default";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { DOCS_PER_PAGE_OPTIONS } from "@/const/table";
import { createArrayFrom1ToN } from "@/util/helper";
import { ReactTableScroll } from "react-table-scroll";

type Props = {
  data: any[];
  columns: any[];
  page?: number;
  totalPage?: number;
  totalDocs?: number;
  docsPerPage?: number;
  selectedRow?: { [key: number]: boolean };
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  onRowClick?: (row: any) => void;
  onRowDoubleClick?: (row: any) => void;
  onRowSelection?: (row: any) => void;
  enableRowSelection?: boolean;
  enableIndexColumn?: boolean;
  disableFooter?: boolean;
  disableBorder?: boolean;
  manualPagination?: boolean;
  disableDefaultRowSelection?: boolean;
  disableRowHover?: boolean;
  disableDocsPerPage?: boolean;
  customClassname?: string;
};

export function IndeterminateCheckbox({
  indeterminate,
  className = "",
  ...rest
}: { indeterminate?: boolean } & HTMLProps<HTMLInputElement>) {
  const ref = React.useRef<HTMLInputElement>(null!);

  React.useEffect(() => {
    if (typeof indeterminate === "boolean") {
      ref.current.indeterminate = !rest.checked && indeterminate;
    }
  }, [ref, indeterminate, rest.checked]);

  return (
    <input
      type="checkbox"
      ref={ref}
      className={classNames(
        "cursor-pointer",
        className,
        rest.checked && "!accent-blue-50"
      )}
      {...rest}
    />
  );
}

export const CommonTable = ({
  columns,
  data,
  docsPerPage = DEFAULT_DOCS_PER_PAGE,
  totalPage,
  totalDocs,
  page = 1,
  // rowSelection,
  selectedRow,
  enableRowSelection = false,
  enableIndexColumn = false,
  onPageChange,
  onPageSizeChange,
  onRowClick,
  onRowSelection,
  onRowDoubleClick,
  disableFooter = false,
  disableBorder = false,
  disableDefaultRowSelection = false,
  manualPagination = true,
  disableRowHover = false,
  disableDocsPerPage = false,
  customClassname,
}: Props) => {
  const [pagination, setPagination] = useState({
    pageIndex: 0, //initial page index
    pageSize: docsPerPage,
  });
  const [rowSelection, setRowSelection] = useState({});
  const isEmpty = !data || data.length === 0;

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
      <IndeterminateCheckbox
        {...{
          checked: row.getIsSelected(),
          disabled: !row.getCanSelect(),
          indeterminate: row.getIsSomeSelected(),
          onChange: row.getToggleSelectedHandler(),
        }}
      />
    ),
    size: 36,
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
    if (
      enableRowSelection &&
      !disableDefaultRowSelection &&
      data &&
      data.length > 0
    ) {
      clone.unshift(rowSelectionColumn);
    }
    return clone;
  };

  const handleOnRowSelection = (row: any) => {
    setRowSelection(row);
    onRowSelection?.(row);
  };

  const table = useReactTable({
    data,
    columns: renderedColumns(),
    getCoreRowModel: getCoreRowModel(),
    enableRowSelection: enableRowSelection,
    onRowSelectionChange: handleOnRowSelection,
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    state: {
      rowSelection,
      pagination,
    },
    manualPagination: manualPagination,
  });

  const isFirstPage = useMemo(() => {
    return manualPagination ? page === 1 : !table.getCanPreviousPage();
  }, [manualPagination, page, table, totalPage, pagination]);

  const isLastPage = useMemo(() => {
    return manualPagination ? page === totalPage : !table.getCanNextPage();
  }, [manualPagination, page, table, totalPage, pagination]);

  const dataRange = useMemo(() => {
    if (!data) return "0 - 0";
    if (manualPagination && (!totalDocs || !totalPage || !docsPerPage))
      return "0 - 0";
    if (manualPagination)
      return page === totalPage
        ? `${docsPerPage! * (page! - 1) + 1} - ${
            totalDocs! - docsPerPage! * (page! - 1)
          }`
        : `${docsPerPage! * (page! - 1) + 1} - ${docsPerPage! * page!}`;
    return page === table.getPageCount()
      ? `${pagination.pageIndex * pagination.pageSize! + 1} - ${
          table.getRowCount() - pagination.pageIndex * pagination.pageSize!
        }`
      : `${pagination.pageIndex * pagination.pageSize! + 1} - ${
          (pagination.pageIndex + 1) * pagination.pageSize!
        }`;
  }, [
    totalDocs,
    totalPage,
    docsPerPage,
    data,
    manualPagination,
    page,
    table,
    pagination.pageIndex,
    pagination.pageSize,
  ]);

  const handleNextPage = () => {
    if (!isLastPage) {
      manualPagination ? onPageChange!(page! + 1) : table.nextPage();
    }
  };

  const handlePrevPage = () => {
    if (!isFirstPage) {
      manualPagination ? onPageChange!(page! - 1) : table.previousPage();
    }
  };

  const pageOptions = useMemo(() => {
    const options = createArrayFrom1ToN(
      manualPagination ? totalPage ?? 1 : table.getPageCount()
    );
    return options.map((option) => (
      <SelectItem key={option} value={option.toString()}>
        {option}
      </SelectItem>
    ));
  }, [manualPagination, table, totalPage, pagination]);

  useEffect(() => {
    selectedRow && setRowSelection(selectedRow ?? {});
  }, [selectedRow]);

  const tableFooter = (
    <div className="flex w-full text-sm font-normal bg-gray-5">
      <div className="flex items-center gap-x-1.5 px-4 py-3">
        {/* <div>
          Kết quả mỗi trang:{' '}
          {manualPagination ? docsPerPage : pagination.pageSize}
        </div>
        <ChevronDown size={16} /> */}
        <div className="grow">Kết quả mỗi trang: </div>
        <Select
          value={
            manualPagination
              ? docsPerPage.toString()
              : pagination.pageSize.toString()
          }
          onValueChange={(value) => {
            manualPagination
              ? onPageSizeChange?.(parseInt(value))
              : // : setPagination((prev) => set(prev, 'pageSize', value))
                table.setPageSize(Number(value));
          }}
          disabled={disableDocsPerPage || isEmpty}
        >
          <SelectTrigger className="border-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DOCS_PER_PAGE_OPTIONS.map((option) => (
              <SelectItem key={option} value={option.toString()}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <VerticalDivider />
      <div className="grow px-4 py-3 flex items-center justify-between">
        <div>
          {dataRange} trong số{" "}
          {manualPagination ? totalDocs : table.getRowCount()} kết quả
        </div>
        <div className="flex items-center gap-x-1.5">
          {/* <div>Trang {manualPagination ? page : pagination.pageIndex + 1}</div>
          <ChevronDown size={16} />
          <div>
            của {manualPagination ? totalPage : table.getPageCount()} trang
          </div> */}
          <div>Trang: </div>
          <Select
            value={
              manualPagination
                ? page.toString()
                : (pagination.pageIndex + 1).toString()
            }
            onValueChange={(value) => {
              manualPagination
                ? onPageChange?.(parseInt(value))
                : // : setPagination((prev) =>
                  //     set(prev, 'pageIndex', parseInt(value) + 1)
                  //   )
                  table.setPageIndex(page);
            }}
            disabled={isEmpty}
          >
            <SelectTrigger className="border-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {pageOptions}
              {/* {DOCS_PER_PAGE_OPTIONS.map((option) => (
                <SelectItem key={option} value={option.toString()}>
                  {option}
                </SelectItem>
              ))} */}
            </SelectContent>
          </Select>
        </div>
      </div>
      <VerticalDivider />
      <div
        className={classNames(
          "flex justify-center items-center p-3",
          isFirstPage || isEmpty
            ? "cursor-not-allowed opacity-50"
            : "cursor-pointer hover:bg-gray-10"
        )}
        onClick={!(isFirstPage || isEmpty) ? handlePrevPage : undefined}
      >
        <ChevronLeft size={20} />
      </div>
      <VerticalDivider />
      <div
        className={classNames(
          "flex justify-center items-center p-3",
          isLastPage || isEmpty
            ? "cursor-not-allowed opacity-50"
            : "cursor-pointer hover:bg-gray-10"
        )}
        onClick={!(isLastPage || isEmpty) ? handleNextPage : undefined}
      >
        <ChevronRight size={20} />
      </div>
    </div>
  );

  const buildTable = (
    <div
      className={classNames(
        !disableBorder && "border border-gray-20",
        "w-full overflow-y-auto",
        customClassname
      )}
    >
      <ReactTableScroll>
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
          {!isEmpty && (
            <tbody>
              {table.getRowModel().rows.map((row, index) => (
                <tr
                  className={classNames(
                    !disableRowHover && "hover:bg-blue-5 cursor-pointer",
                    ((index !== table.getRowModel().rows.length - 1 &&
                      disableFooter) ||
                      !disableFooter) &&
                      "border-b border-gray-20"
                  )}
                  key={row.id}
                  onClick={() => onRowClick?.(row)}
                  onDoubleClick={() => onRowDoubleClick?.(row)}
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
          )}
        </table>
      </ReactTableScroll>
      {isEmpty && (
        <div className="my-12">
          <NoData />
        </div>
      )}
      {!disableFooter && !isEmpty && tableFooter}
    </div>
  );

  return buildTable;
};
