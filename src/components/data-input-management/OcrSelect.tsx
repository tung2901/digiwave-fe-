import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface OcrSelectProps {
  ocrValues: { [key: string]: any };
  fieldTitle: string;
  onSelect: (value: string) => void;
  disabled?: boolean;
}

export const OcrSelect: React.FC<OcrSelectProps> = ({
  ocrValues,
  fieldTitle,
  onSelect,
  disabled = false,
}) => {
  // Get all OCR values as options
  const ocrOptions = Object.entries(ocrValues).map(([key, value]) => ({
    key,
    value: String(value),
    display: `${key}: ${String(value).substring(0, 50)}${
      String(value).length > 50 ? "..." : ""
    }`,
  }));

  const handleSelectChange = (value: string) => {
    if (value && ocrValues[value]) {
      onSelect(String(ocrValues[value]));
    }
  };

  if (ocrOptions.length === 0) {
    return null;
  }

  return (
    <div className="mb-2 flex items-center justify-end">
      <div className="text-xs text-gray-600 mr-2">Giá trị OCR:</div>
      <Select onValueChange={handleSelectChange} disabled={disabled}>
        <SelectTrigger className="w-[180px] h-8 text-xs border border-gray-300">
          <SelectValue placeholder="-- Chọn giá trị --" />
        </SelectTrigger>
        <SelectContent>
          {ocrOptions.map((option) => (
            <SelectItem key={option.key} value={option.key} className="text-xs">
              {option.display}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
