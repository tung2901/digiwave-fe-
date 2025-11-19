import { CategoryType } from "@/types/category";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import React, { useEffect } from "react";
import Image from "next/image";

type Props = {
  type?: CategoryType;
  entries?: {
    id: number;
    name: string;
  }[];
  onChangeRadio?: (value: [{ id: number; name: string }]) => void;
  value?: { id: number; name: string };
  defaultValue?: { id: number; name: string };
  placeholder?: string;
  error?: string;
  readOnly?: boolean;
};

export const CategoryRadio = ({
  onChangeRadio,
  value,
  defaultValue,
  placeholder,
  entries = [],
  error,
  readOnly,
}: Props) => {
  useEffect(() => {
    if (defaultValue) onChangeRadio?.([defaultValue]);
  }, [defaultValue, onChangeRadio]);

  return (
    <>
      <FormControl component="fieldset" error={!!error}>
        {placeholder && <FormLabel component="legend">{placeholder}</FormLabel>}
        <RadioGroup
          value={value?.id?.toString() || ""}
          onChange={(e) => {
            const selectedEntry = entries.find(
              (entry) => entry.id === parseInt(e.target.value)
            );
            if (selectedEntry) {
              onChangeRadio?.([
                {
                  id: selectedEntry.id,
                  name: selectedEntry.name,
                },
              ]);
            }
          }}
        >
          {entries.map((entry) => (
            <FormControlLabel
              key={entry.id}
              value={entry.id.toString()}
              control={<Radio />}
              label={entry.name}
              disabled={readOnly}
            />
          ))}
        </RadioGroup>
      </FormControl>
      {error && (
        <div className="flex items-center gap-x-1.5">
          <Image
            src="/icons/warning-circle.svg"
            alt="warning"
            height={20}
            width={20}
            className="mt-1.5"
          />
          <p className="mt-2 self-start text-sm text-[#DE1135]">{error}</p>
        </div>
      )}
    </>
  );
};
