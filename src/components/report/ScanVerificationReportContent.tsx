import { useScanVerificationReport } from '@/hooks/verification/report/useScanVerificationReport'
import { FileAction } from '@/types/file'
import { get } from 'lodash'
import React, { useMemo } from 'react'
import { StatisticCard } from './StatisticCard'
import { StatisticPersonalTab } from '../data-input-management/report/StatisticPersonalTab'
import { StatisticVerification } from '../verification/report/StatisticVerification'
import moment from 'moment'

export const ScanVerificationReportContent = () => {
  const {
    scanVerificationReport,
    filterStartDate,
    filterEndDate,
    setFilterStartDate,
    setFilterEndDate,
    setUserIdSelected,
    isAdmin,
    isGuest
  } = useScanVerificationReport()

  const handleOnChangeUserSelect = (value: string) => {
    setUserIdSelected(value)
  }
  const handleOnChangeEndDateSelect = (value: any) => {
    setFilterEndDate(moment(value))
  }
  const handleOnChangeStartDateSelect = (value: any) => {
    setFilterStartDate(moment(value))
  }

  const scanVerificationStatistic = useMemo(() => {
    let results = {}
    const doneFiles = get(
      scanVerificationReport,
      `${FileAction.MARK_DONE_SCAN_VERIFICATION}`,
      0
    )
    const failedFiles = get(
      scanVerificationReport,
      `${FileAction.MARK_FAIL_SCAN_VERIFICATION}`,
      0
    )
    const totalFiles = doneFiles + failedFiles
    const totalA4Pages =
      get(
        scanVerificationReport,
        `filePageCount.${FileAction.MARK_DONE_SCAN_VERIFICATION}`,
        0
      ) +
      get(
        scanVerificationReport,
        `filePageCount.${FileAction.MARK_FAIL_SCAN_VERIFICATION}`,
        0
      )
    results = {
      // isScaned: {
      //   value: get(
      //     scanVerificationReport,
      //     `${FileAction.RECEIVE_SCAN_VERIFICATION}`,
      //     0
      //   ),
      //   label: 'File đã nhận'
      // },
      verifyingFiles: {
        value: get(scanVerificationReport, `verifyingFileCount`, 0),
        label: 'File đang kiểm duyệt'
      },
      // scanVerified: {
      //   value: totalFiles,
      //   label: 'Số lần kiểm duyệt'
      // },
      scanRedo: {
        value: doneFiles,
        label: 'Kiểm duyệt scan thành công'
      },
      scanCompleted: {
        value: failedFiles,
        label: 'Kiểm duyệt scan thất bại'
      },
      totalA4Pages: {
        value: totalA4Pages,
        label: 'Tổng số trang A4 đã kiểm duyệt'
      }
      // totalCompletedA4Page: {
      //   value: get(
      //     scanVerificationReport,
      //     `filePageCount.${FileAction.MARK_DONE_SCAN_VERIFICATION}`,
      //     0
      //   ),
      //   label: 'Số trang A4 chấp thuận'
      // },
      // totalFailedA4Page: {
      //   value: get(
      //     scanVerificationReport,
      //     `filePageCount.${FileAction.MARK_FAIL_SCAN_VERIFICATION}`,
      //     0
      //   ),
      //   label: 'Số trang A4 đánh lỗi'
      // }
    }
    return results
  }, [scanVerificationReport])
  return (
    <div className="p-6 border border-gray-20 bg-gray-5 h-max w-full">
      <div className="grid grid-cols-4 gap-4 w-full">
        {Object.entries(scanVerificationStatistic).map(([key, value]) => (
          <StatisticCard key={key} data={value}></StatisticCard>
        ))}
      </div>
      <StatisticVerification
        report={scanVerificationReport || {}}
        onChangeEndDateSelect={handleOnChangeEndDateSelect}
        onChangeStartDateSelect={handleOnChangeStartDateSelect}
        onChangeUserSelect={handleOnChangeUserSelect}
        startDate={filterStartDate}
        endDate={filterEndDate}
        showUserSelect={isAdmin || isGuest}
        verificationType="scan"
      />
    </div>
  )
}
