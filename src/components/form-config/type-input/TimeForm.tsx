import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { LocalizationProvider } from "@mui/x-date-pickers";
import React from "react";
import { DatePicker } from "react-date-picker";
import { CalendarDays } from "lucide-react";
import "react-date-picker/dist/DatePicker.css";
import "react-calendar/dist/Calendar.css";

type Props = {
  value?: string;
};

export const TimeForm = ({ value }: Props) => {
  return (
    <div className="flex flex-col gap-2">
      <span>{value}</span>
      <LocalizationProvider dateAdapter={AdapterMoment}>
        <DatePicker
          onChange={() => {}}
          value={null}
          format="dd/MM/yyyy"
          openCalendarOnFocus={false}
          calendarIcon={<CalendarDays size={20} />}
          disabled={true}
        />
      </LocalizationProvider>
    </div>
  );
};
