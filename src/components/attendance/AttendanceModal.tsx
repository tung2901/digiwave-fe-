import { useAttendanceStore } from '@/store/attendance/attendanceStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { X } from 'lucide-react'
import moment from 'moment'
import React, { useMemo } from 'react'
import { Divider } from '../common/Divider'
import { Button } from '../common/Button'
import {
  AttendanceRecordForm,
  useAttendance
} from '@/hooks/attendance/check-attendance/useAttendance'
import { CommonTable } from '../common/CommonTable'
import { Input } from '../common/Input'
import { get, set } from 'lodash'
import { useLoadingStore } from '@/store/loadingStore'
import { LottieAnim } from '../common/LottieAnim'

type Props = {
  show: boolean
  onClose?: () => void
}

export const AttendanceModal = ({ show, onClose }: Props) => {
  const {
    loading,
    columns,
    searchKey,
    filterStatus,
    setSearchKey,
    setFilterStatus,
    arrayIndexes,
    staffs,
    handleSubmit,
    submitForm,
    reset
  } = useAttendance(show)

  const [
    currentDate,
    currentStaff,
    currentStaffRecord,
    setCurrentStaffRecord,
    currentTaskRecord
  ] = useAttendanceStore((state) => [
    state.currentDate,
    state.currentStaff,
    state.currentStaffRecord,
    state.setCurrentStaffRecord,
    state.currentTaskRecord
  ])

  const currentDateMoment = moment.utc(currentDate, 'YYYY-MM-DD')

  const handleClose = () => {
    onClose?.()
  }

  const attendanceContent = (
    <form>
      <CommonTable
        data={staffs}
        columns={columns}
        manualPagination={false}
        disableRowHover
        disableDocsPerPage
      />
    </form>
  )

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto flex flex-col bg-white rounded-none p-0 max-h-[90%] min-h-fit w-[96%]">
          <div className="w-full h-full flex flex-col grow">
            <div className="flex items-center justify-between py-4 px-6 w-full">
              <div className="text-lg font-semibold">
                Chấm công nhân sự - Ngày{' '}
                {currentDateMoment.format('DD/MM/YYYY')}
              </div>
              <button onClick={handleClose} disabled={loading}>
                <X size={20} />
              </button>
            </div>
            <Divider />

            <div className="w-full h-full p-6 grow">
              {loading ? (
                <div className="w-full pt-10 flex flex-col justify-center items-center">
                  <LottieAnim width={256} height={256} />
                  <div className="text-xl -mt-10">Đang tải dữ liệu</div>
                </div>
              ) : (
                attendanceContent
              )}
            </div>
            <Divider />
            <div className="flex justify-between p-6">
              <Button onClick={handleClose} outlined disabled={loading}>
                Thoát
              </Button>
              <Button
                className="bg-blue-50 text-white rounded-none"
                loading={loading}
                onClick={handleSubmit(submitForm)}
              >
                Lưu
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  )
}
