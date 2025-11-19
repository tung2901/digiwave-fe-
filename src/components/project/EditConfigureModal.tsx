import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "../common/Button";
import { ProjectConfiguration } from "@/types/project";
import { get } from "lodash";
import classNames from "classnames";

type Props = {
  onClick: (id: number, value: string) => void;
  onClose: () => void;
  loading: boolean;
  show: boolean;
  data: ProjectConfiguration | undefined;
};

export const EditConfigureModal = ({
  onClick,
  onClose,
  loading,
  show,
  data,
}: Props) => {
  const [value, setValue] = useState(data?.value ?? "");
  const isEdit = !!data?.value;
  const [isValid, setIsValid] = useState(true);

  useEffect(() => {
    setValue(data?.value ?? "");
    setIsValid(true);
  }, [data, show]);

  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    if (data?.type === "number" && isNaN(parseInt(newVal))) {
      setIsValid(false);
    } else {
      setIsValid(true);
    }
    setValue(newVal);
  };

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="bg-white absolute w-[368px] text-center p-4 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 !z-40">
          <div className="flex justify-between items-center border-gray-20 border-b mb-4 pb-4">
            <div className="text-xl text-gray-100">
              {!isEdit ? "Tạo thư mục mới" : "Cấu hình giá trị"}
            </div>
            <div
              onClick={!loading ? onClose : undefined}
              className="cursor-pointer"
            >
              <X size={20} color="#969699" />
            </div>
          </div>
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Giá trị
          </div>
          {!isValid && (
            <div className="text-red-500 text-xs mb-2">
              Giá trị không hợp lệ
            </div>
          )}
          <input
            type="text"
            placeholder="Thư mục mặc định"
            className={classNames(
              "input input-bordered w-full max-w-xs rounded-none border-t-0 border-r-0 border-l-0 border-b-2 border-gray-30 bg-gray-5",
              isValid ? "" : "border-red-500"
            )}
            onChange={handleOnChange}
            value={value}
          />
          <div className="flex flex-wrap gap-2 justify-between mt-8">
            <div className="text-black" onClick={onClose}>
              <Button disabled={loading} outlined>
                Huỷ
              </Button>
            </div>

            <div onClick={() => onClick(get(data, "id", 0), value)}>
              <Button
                loading={loading}
                backgroundColor="#5A69CC"
                textColor="white"
                disabled={!isValid}
              >
                {!isEdit ? "+ Thêm mới" : "Đổi giá trị"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  );
};
