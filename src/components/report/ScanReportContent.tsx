'use client'
import { useScanReport } from '@/hooks/scan/report/useScanReport'
import { FileStatus, ScanReportStatus, PAGE_SIZE } from '@/types/file'
import { get } from 'lodash'
import {
  CircleCheckBig,
  EyeIcon,
  FileScan,
  FolderInput,
  ScanText
} from 'lucide-react'
import React, { useMemo, useState } from 'react'
import { StatisticCard } from './StatisticCard'
import moment from 'moment'
import { CommonTable } from '../common/CommonTable'
import { ColumnDef } from '@tanstack/react-table'
import { StatisticPersonalTab } from '@/components/scan/reports/StatisticPersonalTab'
import { PageSizeSelect } from '../scan/reports/PageSizeSelect'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { totalA4Equivalent, truncateString } from '@/lib/utils'
import { Button } from '../common/Button'
import { ALL_OPTION } from '@/const/default'
import { PDFViewerDialog } from '../common/PDFViewerDialog'
import { Divider } from '../common/Divider'
import { ScanFailModal } from './ScanFailModal'

export const ScanReportContent = () => {
  const {
    scanFileReport,
    filterStartDate,
    filterEndDate,
    userIdSelected,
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
    downloadUploadReport,
    showFile,
    showFileDialog,
    setShowFileDialog,
    handleShowFile
  } = useScanReport()

  const [failScanModal, setFailScanModal] = useState(false)

  const handleFailScanModal = () => {
    setFailScanModal(true)
  }

  const handleOnChangeUserSelect = (value: string) => {
    setUserIdSelected(value)
  }
  const handleOnChangeEndDateSelect = (value: any) => {
    setFilterEndDate(moment(value))
  }
  const handleOnChangeStartDateSelect = (value: any) => {
    setFilterStartDate(moment(value))
  }

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'username',
      header: 'Người dùng'
    },
    {
      accessorKey: 'TOTAL_SCAN_FILE',
      header: 'Đã tải lên'
    },
    {
      accessorKey: 'TOTAL_ADJUSTED_FILE',
      header: 'Đã được hiệu chỉnh'
    },
    {
      accessorKey: 'PENDING_VERIFICATION_SCAN',
      header: 'Đợi duyệt scan'
    },
    {
      accessorKey: 'VERIFICATION_SCAN',
      header: 'Đang duyệt scan'
    },
    {
      accessorKey: 'PENDING_VERIFICATION_INPUT_DATA',
      header: 'Đợi duyệt nhập liệu'
    },
    {
      accessorKey: 'VERIFICATION_INPUT_DATA',
      header: 'Đang duyệt nhập liệu'
    },
    {
      accessorKey: 'DONE',
      header: 'Đã hoàn thành'
    }
  ]

  const filesColumns: ColumnDef<any>[] = [
    {
      accessorKey: 'name',
      header: 'Tên tài liệu'
    },
    {
      accessorKey: 'path',
      header: 'Đường dẫn',
      cell: ({ row }) => {
        return truncateString(
          get(row, 'original.path', '--'),
          get(row, 'original.path', '--')?.length - 1 || 0,
          12,
          12
        )
      }
    },
    {
      accessorKey: 'A0',
      header: 'A0',
      cell: ({ row }) => {
        return <div>{get(row, `original.metadata['${PAGE_SIZE.A0}']`, 0)}</div>
      }
    },
    {
      accessorKey: 'A1',
      header: 'A1',
      cell: ({ row }) => {
        return <div>{get(row, `original.metadata['${PAGE_SIZE.A1}']`, 0)}</div>
      }
    },
    {
      accessorKey: 'A2',
      header: 'A2',
      cell: ({ row }) => {
        return <div>{get(row, `original.metadata['${PAGE_SIZE.A2}']`, 0)}</div>
      }
    },
    {
      accessorKey: 'A3',
      header: 'A3',
      cell: ({ row }) => {
        return <div>{get(row, `original.metadata['${PAGE_SIZE.A3}']`, 0)}</div>
      }
    },
    {
      accessorKey: 'A4',
      header: 'A4',
      cell: ({ row }) => {
        return <div>{get(row, `original.metadata['${PAGE_SIZE.A4}']`, 0)}</div>
      }
    },
    {
      accessorKey: 'A5',
      header: 'A5',
      cell: ({ row }) => {
        return <div>{get(row, `original.metadata['${PAGE_SIZE.A5}']`, 0)}</div>
      }
    },
    {
      accessorKey: 'total',
      header: 'Tổng quy đổi A4',
      cell: ({ row }) => {
        const A0 = get(row, `original.metadata['${PAGE_SIZE.A0}']`, 0)
        const A1 = get(row, `original.metadata['${PAGE_SIZE.A1}']`, 0)
        const A2 = get(row, `original.metadata['${PAGE_SIZE.A2}']`, 0)
        const A3 = get(row, `original.metadata['${PAGE_SIZE.A3}']`, 0)
        const A4 = get(row, `original.metadata['${PAGE_SIZE.A4}']`, 0)
        const A5 = Math.round(
          get(row, `original.metadata['${PAGE_SIZE.A5}']`, 0) / 2
        )
        const total = A0 * 16 + A1 * 8 + A2 * 4 + A3 * 2 + A4 + A5
        return <div>{total}</div>
      }
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        return (
          <EyeIcon size={16} onClick={() => handleShowFile(row.original)} />
        )
      }
    }
  ]

  const scanStatistic = useMemo(
    () => ({
      isScanned: {
        value: get(scanFileReport, `fileStatuses.${FileStatus.SCAN}`, 0),
        label: 'Tài liệu Scanner đã upload',
        icon: (
          <ScanText className="text-gray-60" width={16} height={16}></ScanText>
        )
      },
      totalAdjusted: {
        value: get(
          scanFileReport,
          `fileStatuses.${ScanReportStatus.TOTAL_ADJUSTED_FILE}`
        ),
        label: 'Tài liệu đã được hiệu chỉnh (trong thư mục gốc)',
        icon: (
          <FileScan className="text-gray-60" width={16} height={16}></FileScan>
        )
      },
      scanVerify: {
        value:
          get(
            scanFileReport,
            `fileStatuses.${FileStatus.PENDING_VERIFICATION_SCAN}`,
            0
          ) +
          get(
            scanFileReport,
            `fileStatuses.${FileStatus.VERIFICATION_SCAN}`,
            0
          ),
        label: 'Đang kiểm duyệt scan',
        icon: (
          <FolderInput
            className="text-gray-60"
            width={16}
            height={16}
          ></FolderInput>
        )
      }
    }),
    [scanFileReport]
  )

  const adminScanStatistic = useMemo(
    () => ({
      isScanned: {
        value: get(scanFileReport, `fileStatuses.${FileStatus.SCAN}`, 0),
        label: 'Tài liệu Scanner đã upload',
        icon: (
          <ScanText className="text-gray-60" width={16} height={16}></ScanText>
        )
      },
      totalAdjusted: {
        value: get(
          scanFileReport,
          `fileStatuses.${ScanReportStatus.TOTAL_ADJUSTED_FILE}`
        ),
        label: 'Tài liệu đã được hiệu chỉnh (trong thư mục gốc)',
        icon: (
          <FileScan className="text-gray-60" width={16} height={16}></FileScan>
        )
      },
      scanVerify: {
        value:
          get(
            scanFileReport,
            `fileStatuses.${FileStatus.PENDING_VERIFICATION_SCAN}`,
            0
          ) +
          get(
            scanFileReport,
            `fileStatuses.${FileStatus.VERIFICATION_SCAN}`,
            0
          ),
        label: 'Đang kiểm duyệt scan',
        icon: (
          <FolderInput
            className="text-gray-60"
            width={16}
            height={16}
          ></FolderInput>
        )
      },
      scanCompleted: {
        value: get(
          scanFileReport,
          `fileStatuses.${ScanReportStatus.TOTAL_DONE_SCAN}`,
          0
        ),
        label: 'Kiểm duyệt scan thành công',
        icon: (
          <CircleCheckBig
            className="text-gray-60"
            width={16}
            height={16}
          ></CircleCheckBig>
        )
      },
      scanFail: {
        value: get(
          scanFileReport,
          `fileStatuses.${FileStatus.FAILED_VERIFICATION_SCAN}`,
          0
        ),
        label: 'Kiểm duyệt scan thất bại',
        icon: (
          <FileScan className="text-gray-60" width={16} height={16}></FileScan>
        ),
        onClick: handleFailScanModal
      },
      totalA4ScanCompleted: {
        value: get(
          scanFileReport,
          `fileStatuses.${ScanReportStatus.TOTAL_A4_DONE_SCAN}`,
          0
        ),
        label: 'Tổng số trang A4 được chấp nhận',
        icon: (
          <CircleCheckBig
            className="text-gray-60"
            width={16}
            height={16}
          ></CircleCheckBig>
        )
      },
      totalA4ScanFailed: {
        value: get(
          scanFileReport,
          `fileStatuses.${ScanReportStatus.TOTAL_A4_FAIL_SCAN}`,
          0
        ),
        label: 'Tổng số trang A4 bị báo lỗi',
        icon: (
          <CircleCheckBig
            className="text-gray-60"
            width={16}
            height={16}
          ></CircleCheckBig>
        )
      }
    }),
    [scanFileReport]
  )

  return (
    <>
      <PDFViewerDialog
        file={showFile}
        show={showFileDialog}
        onClose={() => setShowFileDialog(false)}
      />
      <ScanFailModal
        show={failScanModal}
        onClose={() => setFailScanModal(false)}
      />
      <div className="p-6 border border-gray-20 bg-gray-5 h-max w-full mb-4">
        {(isAdmin || isGuest) && (
          <div className="border border-gray-20 bg-gray-0 h-full flex flex-col mb-4 p-4">
            <div className="text-center text-sm font-medium text-gray-60">
              Tỉ lệ hoàn thành scan
            </div>
            <div className="font-medium text-displaySm text-gray-100 mt-2 text-center">
              {get(
                scanFileReport,
                `fileStatuses.${ScanReportStatus.TOTAL_A4_DONE_SCAN}`,
                0
              )}{' '}
              / {get(scanFileReport, 'projectScanAmount', 0)}
            </div>
          </div>
        )}
        <div className="grid grid-cols-4 gap-4 w-full">
          {Object.entries(
            isAdmin || isGuest ? adminScanStatistic : scanStatistic
          ).map(([key, value]) => (
            <StatisticCard key={key} data={value}></StatisticCard>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 w-full mb-8">
          <div className="border border-gray-20 bg-gray-0 h-full flex flex-col mt-4">
            <div className="text-center text-sm font-medium flex flex-col p-3">
              <div className="text-gray-60">Tổng số trang A4 đã upload</div>
              <div className="font-medium text-displaySm text-gray-100 mt-2">
                {totalA4Equivalent(
                  get(scanFileReport, `scanFilePageSizes`, {})
                )}
              </div>
            </div>
            <Divider />

            <div className="grid grid-cols-3 gap-3 w-full mt-3">
              {Object.keys(PAGE_SIZE).map((key) => {
                const pageSize = get(PAGE_SIZE, [key], '')
                return (
                  <div
                    key={pageSize}
                    className="flex items-center justify-center gap-x-2"
                  >
                    <div className="text-gray-60 text-sm">{pageSize}:</div>
                    <div className="font-semibold">
                      {get(scanFileReport, `scanFilePageSizes.${pageSize}`, 0)}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="border border-gray-20 bg-gray-0 h-full flex flex-col mt-4">
            <div className="text-center text-sm font-medium flex flex-col p-3">
              <div className="text-gray-60">Tổng số trang A4 đã hiệu chỉnh</div>
              <div className="font-medium text-displaySm text-gray-100 mt-2">
                {totalA4Equivalent(
                  get(scanFileReport, `adjustedFilePageSizes`, {})
                )}
              </div>
            </div>
            <Divider />

            <div className="grid grid-cols-3 gap-3 w-full mt-3">
              {Object.keys(PAGE_SIZE).map((key) => {
                const pageSize = get(PAGE_SIZE, [key], '')
                return (
                  <div
                    key={pageSize}
                    className="flex items-center justify-center gap-x-2"
                  >
                    <div className="text-gray-60 text-sm">{pageSize}:</div>
                    <div className="font-semibold">
                      {get(
                        scanFileReport,
                        `adjustedFilePageSizes.${pageSize}`,
                        0
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <StatisticPersonalTab
          report={scanFileReport || {}}
          onChangeEndDateSelect={handleOnChangeEndDateSelect}
          onChangeStartDateSelect={handleOnChangeStartDateSelect}
          onChangeUserSelect={handleOnChangeUserSelect}
          startDate={filterStartDate}
          endDate={filterEndDate}
          showUserSelect={isAdmin || isGuest}
          isScanner={!isAdmin && !isGuest}
        />
      </div>

      <Tabs defaultValue="files-report">
        <div className="flex justify-between w-full">
          <TabsList>
            {(isAdmin || isGuest) && (
              <TabsTrigger value="users-report">
                Số liệu theo người dùng
              </TabsTrigger>
            )}
            <TabsTrigger value="files-report">
              Tài liệu theo kích cỡ
            </TabsTrigger>
          </TabsList>
          <div>
            <Button
              className="bg-blue-50 text-white rounded-sm"
              onClick={downloadUploadReport}
              disabled={!userIdSelected || userIdSelected === ALL_OPTION.value}
            >
              Thống kê tài liệu theo người tải lên
            </Button>
          </div>
        </div>
        {(isAdmin || isGuest) && (
          <TabsContent value="users-report">
            <div className="mt-4">
              <CommonTable
                data={userReportDatas}
                columns={columns}
                page={page}
                totalDocs={totalUsers}
                totalPage={totalPage}
                docsPerPage={pageSize}
                onPageChange={(page) => setPage(page)}
                onPageSizeChange={(pageSize) => setPageSize(pageSize)}
                enableIndexColumn
              />
            </div>
          </TabsContent>
        )}
        <TabsContent value="files-report">
          <div className="border-gray-20 bg-gray-5 border w-full p-6 mt-4">
            <div className="w-full flex items-center justify-between">
              <div className="font-semibold">Bảng tài liệu theo kích cỡ</div>
              <div className="w-[320px]">
                <PageSizeSelect
                  onChange={setFilterPageSize}
                  value={filterPageSize}
                />
              </div>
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
          </div>
        </TabsContent>
      </Tabs>
    </>
  )
}
