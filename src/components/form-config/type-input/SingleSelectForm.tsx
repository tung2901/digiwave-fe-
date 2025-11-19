import { InputField } from "@/components/common/InputField";
import React from "react";

type Props = {
  value?: string;
};

export const SingleSelectForm = ({ value }: Props) => {
  return (
    <div className="flex flex-col gap-2">
      <span className="col-span-1">{value}</span>
      <div className="col-span-2">
        <InputField
          placeholder="Vùng nhập thông tin"
          value={""}
          onChange={() => {}}
        />
      </div>
    </div>
  );
};
