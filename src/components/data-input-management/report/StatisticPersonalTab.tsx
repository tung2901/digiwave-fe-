import React, { useMemo } from 'react'
import TextField from '@mui/material/TextField'
import { UserSelect } from '@/components/scan/reports/UserSelect'
import { CustomChart } from '@/components/common/CustomChart'
import { ApexOptions } from 'apexcharts'
import { get } from 'lodash'
import {
  convertKeyInputFileDataLengthToTitle,
  convertKeyInputFileToTitle,
  convertKeyScanToTitle
} from '@/lib/utils'
import { Moment } from 'moment'
import { NoData } from '@/components/common/NoData'
import { ChartCard } from '@/components/report/ChartCard'
import DatePicker from 'react-date-picker'
import 'react-date-picker/dist/DatePicker.css'
import 'react-calendar/dist/Calendar.css'
import { CalendarDays } from 'lucide-react'
import { FileStatus } from '@/types/file'

type Props = {
  report: Object
  startDate?: Moment | null
  endDate?: Moment | null
  showUserSelect?: boolean
  onChangeUserSelect?: (value: string) => void
  onChangeEndDateSelect?: (value: string) => void
  onChangeStartDateSelect?: (value: string) => void
}
export const StatisticPersonalTab = ({
  report,
  onChangeUserSelect,
  onChangeEndDateSelect,
  onChangeStartDateSelect,
  startDate,
  endDate,
  showUserSelect = true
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

  const fileScanChartSeries = useMemo(() => {
    if (!report) return
    return [
      get(report, `fileStatuses.${FileStatus.INPUT_DATA}`, 0),
      get(report, `fileStatuses.${FileStatus.DONE}`, 0),
      get(report, `fileStatuses.${FileStatus.VERIFICATION_INPUT_DATA}`, 0),
      get(
        report,
        `fileStatuses.${FileStatus.FAILED_VERIFICATION_INPUT_DATA}`,
        0
      ),
      get(
        report,
        `fileStatuses.${FileStatus.PENDING_VERIFICATION_INPUT_DATA}`,
        0
      )
    ]
  }, [report])

  const fileScanlabels = useMemo(() => {
    if (!report) return
    return [
      convertKeyInputFileToTitle(FileStatus.INPUT_DATA),
      convertKeyInputFileToTitle(FileStatus.DONE),
      convertKeyInputFileToTitle(FileStatus.VERIFICATION_INPUT_DATA),
      convertKeyInputFileToTitle(FileStatus.FAILED_VERIFICATION_INPUT_DATA),
      convertKeyInputFileToTitle(FileStatus.PENDING_VERIFICATION_INPUT_DATA)
    ]
  }, [report])

  const typeOfFileScanChartSeries = useMemo(() => {
    return (
      report && (Object.values(get(report, 'fileDataLengths', [])) as any[])
    )
  }, [report])

  const typeOfFileScanChartLabels = useMemo(() => {
    return (
      report &&
      (Object.keys(get(report, 'fileDataLengths', [])).map((value) =>
        convertKeyInputFileDataLengthToTitle(value)
      ) as any[])
    )
  }, [report])
  return (
    <>
      <div className="grid grid-cols-3 gap-4 mt-4 p-4 border border-gray-20 bg-gray-0">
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
              groups={['INFORMATION', 'SPECIAL_INFORMATION']}
            ></UserSelect>
          </div>
        )}
      </div>
      <div className="flex gap-x-6 mt-3">
        <ChartCard title="Biểu đồ nhập liệu">
          <div className="py-11">
            {!fileScanlabels || !fileScanChartSeries ? (
              <NoData />
            ) : (
              <CustomChart
                options={{
                  ...pieChartOptions,
                  labels: fileScanlabels
                }}
                series={fileScanChartSeries}
                type="donut"
              />
            )}
          </div>
        </ChartCard>
        <ChartCard title="Biểu đồ số lượng dữ liệu nhập">
          <div className="py-11">
            {!typeOfFileScanChartLabels.length ||
            !typeOfFileScanChartSeries.length ? (
              <NoData />
            ) : (
              <CustomChart
                options={{
                  ...pieChartOptions,
                  labels: typeOfFileScanChartLabels
                }}
                series={typeOfFileScanChartSeries}
                type="donut"
              />
            )}
          </div>
        </ChartCard>
      </div>
    </>
  )
}
