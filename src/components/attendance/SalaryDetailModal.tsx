import { X } from 'lucide-react'
import React, { useMemo } from 'react'
import { Button } from '../common/Button'
import { Divider } from '../common/Divider'
import { get } from 'lodash'
import { Moment } from 'moment'
import { formatNumber } from '@/util/helper'
import { StaffSalaryRecord } from '@/types/attendance'

type Props = {
  show: boolean
  onClose?: () => void
  salaryRecord?: StaffSalaryRecord
  startDate: Moment | null
  endDate: Moment | null
}

export const SalaryDetailModal = ({
  show,
  onClose,
  salaryRecord,
  startDate,
  endDate
}: Props) => {
  const staff = useMemo(() => get(salaryRecord, 'staff', {}), [salaryRecord])
  const salary = useMemo(() => get(salaryRecord, 'salary', {}), [salaryRecord])

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto flex flex-col bg-white min-w-[840px] rounded-none p-0">
          <div className="flex items-center justify-between py-4 px-6 w-full">
            <div className="text-lg font-semibold">
              {get(staff, 'fullName', 'Nhân sự')} -{' '}
              {startDate?.format('DD/MM/YYYY')} đến{' '}
              {endDate?.format('DD/MM/YYYY')}
            </div>
            <button onClick={onClose}>
              <X size={20} />
            </button>
          </div>
          <Divider />

          <div className="p-6">
            <div className="grid grid-cols-12 gap-[1px] bg-gray-200 text-sm border border-gray-20">
              {/* Personal Information */}
              <div className="col-span-3 bg-white p-2 font-semibold">
                Họ tên
              </div>
              <div className="col-span-9 bg-white p-2">
                {get(staff, 'fullName', '--')}
              </div>
              <div className="col-span-3 bg-white p-2 font-semibold">
                DHT / Thời vụ
              </div>
              <div className="col-span-9 bg-white p-2">
                {get(staff, 'isFulltime', false) ? 'DHT' : 'Thời vụ'}
              </div>

              {/* Basic Salary Section */}
              <div className="col-span-3 bg-white p-2 font-bold">
                Lương cơ bản
              </div>
              <div className="col-span-9 grid grid-cols-9 gap-[1px]">
                <div className="col-span-3 bg-white p-2 font-semibold">
                  Mức / ngày
                </div>
                <div className="col-span-6 bg-white p-2">
                  {formatNumber(get(salary, 'basicSalaryRate', 0), 0, 0)}
                </div>

                <div className="col-span-3 bg-white p-2">Giờ thường</div>
                <div className="col-span-2 bg-white p-2">Số NC</div>
                <div className="col-span-4 bg-white p-2">
                  {formatNumber(get(salary, 'basicWorkingDays', 0), 0, 1)}
                </div>

                <div className="col-span-3 bg-white p-2"></div>
                <div className="col-span-2 bg-white p-2">Thành tiền</div>
                <div className="col-span-4 bg-white p-2">
                  {formatNumber(get(salary, 'basicSalary', 0), 0, 0)} VND
                </div>

                <div className="col-span-3 bg-white p-2">Thêm giờ</div>
                <div className="col-span-2 bg-white p-2">Số NC quy đổi</div>
                <div className="col-span-4 bg-white p-2">
                  {formatNumber(get(salary, 'basicOvertimeDays', 0), 0, 1)}
                </div>

                <div className="col-span-3 bg-white p-2"></div>
                <div className="col-span-2 bg-white p-2">Thành tiền</div>
                <div className="col-span-4 bg-white p-2">
                  {formatNumber(get(salary, 'basicOvertimeSalary', 0), 0, 0)}{' '}
                  VND
                </div>
              </div>

              {/* Project Salary Section */}
              <div className="col-span-3 bg-white p-2 font-bold">
                Lương dự án
              </div>
              <div className="col-span-9 grid grid-cols-9 gap-[1px]">
                <div className="col-span-3 bg-white p-2 font-semibold">
                  Mức / ngày
                </div>
                <div className="col-span-6 bg-white p-2">
                  {formatNumber(get(salary, 'projectSalaryRate', 0), 0, 0)} VND
                </div>
                <div className="col-span-3 bg-white p-2">Giờ thường</div>
                <div className="col-span-2 bg-white p-2">NS</div>
                <div className="col-span-4 bg-white p-2">
                  {formatNumber(
                    get(salary, 'projectPerformanceSalary', 0),
                    0,
                    0
                  )}{' '}
                  VND
                </div>

                <div className="col-span-3 bg-white p-2"></div>
                <div className="col-span-2 bg-white p-2">CC</div>
                <div className="col-span-4 bg-white p-2">
                  {formatNumber(get(salary, 'projectBasicSalary', 0), 0, 0)} VND
                </div>

                <div className="col-span-3 bg-white p-2">Thêm giờ</div>
                <div className="col-span-2 bg-white p-2">NS.OT</div>
                <div className="col-span-4 bg-white p-2">
                  {formatNumber(
                    get(salary, 'projectPerformanceOvertimeSalary', 0),
                    0,
                    0
                  )}{' '}
                  VND
                </div>

                <div className="col-span-3 bg-white p-2"></div>
                <div className="col-span-2 bg-white p-2">CC.OT</div>
                <div className="col-span-4 bg-white p-2">
                  {formatNumber(
                    get(salary, 'projectBasicOvertimeSalary', 0),
                    0,
                    0
                  )}{' '}
                  VND
                </div>
              </div>

              {/* Extra Cost Section */}
              <div className="col-span-3 bg-white p-2 font-semibold">
                Phát sinh tăng
              </div>
              <div className="col-span-9 grid grid-cols-9 gap-[1px]">
                <div className="col-span-3 bg-white p-2 font-semibold">
                  Nội dung
                </div>
                <div
                  className="col-span-6 bg-white p-2"
                  dangerouslySetInnerHTML={{
                    __html: get(salary, 'addCostContent', '<span>--</span>')
                  }}
                ></div>

                <div className="col-span-3 bg-white p-2 font-semibold">
                  Giá trị
                </div>
                <div className="col-span-6 bg-white p-2">
                  {formatNumber(get(salary, 'totalAddCost', 0), 0, 0)}
                </div>
              </div>

              <div className="col-span-3 bg-white p-2 font-semibold">
                Phát sinh giảm
              </div>
              <div className="col-span-9 grid grid-cols-9 gap-[1px]">
                <div className="col-span-3 bg-white p-2 font-semibold">
                  Nội dung
                </div>
                <div
                  className="col-span-6 bg-white p-2"
                  dangerouslySetInnerHTML={{
                    __html: get(salary, 'minusCostContent', '<span>--</span>')
                  }}
                ></div>

                <div className="col-span-3 bg-white p-2 font-semibold">
                  Giá trị
                </div>
                <div className="col-span-6 bg-white p-2">
                  {formatNumber(get(salary, 'totalMinusCost', 0), 0, 0)}
                </div>
              </div>

              {/* Total */}
              <div className="col-span-3 bg-white p-2 font-semibold">
                Tổng cộng
              </div>
              <div className="col-span-9 bg-white p-2 font-semibold">
                {formatNumber(get(salary, 'totalSalary', 0), 0, 0)} VND
              </div>
            </div>
          </div>
          <Divider />
          <div className="flex p-6">
            <Button
              onClick={onClose}
              size="small"
              outlined
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
            >
              Thoát
            </Button>
          </div>
        </div>
      </div>
    )
  )
}
