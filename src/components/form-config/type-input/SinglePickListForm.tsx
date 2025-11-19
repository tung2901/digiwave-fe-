import { InputField } from "@/components/common/InputField";
import Select from "@mui/material/Select";
import React from "react";

type Props = {
  value: string;
};

export const SinglePickListForm = ({ value }: Props) => {
  return (
    <div className="flex flex-col gap-2">
      <span>{value}</span>
      <div className="w-full">
        <Select size="small" fullWidth placeholder="Lựa chọn" disabled />
      </div>
    </div>
  );
};
