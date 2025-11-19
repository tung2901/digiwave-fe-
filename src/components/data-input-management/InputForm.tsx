import React, { useEffect, useState } from "react";
import { InputField } from "@/components/common/InputField";
import moment from "moment";
import { MenuItem, Select, SelectChangeEvent } from "@mui/material";
import { UploadPdf } from "../common/UploadPdf";
import { CategoryRadio } from "../category-management/CategoryRadio";
import { CategoryCheckbox } from "../category-management/CategoryCheckbox";
import { FORM_FIELD_TYPE } from "@/const/formField";
import { TextArea } from "../common/TextArea";
import { DatePicker } from "react-date-picker";
import { CalendarDays } from "lucide-react";
import "react-date-picker/dist/DatePicker.css";
import "react-calendar/dist/Calendar.css";
import { first, get } from "lodash";

type Props = {
  configId: number;
  onChange?: (configId: number, newValue: any) => void;
  defaultValue?: any;
  formId: number;
  fileId: number;
  dataType?: string;
  entries?: { id: number; name: string }[];
  disabled?: boolean;
};

export const InputForm = ({
  configId,
  onChange,
  defaultValue,
  formId,
  fileId,
  dataType,
  entries = [],
  disabled = false,
}: Props) => {
  const [value, setValue] = useState<any>("");
  const [selectedItems, setSelectedItems] = useState<
    { id: number; name: string }[]
  >([]);
  const [currentFormId, setCurrentFormId] = useState<number>(formId);
  const [currentFileId, setCurrentFileId] = useState<number>(fileId);

  const handleOnChange = (newValue: any) => {
    setValue(newValue);
    onChange?.(configId, newValue);
  };

  const handleChange = (event: any) => {
    switch (dataType) {
      case "TEXT":
        handleTextNumberChange(event);
        break;
      case "LONG_TEXT":
        handleTextNumberChange(event);
        break;
      case "NUMBER":
        handleTextNumberChange(event);
        break;
      case "SELECT":
        handleSingleSelectChange(event);
        break;
      case "RADIO":
        handleRadioChange(event);
        break;
      case "CHECK_BOX":
        handleCheckboxChange(event);
        break;
      case "MULTI_SELECT":
        handleMultiSelectChange(event);
        break;
      case "DATETIME":
        handleDateTimeChange(event);
        break;
      default:
        break;
    }
  };

  const handleRadioChange = (item: any) => {
    setSelectedItems(item);
    onChange?.(configId, item);
  };

  const handleTextNumberChange = (event: any) => {
    const newValue = event.target.value;
    setValue(newValue);
    onChange?.(configId, newValue);
  };

  const handleCheckboxChange = (items: { id: number; name: string }[]) => {
    setSelectedItems(items);
    onChange?.(configId, items);
  };

  const handleSingleSelectChange = (event: any) => {
    const newValue = event.target.value as string;
    const entry = entries.find((entry) => entry.name === newValue);
    const newEntry = entry
      ? [{ id: entry.id, name: entry.name }]
      : [{ id: -1, name: newValue }];
    setValue(newEntry);
    onChange?.(configId, newEntry);
  };

  const handleMultiSelectChange = (event: SelectChangeEvent<string[]>) => {
    const newValue = (event.target.value as string[]).map((name: string) => {
      const entry = entries.find((entry) => entry.name === name);
      return entry ? { id: entry.id, name: entry.name } : { id: -1, name };
    });
    setSelectedItems(newValue);
    onChange?.(configId, newValue);
  };

  const handleDateTimeChange = (newValue: any) => {
    const formattedValue = newValue
      ? moment(newValue).format("DD/MM/YYYY")
      : "";
    setValue(formattedValue);
    onChange?.(configId, formattedValue);
  };

  useEffect(() => {
    if (formId !== currentFormId || fileId !== currentFileId) {
      setValue("");
      setSelectedItems([]);
      setCurrentFormId(formId);
      setCurrentFileId(fileId);
    } else {
      setValue(defaultValue);
      // if (dataType === FORM_FIELD_TYPE.SELECT)
      //   setValue(get(defaultValue, "['0']"));
      setSelectedItems(defaultValue);
    }
  }, [fileId, formId, defaultValue]);

  useEffect(() => {
    if (defaultValue) onChange?.(configId, defaultValue);
  }, [defaultValue]);

  switch (dataType) {
    case FORM_FIELD_TYPE.TEXT:
      return (
        <div>
          <InputField
            name={configId.toString()}
            value={value}
            onChange={handleOnChange}
            disabled={disabled}
          />
        </div>
      );
    case FORM_FIELD_TYPE.LONG_TEXT:
      return (
        <div>
          <TextArea
            value={value}
            onChange={handleOnChange}
            disabled={disabled}
            name={""}
          />
        </div>
      );
    case FORM_FIELD_TYPE.NUMBER:
      return (
        <div>
          <InputField
            placeholder={dataType === "NUMBER" ? "0" : "Nhập tên tiêu đề"}
            value={value}
            onChange={handleOnChange}
            disabled={disabled}
            type="number"
          />
        </div>
      );
    case FORM_FIELD_TYPE.CHECKBOX:
      return (
        <div className="h-fit overflow-y-auto flex justify-start">
          <CategoryCheckbox
            entries={entries}
            defaultValue={selectedItems}
            onChangeCheckBox={(items) => handleChange(items)}
            readOnly={disabled}
          />
        </div>
      );
    case FORM_FIELD_TYPE.RADIO:
      return (
        <div className="h-fit overflow-y-auto flex justify-start">
          <CategoryRadio
            entries={entries}
            value={first(selectedItems)}
            onChangeRadio={(newValue) => handleChange(newValue)}
            readOnly={disabled}
          />
        </div>
      );
    case FORM_FIELD_TYPE.SELECT:
      return (
        <Select
          value={Array.isArray(value) ? first(value)?.name : []}
          size="small"
          fullWidth
          onChange={handleChange}
          disabled={disabled}
        >
          {entries.map((option) => (
            <MenuItem key={option.id} value={option.name}>
              {option.name}
            </MenuItem>
          ))}
        </Select>
      );
    case FORM_FIELD_TYPE.MULTI_SELECT:
      return (
        <Select
          multiple
          value={
            Array.isArray(selectedItems)
              ? selectedItems.map((item) => item.name)
              : []
          }
          size="small"
          fullWidth
          onChange={handleChange}
          disabled={disabled}
        >
          {entries.map((option) => (
            <MenuItem key={option.id} value={option.name}>
              {option.name}
            </MenuItem>
          ))}
        </Select>
      );
    case FORM_FIELD_TYPE.DATETIME:
      return (
        <DatePicker
          onChange={handleDateTimeChange}
          value={value ? moment(value, "DD/MM/YYYY").toDate() : null}
          format="dd/MM/yyyy"
          openCalendarOnFocus={false}
          calendarIcon={<CalendarDays size={20} />}
          disabled={disabled}
          disableCalendar={disabled}
        />
      );
    case "ATTACHMENT":
      return <UploadPdf />;
    default:
      return null;
  }
};
