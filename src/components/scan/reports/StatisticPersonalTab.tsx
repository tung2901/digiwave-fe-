import React, { useMemo } from "react";
import TextField from "@mui/material/TextField";
import { UserSelect } from "@/components/scan/reports/UserSelect";
import { ChartCard } from "../../report/ChartCard";
import { CustomChart } from "@/components/common/CustomChart";
import { ApexOptions } from "apexcharts";
import { get } from "lodash";
import { convertKeyScanToTitle } from "@/lib/utils";
import { Moment } from "moment";
import { NoData } from "@/components/common/NoData";
import { CalendarDays } from "lucide-react";
import DatePicker from "react-date-picker";
import "react-date-picker/dist/DatePicker.css";
import "react-calendar/dist/Calendar.css";
import { FileStatus, ScanReportStatus } from "@/types/file";

type Props = {
  report: Object;
  startDate?: Moment | null;
  endDate?: Moment | null;
  selectedUserId?: string;
  showUserSelect?: boolean;
  onChangeUserSelect?: (value: string) => void;
  onChangeEndDateSelect?: (value: string) => void;
  onChangeStartDateSelect?: (value: string) => void;
  showFileTypeChart?: boolean;
  showPageSizeChart?: boolean;
  isScanner?: boolean;
  isScanAdjust?: boolean;
};
export const StatisticPersonalTab = ({
  report,
  onChangeUserSelect,
  onChangeEndDateSelect,
  onChangeStartDateSelect,
  startDate,
  endDate,
  showUserSelect = true,
  showFileTypeChart = true,
  showPageSizeChart = true,
  isScanner = true,
  isScanAdjust = false,
}: Props) => {
  const handleOnChangeUserSelect = (value: string) => {
    onChangeUserSelect && onChangeUserSelect?.(value);
  };
  const handleOnChangeEndDateSelect = (value: any) => {
    onChangeEndDateSelect && onChangeEndDateSelect?.(value);
  };
  const handleOnChangeStartDateSelect = (value: any) => {
    onChangeStartDateSelect && onChangeStartDateSelect?.(value);
  };

  const pieChartOptions: ApexOptions = {
    chart: {
      type: "donut",
      offsetY: -10,
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 300,
            height: 60,
          },
          legend: {
            position: "bottom",
          },
        },
      },
    ],
    colors: ["#1E90FF", "#00BFFF", "#87CEFA", "#4682B4", "#5F9EA0", "#6495ED"],
    plotOptions: {
      pie: {
        donut: {
          size: "78%",
        },
      },
    },
    dataLabels: {
      style: {
        fontSize: "12px",
        fontWeight: "regular",
        // colors: ['#000']
      },
    },
    legend: {
      offsetY: 12,
      horizontalAlign: "left",
      position: "bottom",
      markers: {
        shape: "square", // Explicitly define the shape as square
        offsetX: -10,
      },
      itemMargin: {
        horizontal: 10,
        vertical: 8,
      },
    },
  };

  const fileScanChartSeries = useMemo(() => {
    if (!report) return;
    return [
      get(report, `fileStatuses.${ScanReportStatus.TOTAL_ADJUSTED_FILE}`, 0),
      get(report, `fileStatuses.${FileStatus.PENDING_VERIFICATION_SCAN}`, 0),
      get(report, `fileStatuses.${FileStatus.VERIFICATION_SCAN}`, 0),
      get(report, `fileStatuses.${FileStatus.FAILED_VERIFICATION_SCAN}`, 0),
      get(report, `fileStatuses.${ScanReportStatus.TOTAL_DONE_SCAN}`, 0),
    ];
  }, [report]);

  const fileScanlabels = useMemo(() => {
    if (!report) return;
    return [
      convertKeyScanToTitle(ScanReportStatus.TOTAL_ADJUSTED_FILE),
      convertKeyScanToTitle(FileStatus.PENDING_VERIFICATION_SCAN),
      convertKeyScanToTitle(FileStatus.VERIFICATION_SCAN),
      convertKeyScanToTitle(FileStatus.FAILED_VERIFICATION_SCAN),
      convertKeyScanToTitle(ScanReportStatus.TOTAL_DONE_SCAN),
    ];
  }, [report]);

  const typeOfFileScanChartSeries = useMemo(() => {
    if (!report) return;
    const pageSizes = get(report, "filePageSizes", []);
    return Object.values(pageSizes);
  }, [isScanner, report]);

  const typeOfFileScanChartLabels = useMemo(() => {
    if (!report) return;
    const pageSizes = get(report, "filePageSizes", []);
    return Object.keys(pageSizes);
  }, [isScanner, report]);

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
            className="custom-date-picker"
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
            className="custom-date-picker"
          />
        </div>
        {showUserSelect && (
          <div>
            <div className="text-sm font-medium mb-2">Danh sách người dùng</div>
            <UserSelect
              onChange={handleOnChangeUserSelect}
              groups={!isScanAdjust ? ["SCAN"] : ["SCAN_ADJUST"]}
            ></UserSelect>
          </div>
        )}
      </div>
      <div className="flex justify-center gap-x-6 mt-3">
        {showFileTypeChart && (
          <ChartCard title="Biểu đồ tài liệu scan">
            <div className="py-11">
              {!fileScanlabels || !fileScanChartSeries ? (
                <NoData />
              ) : (
                <CustomChart
                  options={{
                    ...pieChartOptions,
                    labels: fileScanlabels,
                  }}
                  series={fileScanChartSeries}
                  type="donut"
                />
              )}
            </div>
          </ChartCard>
        )}
        {showPageSizeChart && (
          <ChartCard title="Biểu đồ loại tài liệu scan">
            <div className="py-11">
              {!typeOfFileScanChartLabels || !typeOfFileScanChartSeries ? (
                <NoData />
              ) : (
                <CustomChart
                  options={{
                    ...pieChartOptions,
                    labels: typeOfFileScanChartLabels,
                  }}
                  series={typeOfFileScanChartSeries}
                  type="donut"
                />
              )}
            </div>
          </ChartCard>
        )}
      </div>
    </>
  );
};
