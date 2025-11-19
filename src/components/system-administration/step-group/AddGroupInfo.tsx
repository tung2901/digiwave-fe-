import * as React from "react";
import { Input } from "../../common/Input";
import { useState } from "react";
import { Select } from "../../common/Select";
import { TextArea } from "@/components/common/TextArea";
import { Switch } from "@mui/material";

export const AddGroupInfo = () => {
  const [selectedValue, setSelectedValue] = useState("");

  // const handleChange = (event: SelectChangeEvent) => {
  //   setAge(event.target.value);
  // };
  const items = ["Nam", "Nữ"];
  const placeholder = "Select an item";
  const customClassName =
    "border-none rounded-none !border-b border-gray-20 !bg-gray-5";

  const [formData, setFormData] = useState({
    isActive: false,
  });

  const handleChange = (value: string) => {
    setSelectedValue(value);
  };

  const handleToggleIsActive = () => {
    setFormData((prevState) => ({
      ...prevState,
      isActive: !prevState.isActive,
    }));
  };

  return (
    <div>
      {/* stepper */}
      <div className="flex items-center justify-between p-6 w-full">
        <div className="flex gap-1 w-full">
          <div className="text-black text-sm font-medium w-full">
            <img className="w-full" src="/images/progres-step-1.png" alt="" />
            <div className="w-full flex">
              <span className="w-1/4 mt-1">1. Thông tin nhóm</span>
              <span className="w-1/4 mt-1">2. Quản lý tài khoản</span>
              <span className="w-1/4 mt-1">3. Quản lý chức năng</span>
              <span className="w-1/4 mt-1">4. Review</span>
            </div>
          </div>
        </div>
      </div>

      {/* form */}
      <div className="flex justify-between">
        <div className="w-1/2">
          <div className="px-4 py-2 flex flex-col gap-2 my-2">
            <div className="flex gap-1">
              <h3 className="font-medium text-sm text-black">Mã</h3>
              <div>
                <img src="/images/star.png" width={10} height={20} alt="" />
              </div>
            </div>
            <div className="w-full">
              <Input
                type="text"
                placeholder="Placeholder"
                customClassNames="w-full"
                customInputClassNames="text-sm"
              />
            </div>
          </div>

          <div className="px-4 py-2 flex flex-col gap-2 my-2">
            <div className="flex gap-1">
              <h3 className="font-medium text-sm text-black">Tên</h3>
              <div>
                <img src="/images/star.png" width={10} height={20} alt="" />
              </div>
            </div>
            <Input
              type="text"
              placeholder="Placeholder"
              customClassNames="w-full"
              customInputClassNames="text-sm"
            />
          </div>

          <div className="px-4 py-2 flex flex-col gap-2 my-2">
            <div className="flex gap-1">
              <h3 className="font-medium text-sm text-black">Quyền</h3>
              <div>
                <img src="/images/star.png" width={10} height={20} alt="" />
              </div>
            </div>
            <Input
              type="text"
              placeholder="Placeholder"
              customClassNames="w-full"
              customInputClassNames="text-sm"
            />
          </div>

          <div className="px-4 py-2 flex flex-col gap-2 my-2">
            <div className="flex gap-1">
              <h3 className="font-medium text-sm text-black">Thuộc dự án</h3>
              <div>
                <img src="/images/star.png" width={10} height={20} alt="" />
              </div>
            </div>
            <Input
              type="text"
              placeholder="Placeholder"
              customClassNames="w-full"
              customInputClassNames="text-sm"
            />
          </div>
        </div>

        <div className="w-1/2">
          <div className="px-4 py-2 flex flex-col gap-2 my-2">
            <div className="flex gap-1">
              <h3 className="font-medium text-sm text-black">Mô tả</h3>
              <div>
                <img src="/images/star.png" width={10} height={20} alt="" />
              </div>
            </div>
            <TextArea
              placeholder="Nhập mô tả"
              name="description"
              rows={6}
              value=""
              onChange={() => {}}
            />
          </div>
          <div className="px-4 py-2 flex justify-between items-center gap-2 my-2">
            <div className="text-black text-sm font-medium">
              Hiển thị trong danh mục
            </div>
            <div className="flex items-center gap-x-1 text-sm font-normal">
              <div
                className={
                  !formData.isActive ? "text-gray-50" : "text-gray-100"
                }
              >
                Tắt
              </div>
              <Switch
                value={formData.isActive}
                onChange={handleToggleIsActive}
                inputProps={{ "aria-label": "controlled" }}
                style={{ color: "#5A69CC" }}
              />
              <div
                className={formData.isActive ? "text-gray-50" : "text-gray-100"}
              >
                Bật
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
