import { InputField } from "@/components/common/InputField";
import React from "react";

type Props = {
  value?: string;
};

export const MultiSelectForm = ({ value }: Props) => {
  return (
    <div className="flex flex-col gap-2">
      <span>{value}</span>
      <div>
        <InputField
          placeholder="Vùng nhập thông tin"
          value={""}
          onChange={() => {}}
        />
      </div>
    </div>
  );
};
