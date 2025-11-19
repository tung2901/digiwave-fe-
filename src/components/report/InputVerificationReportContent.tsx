import React, { useMemo } from 'react'
import { StatisticVerification } from '../verification/report/StatisticVerification'
import { useInputVerificationReport } from '@/hooks/verification/report/useInputVerificationReport'
import moment from 'moment'
import { StatisticCard } from './StatisticCard'
import { FileAction } from '@/types/file'
import { get } from 'lodash'

export const InputVerificationReportContent = () => {
  const {
    inputVerificationReport,
    filterStartDate,
    filterEndDate,
    setFilterStartDate,
    setFilterEndDate,
    setUserIdSelected,
    isAdmin,
    isGuest
  } = useInputVerificationReport()

  const handleOnChangeUserSelect = (value: string) => {
    setUserIdSelected(value)
  }
  const handleOnChangeEndDateSelect = (value: any) => {
    setFilterEndDate(moment(value))
  }
  const handleOnChangeStartDateSelect = (value: any) => {
    setFilterStartDate(moment(value))
  }

  const inputVerificationStatistic = useMemo(() => {
    let results = {}
    const doneFiles = get(
      inputVerificationReport,
      `${FileAction.MARK_DONE_INPUT_DATA_VERIFICATION}`,
      0
    )
    const failedFiles = get(
      inputVerificationReport,
      `${FileAction.MARK_FAIL_INPUT_DATA_VERIFICATION}`,
      0
    )
    const totalFiles = doneFiles + failedFiles
    results = {
      // isScaned: {
      //   value: get(
      //     inputVerificationReport,
      //     `${FileAction.RECEIVE_INPUT_DATA_VERIFICATION}`,
      //     0
      //   ),
      //   label: 'File đã nhận'
      // },
      verifyingFiles: {
        value: get(inputVerificationReport, `verifyingFileCount`, 0),
        label: 'File đang kiểm duyệt'
      },
      totalVerify: {
        value: totalFiles,
        label: 'Số lần kiểm duyệt'
      },
      scanRedo: {
        value: doneFiles,
        label: 'Phiếu được chấp thuận'
      },
      scanCompleted: {
        value: failedFiles,
        label: 'Phiếu đang báo lỗi'
      },
      totalCompletedA4Page: {
        value: get(
          inputVerificationReport,
          `filePageCount.${FileAction.MARK_DONE_INPUT_DATA_VERIFICATION}`,
          0
        ),
        label: 'Số trang A4 chấp thuận'
      },
      totalFailedA4Page: {
        value: get(
          inputVerificationReport,
          `filePageCount.${FileAction.MARK_FAIL_INPUT_DATA_VERIFICATION}`,
          0
        ),
        label: 'Số trang A4 đánh lỗi'
      },
      totalVerifiedFields: {
        value: get(inputVerificationReport, `totalVerifiedFields`, 0),
        label: 'Tổng số trường đã check nhập'
      }
    }
    return results
  }, [inputVerificationReport])

  return (
    <div className="p-6 border border-gray-20 bg-gray-5 h-max w-full">
      <div className="grid grid-cols-4 gap-4 w-full">
        {Object.entries(inputVerificationStatistic).map(([key, value]) => (
          <StatisticCard key={key} data={value}></StatisticCard>
        ))}
      </div>
      <StatisticVerification
        report={inputVerificationReport || {}}
        onChangeEndDateSelect={handleOnChangeEndDateSelect}
        onChangeStartDateSelect={handleOnChangeStartDateSelect}
        onChangeUserSelect={handleOnChangeUserSelect}
        startDate={filterStartDate}
        endDate={filterEndDate}
        showUserSelect={isAdmin || isGuest}
        verificationType="input"
      />
    </div>
  )
}
