import { useInputReport } from '@/hooks/data-input-management/report/useInputReport'
import { FileStatus, InputReportStatus, PAGE_SIZE } from '@/types/file'
import { get } from 'lodash'
import React, { useMemo, useState } from 'react'
import { StatisticCard } from './StatisticCard'
import { StatisticPersonalTab } from '../data-input-management/report/StatisticPersonalTab'
import moment from 'moment'
import { totalA4Equivalent } from '@/lib/utils'
import { PDFViewerDialog } from '../common/PDFViewerDialog'
import { ScanFailModal } from './ScanFailModal'
import { InputFailModal } from './InputFailModal'
import { Divider } from '../common/Divider'
import { ReviewInputFileModal } from '../data-input-management/ReviewInputFileModal'

export const InputReportContent = () => {
  const {
    inputFileReport,
    filterStartDate,
    filterEndDate,
    setFilterStartDate,
    setFilterEndDate,
    setUserIdSelected,
    isAdmin,
    isGuest,
    showFile,
    showFileDialog,
    setShowFileDialog,
    handleShowFile
  } = useInputReport()

  const [failInputModal, setFailInputModal] = useState(false)

  const handleFailInputModal = () => {
    setFailInputModal(true)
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
  const adminInputFileStatistic = useMemo(() => {
    let results = {}
    results = {
      // doneScan: {
      //   value: get(inputFileReport, `fileStatuses.${FileStatus.DONE_SCAN}`, 0),
      //   label: 'Đợi nhận'
      // },
      inputPendingVerified: {
        value: get(
          inputFileReport,
          `fileStatuses.${FileStatus.PENDING_VERIFICATION_INPUT_DATA}`,
          0
        ),
        label: 'Đợi nhận kiểm duyệt'
      },
      isInput: {
        value: get(inputFileReport, `fileStatuses.${FileStatus.INPUT_DATA}`, 0),
        label: 'Đang nhập'
      },
      inputVerified: {
        value: get(
          inputFileReport,
          `fileStatuses.${FileStatus.VERIFICATION_INPUT_DATA}`,
          0
        ),
        label: 'Đang kiểm duyệt'
      },
      inputVerifiedFail: {
        value: get(
          inputFileReport,
          `fileStatuses.${FileStatus.FAILED_VERIFICATION_INPUT_DATA}`,
          0
        ),
        label: 'Kiểm duyệt thất bại',
        onClick: handleFailInputModal
      },
      inputVerifiedCompleted: {
        value: get(inputFileReport, `fileStatuses.${FileStatus.DONE}`, 0),
        label: 'Kiểm duyệt thành công'
      },
      totalInputtedFiles: {
        value: get(
          inputFileReport,
          `inputtedInfo.${InputReportStatus.INPUTTED_FILES}`,
          0
        ),
        label: 'Tổng số tài liệu đã nhập'
      },
      totalInputtedFields: {
        value: get(
          inputFileReport,
          `inputtedInfo.${InputReportStatus.INPUTTED_FIELDS}`,
          0
        ),
        label: 'Tổng số trường đã nhập'
      },
      totalInputtedPages: {
        value: get(
          inputFileReport,
          `inputtedInfo.${InputReportStatus.INPUTTED_PAGES}`,
          0
        ),
        label: 'Tổng số trang A4 đã nhập'
      }
    }
    return results
  }, [inputFileReport])

  const inputFileStatistic = useMemo(
    () => ({
      doneScan: {
        value: get(inputFileReport, `fileStatuses.${FileStatus.DONE_SCAN}`, 0),
        label: 'Đợi nhận nhập liệu'
      },
      isInput: {
        value: get(inputFileReport, `fileStatuses.${FileStatus.INPUT_DATA}`, 0),
        label: 'Đang nhập'
      },
      totalInputtedFiles: {
        value: get(
          inputFileReport,
          `inputtedInfo.${InputReportStatus.INPUTTED_FILES}`,
          0
        ),
        label: 'Tổng số tài liệu đã nhập'
      },
      totalInputtedPages: {
        value: get(
          inputFileReport,
          `inputtedInfo.${InputReportStatus.INPUTTED_PAGES}`,
          0
        ),
        label: 'Tổng số trang A4 đã nhập'
      },
      inputVerifiedFail: {
        value: get(
          inputFileReport,
          `fileStatuses.${FileStatus.FAILED_VERIFICATION_INPUT_DATA}`,
          0
        ),
        label: 'Kiểm duyệt thất bại',
        onClick: handleFailInputModal
      },
      inputVerifiedCompleted: {
        value: get(inputFileReport, `fileStatuses.${FileStatus.DONE}`, 0),
        label: 'Kiểm duyệt thành công'
      },
      totalInputtedFields: {
        value: get(
          inputFileReport,
          `inputtedInfo.${InputReportStatus.INPUTTED_FIELDS}`,
          0
        ),
        label: 'Tổng số trường đã nhập'
      }
    }),
    [inputFileReport]
  )
  return (
    <div className="p-6 border border-gray-20 bg-gray-5 h-max w-full">
      <PDFViewerDialog
        file={showFile}
        show={showFileDialog}
        onClose={() => setShowFileDialog(false)}
      />
      <InputFailModal
        show={failInputModal}
        onClose={() => setFailInputModal(false)}
      />
      {(isAdmin || isGuest) && (
        <div className="border border-gray-20 bg-gray-0 h-full flex flex-col mb-4 p-4">
          <div className="text-center text-sm font-medium text-gray-60">
            Tỉ lệ hoàn thành nhập liệu
          </div>
          <div className="font-medium text-displaySm text-gray-100 mt-2 text-center">
            {get(
              inputFileReport,
              `inputtedInfo.${InputReportStatus.DONE_INPUTTED_FIELDS}`,
              0
            )}{' '}
            / {get(inputFileReport, 'projectInputAmount', 0)}
          </div>
        </div>
      )}
      <div className="grid grid-cols-4 gap-4 w-full">
        {Object.entries(
          isAdmin || isGuest ? adminInputFileStatistic : inputFileStatistic
        ).map(([key, value]) => (
          <StatisticCard key={key} data={value}></StatisticCard>
        ))}
      </div>
      <div className="border border-gray-20 bg-gray-0 h-full flex flex-col mt-4">
        <div className="text-center text-sm font-medium flex flex-col p-3">
          <div className="text-gray-60">Tổng số trang A4 đã nhập</div>
          <div className="font-medium text-displaySm text-gray-100 mt-2">
            {totalA4Equivalent(get(inputFileReport, `filePageSizes`, {}))}
          </div>
        </div>
        <Divider />

        <div className="grid grid-cols-3 gap-3 w-full mt-3 pb-4">
          {Object.keys(PAGE_SIZE).map((key) => {
            const pageSize = get(PAGE_SIZE, [key], '')
            return (
              <div
                key={pageSize}
                className="flex items-center justify-center gap-x-2"
              >
                <div className="text-gray-60 text-sm">{pageSize}:</div>
                <div className="font-semibold">
                  {get(inputFileReport, `filePageSizes.${pageSize}`, 0)}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <StatisticPersonalTab
        report={inputFileReport || {}}
        onChangeEndDateSelect={handleOnChangeEndDateSelect}
        onChangeStartDateSelect={handleOnChangeStartDateSelect}
        onChangeUserSelect={handleOnChangeUserSelect}
        startDate={filterStartDate}
        endDate={filterEndDate}
        showUserSelect={isAdmin || isGuest}
      />
    </div>
  )
}
