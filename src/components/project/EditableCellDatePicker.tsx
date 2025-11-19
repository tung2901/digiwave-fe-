import { Moment } from "moment";
import moment from "moment"; // Nhớ import `moment`
import { useEffect, useState } from "react";
import "react-date-picker/dist/DatePicker.css";
import "react-calendar/dist/Calendar.css";
import DatePicker from "react-date-picker";
import { CalendarDays } from "lucide-react";

type ValuePiece = Date | null;

type Value = ValuePiece | [ValuePiece, ValuePiece];

type Props = {
  value: Value;
  row: number;
  column: string;
  updateMyData: (index: number, id: string, value: string) => void;
};

export const EditableCellDatePicker = ({
  value: initialValue,
  row,
  column,
  updateMyData,
}: Props) => {
  const [value, setValue] = useState<Value>(initialValue);

  const onChange = (value: Value) => {
    setValue(value);
    if (value) {
      updateMyData(row, column, value.toString());
    }
  };

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  return (
    <DatePicker
      onChange={onChange}
      value={value}
      format="dd/MM/yyyy"
      openCalendarOnFocus={false}
      calendarIcon={<CalendarDays size={20} />}
    />
  );
};
