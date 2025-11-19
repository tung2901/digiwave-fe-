"use client";
import { useScanReport } from "@/hooks/scan/report/useScanReport";
import { FileStatus, PAGE_SIZE } from "@/types/file";
import { get } from "lodash";
import {
  CircleCheckBig,
  EyeIcon,
  FileScan,
  FolderInput,
  ScanText,
} from "lucide-react";
import React, { useMemo } from "react";
import { StatisticCard } from "./StatisticCard";
import moment from "moment";
import { CommonTable } from "../common/CommonTable";
import { ColumnDef } from "@tanstack/react-table";
import { StatisticPersonalTab } from "@/components/scan/reports/StatisticPersonalTab";
import { PageSizeSelect } from "../scan/reports/PageSizeSelect";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { totalA4Equivalent, truncateString } from "@/lib/utils";
import { useScanAdjustReport } from "@/hooks/scan/scan-adjust/useScanAdjustReport";

export const ScanAdjustReportContent = () => {
  const {
    scanFileReport,
    filterStartDate,
    filterEndDate,
    setFilterStartDate,
    setFilterEndDate,
    setUserIdSelected,
    userReportDatas,
    totalUsers,
    setPage,
    setPageSize,
    page,
    pageSize,
    totalPage,
    isAdmin,
    isGuest,
    files,
    filesPageSize,
    filesPage,
    filesTotalPage,
    filesTotal,
    setFilesPage,
    setFilesPageSize,
    filterPageSize,
    setFilterPageSize,
  } = useScanAdjustReport();

  const handleOnChangeUserSelect = (value: string) => {
    setUserIdSelected(value);
  };
  const handleOnChangeEndDateSelect = (value: any) => {
    setFilterEndDate(moment(value));
  };
  const handleOnChangeStartDateSelect = (value: any) => {
    setFilterStartDate(moment(value));
  };

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: "username",
      header: "Người dùng",
    },
    {
      accessorKey: "SCAN",
      header: "Scan",
    },
    {
      accessorKey: "PENDING_VERIFICATION_SCAN",
      header: "Đợi duyệt scan",
    },
    {
      accessorKey: "VERIFICATION_SCAN",
      header: "Đã duyệt scan",
    },
    {
      accessorKey: "PENDING_VERIFICATION_INPUT_DATA",
      header: "Đợi duyệt nhập liệu",
    },
    {
      accessorKey: "VERIFICATION_INPUT_DATA",
      header: "Đã duyệt nhập liệu",
    },
    {
      accessorKey: "TOTAL",
      header: "Tổng cộng",
    },
  ];

  const filesColumns: ColumnDef<any>[] = [
    {
      accessorKey: "name",
      header: "Tên tài liệu",
    },
    {
      accessorKey: "path",
      header: "Đường dẫn",
      cell: ({ row }) => {
        return truncateString(
          get(row, "original.path", "--"),
          get(row, "original.path", "--")?.length - 1 || 0,
          12,
          12
        );
      },
    },
    {
      accessorKey: "A0",
      header: "A0",
      cell: ({ row }) => {
        return <div>{get(row, `original.metadata['${PAGE_SIZE.A0}']`, 0)}</div>;
      },
    },
    {
      accessorKey: "A1",
      header: "A1",
      cell: ({ row }) => {
        return <div>{get(row, `original.metadata['${PAGE_SIZE.A1}']`, 0)}</div>;
      },
    },
    {
      accessorKey: "A2",
      header: "A2",
      cell: ({ row }) => {
        return <div>{get(row, `original.metadata['${PAGE_SIZE.A2}']`, 0)}</div>;
      },
    },
    {
      accessorKey: "A3",
      header: "A3",
      cell: ({ row }) => {
        return <div>{get(row, `original.metadata['${PAGE_SIZE.A3}']`, 0)}</div>;
      },
    },
    {
      accessorKey: "A4",
      header: "A4",
      cell: ({ row }) => {
        return <div>{get(row, `original.metadata['${PAGE_SIZE.A4}']`, 0)}</div>;
      },
    },
    {
      accessorKey: "total",
      header: "Tổng quy đổi A4",
      cell: ({ row }) => {
        const A0 = get(row, `original.metadata['${PAGE_SIZE.A0}']`, 0);
        const A1 = get(row, `original.metadata['${PAGE_SIZE.A1}']`, 0);
        const A2 = get(row, `original.metadata['${PAGE_SIZE.A2}']`, 0);
        const A3 = get(row, `original.metadata['${PAGE_SIZE.A3}']`, 0);
        const A4 = get(row, `original.metadata['${PAGE_SIZE.A4}']`, 0);
        const total = A0 * 16 + A1 * 8 + A2 * 4 + A3 * 2 + A4;
        return <div>{total}</div>;
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        return (
          <EyeIcon
            size={16}
            // onClick={() => handleClickUser(row.original)}
          />
        );
      },
    },
  ];

  const scanFileStatistic = useMemo(() => {
    let results = {};
    results = {
      totalErrors: {
        value: get(scanFileReport, `totalErrorFiles`) || 0,
        label: "Tổng số tài liệu lỗi",
        icon: (
          <ScanText className="text-gray-60" width={16} height={16}></ScanText>
        ),
      },
      totalReupload: {
        value: get(scanFileReport, `totalReuploadActions`) || 0,
        label: "Tổng số tài liệu đã tải lại/ sửa",
        icon: (
          <FolderInput
            className="text-gray-60"
            width={16}
            height={16}
          ></FolderInput>
        ),
      },
      totalA4Page: {
        value: totalA4Equivalent(get(scanFileReport, `filePageSizes`, {})) || 0,
        label: "Tổng số trang A4 đã tải lại",
        icon: (
          <CircleCheckBig
            className="text-gray-60"
            width={16}
            height={16}
          ></CircleCheckBig>
        ),
      },
    };
    return results;
  }, [scanFileReport]);

  return (
    <>
      <div className="p-6 border border-gray-20 bg-gray-5 h-max w-full mb-4">
        <div className="grid grid-cols-3 gap-4 w-full mb-6">
          {Object.entries(scanFileStatistic).map(([key, value]) => (
            <StatisticCard key={key} data={value}></StatisticCard>
          ))}
        </div>
        <StatisticPersonalTab
          report={scanFileReport || {}}
          onChangeEndDateSelect={handleOnChangeEndDateSelect}
          onChangeStartDateSelect={handleOnChangeStartDateSelect}
          onChangeUserSelect={handleOnChangeUserSelect}
          startDate={filterStartDate}
          endDate={filterEndDate}
          showUserSelect={isAdmin || isGuest}
          showFileTypeChart={false}
          isScanAdjust
        />
      </div>

      <div className="mt-4">
        <CommonTable
          data={files ?? []}
          columns={filesColumns}
          page={filesPage}
          totalDocs={filesTotal}
          totalPage={filesTotalPage}
          docsPerPage={filesPageSize}
          onPageChange={setFilesPage}
          onPageSizeChange={setFilesPageSize}
          enableIndexColumn
        />
      </div>
    </>
  );
};
