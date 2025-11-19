"use client";
import { CommonTable } from "@/components/common/CommonTable";
import { LottieAnim } from "@/components/common/LottieAnim";
import { AuthenticatedGuard } from "@/components/hoc/AuthenticatedGuard";
import { RoleGuard } from "@/components/hoc/RoleGuard";
import { MainPageLayout } from "@/components/layout/MainPageLayout";
import { SelectSystemLogStatus } from "@/components/system-administration/SelectSystemLogStatus";
import { useSystemHistory } from "@/hooks/system-administration/useSystemHistory";
import { ROLE_CODE } from "@/types/applicationRole";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider/LocalizationProvider";
import { CalendarDays, FolderIcon, Search } from "lucide-react";
import React from "react";
import "react-date-picker/dist/DatePicker.css";
import "react-calendar/dist/Calendar.css";
import DatePicker from "react-date-picker";
import moment from "moment";

const SystemHistory = () => {
  const {
    loading,
    files,
    columns,
    searchKey,
    filterDate,
    filterStatus,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setSearchKey,
    setFilterDate,
    setFilterStatus,
    setPage,
    setDocsPerPage,
  } = useSystemHistory();

  const filters = (
    <div className="mb-8">
      <div className="flex gap-4 justify-between items-end">
        <div className="shrink">
          <TextField
            className="min-w-[300px]"
            variant="filled"
            placeholder="Tìm kiếm theo từ khoá"
            size="small"
            fullWidth
            hiddenLabel
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
              classes: {
                underline: "",
              },
            }}
            value={searchKey}
            onChange={(e) => {
              setSearchKey(e.target.value);
            }}
          />
        </div>
        <div className="flex gap-x-4">
          <div className="flex flex-col gap-y-2">
            <div className="text-sm font-medium">Ngày</div>
            <DatePicker
              onChange={(date) =>
                setFilterDate(date instanceof Date ? moment(date) : null)
              }
              value={filterDate?.toISOString()}
              format="dd/MM/yyyy"
              openCalendarOnFocus={false}
              calendarIcon={<CalendarDays size={20} />}
            />
          </div>
          <div className="flex flex-col gap-y-2">
            <div className="text-sm font-medium">Trạng thái</div>
            <SelectSystemLogStatus
              onChange={setFilterStatus}
              value={filterStatus}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const content = (
    <div className="w-full h-full">
      {loading ? (
        <div className="w-full pt-10 flex flex-col justify-center items-center">
          <LottieAnim width={256} height={256} />
          <div className="text-xl -mt-10">Đang tải dữ liệu</div>
        </div>
      ) : (
        <>
          {filters}
          <CommonTable
            data={files}
            columns={columns}
            page={page}
            totalPage={totalPage}
            totalDocs={totalDocs}
            docsPerPage={docsPerPage}
            onPageChange={setPage}
            onPageSizeChange={setDocsPerPage}
            enableIndexColumn
            customClassname='!max-h-[calc(100%-69px-32px)] h-max'
          />
        </>
      )}
    </div>
  );

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.SYSTEM_ADMINISTRATION_HISTORY}>
        <MainPageLayout title={"Nhật ký hệ thống"}>
          <LocalizationProvider dateAdapter={AdapterMoment}>
            {content}
          </LocalizationProvider>
        </MainPageLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  );
};

export default SystemHistory;
