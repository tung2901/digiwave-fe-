import React, { useEffect, useMemo } from 'react'
import TextField from '@mui/material/TextField'
import { UserSelect } from '@/components/scan/reports/UserSelect'
import { CustomChart } from '@/components/common/CustomChart'
import { ApexOptions } from 'apexcharts'
import { convertKeyVerificationToTitle } from '@/lib/utils'
import { Moment } from 'moment'
import { NoData } from '@/components/common/NoData'
import { ChartCard } from '@/components/report/ChartCard'
import { CalendarDays } from 'lucide-react'
import DatePicker from 'react-date-picker'
import 'react-date-picker/dist/DatePicker.css'
import 'react-calendar/dist/Calendar.css'

type Props = {
  report: Object
  startDate?: Moment | null
  endDate?: Moment | null
  showUserSelect?: boolean
  verificationType?: string
  onChangeUserSelect?: (value: string) => void
  onChangeEndDateSelect?: (value: string) => void
  onChangeStartDateSelect?: (value: string) => void
}

export const StatisticVerification = ({
  report,
  onChangeUserSelect,
  onChangeEndDateSelect,
  onChangeStartDateSelect,
  startDate,
  endDate,
  showUserSelect = true,
  verificationType
}: Props) => {
  const handleOnChangeUserSelect = (value: string) => {
    onChangeUserSelect && onChangeUserSelect?.(value)
  }
  const handleOnChangeEndDateSelect = (value: any) => {
    onChangeEndDateSelect && onChangeEndDateSelect?.(value)
  }
  const handleOnChangeStartDateSelect = (value: any) => {
    onChangeStartDateSelect && onChangeStartDateSelect?.(value)
  }

  const pieChartOptions: ApexOptions = {
    chart: {
      type: 'donut',
      offsetY: -10
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 300,
            height: 60
          },
          legend: {
            position: 'bottom'
          }
        }
      }
    ],
    colors: ['#1E90FF', '#00BFFF', '#87CEFA', '#4682B4', '#5F9EA0', '#6495ED'],
    plotOptions: {
      pie: {
        donut: {
          size: '78%'
        }
      }
    },
    dataLabels: {
      style: {
        fontSize: '12px',
        fontWeight: 'regular'
        // colors: ['#000']
      }
    },
    legend: {
      offsetY: 12,
      horizontalAlign: 'left',
      position: 'bottom',
      markers: {
        shape: 'square', // Explicitly define the shape as square
        offsetX: -10
      },
      itemMargin: {
        horizontal: 10,
        vertical: 8
      }
    }
  }

  const verificationChartSeries = useMemo(() => {
    const {
      totalFiles,
      filePageCount,
      verifyingFileCount,
      totalVerifiedFields,
      ...newObject
    } = report as any
    return report && (Object.values(newObject) as any[])
  }, [report])

  const verificationChartLabels = useMemo(() => {
    const {
      totalFiles,
      filePageCount,
      verifyingFileCount,
      totalVerifiedFields,
      ...newObject
    } = report as any
    return (
      report &&
      (Object.keys(newObject).map((value) =>
        convertKeyVerificationToTitle(value)
      ) as any[])
    )
  }, [report])
  return (
    <>
      <div className="grid grid-cols-3 gap-x-4 mt-4 p-4 border border-gray-20 bg-gray-0">
        <div className="flex flex-col gap-y-2">
          <div className="text-sm font-medium">Ngày bắt đầu</div>
          <DatePicker
            onChange={handleOnChangeStartDateSelect}
            format="dd/MM/yyyy"
            value={startDate?.toISOString()}
            openCalendarOnFocus={false}
            calendarIcon={<CalendarDays size={20} />}
          />
        </div>

        <div className="flex flex-col gap-y-2">
          <div className="text-sm font-medium">Ngày kết thúc</div>
          <DatePicker
            onChange={handleOnChangeEndDateSelect}
            format="dd/MM/yyyy"
            value={endDate?.toISOString()}
            openCalendarOnFocus={false}
            calendarIcon={<CalendarDays size={20} />}
          />
        </div>
        {showUserSelect && (
          <div>
            <div className="text-sm font-medium mb-2">Danh sách người dùng</div>
            <UserSelect
              onChange={handleOnChangeUserSelect}
              groups={
                verificationType === 'scan'
                  ? ['VERIFICATION_SCAN']
                  : [
                      'VERIFICATION_INFORMATION',
                      'SPECIAL_VERIFICATION_INFORMATION'
                    ]
              }
            ></UserSelect>
          </div>
        )}
      </div>
      <div className="mt-3">
        <ChartCard title="Biểu đồ kiểm duyệt">
          <div className="py-11">
            {!verificationChartLabels.length ||
            !verificationChartSeries.length ? (
              <NoData />
            ) : (
              <CustomChart
                options={{
                  ...pieChartOptions,
                  labels: verificationChartLabels
                }}
                series={verificationChartSeries}
                type="donut"
              />
            )}
          </div>
        </ChartCard>
      </div>
    </>
  )
}
