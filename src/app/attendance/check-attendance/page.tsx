'use client'

import { AttendanceModal } from '@/components/attendance/AttendanceModal'
import MonthViewCalendar from '@/components/attendance/MultiMonthCalendar'
import { LottieAnim } from '@/components/common/LottieAnim'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { MainPageLayout } from '@/components/layout/MainPageLayout'
import { useAttendanceCalendar } from '@/hooks/attendance/check-attendance/useAttendanceCalendar'
import { ROLE_CODE } from '@/types/applicationRole'
import React, { useEffect, useMemo } from 'react'

export default function CheckAttendance() {
  const {
    loading,
    handleDateClick,
    handleDateRangeChange,
    checkAttendanceModal,
    fetchAllStaffs,
    setCheckAttendanceModal,
    mappedRecordEvents
  } = useAttendanceCalendar()

  const content = useMemo(
    () => (
      <div className="w-full h-full">
        {loading ? (
          <div className="w-full pt-10 flex flex-col justify-center items-center">
            <LottieAnim width={256} height={256} />
            <div className="text-xl -mt-10">Đang tải dữ liệu</div>
          </div>
        ) : (
          <div>
            <MonthViewCalendar
              onDateClick={handleDateClick}
              onDateRangeChange={handleDateRangeChange}
              events={mappedRecordEvents}
            />
          </div>
        )}
      </div>
    ),
    [mappedRecordEvents]
  )

  useEffect(() => {
    fetchAllStaffs()
  }, [])

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.ATTENDANCE_CHECK}>
        {/* <CheckAttendanceModal
          show={checkAttendanceModal}
          onClose={() => setCheckAttendanceModal(false)}
        /> */}
        <AttendanceModal
          show={checkAttendanceModal}
          onClose={() => setCheckAttendanceModal(false)}
        />

        <MainPageLayout title={'Chấm công nhân sự'}>{content}</MainPageLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}
