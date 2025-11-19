import { InputField } from "@/components/common/InputField";
import { Select } from "@mui/material";
import React from "react";

type Props = {
  value?: string;
};

export const MultiPickListForm = ({ value }: Props) => {
  return (
    <div className="flex flex-col gap-2">
      <span className="">{value}</span>
      <div className="w-full">
        <Select size="small" fullWidth placeholder="Lựa chọn" disabled />
      </div>
    </div>
  );
};
