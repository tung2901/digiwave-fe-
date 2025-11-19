import { InputField } from "@/components/common/InputField";
import React from "react";

type Props = {
  value?: string;
};

export const AttachmentsForm = ({ value }: Props) => {
  return (
    <div className="flex flex-col gap-2">
      <span className="">{value}</span>
      <div className="">
        <InputField placeholder="Nhập dữ liệu" value={""} onChange={() => {}} />
      </div>
    </div>
  );
};
