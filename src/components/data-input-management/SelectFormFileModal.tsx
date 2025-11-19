import React, { useState } from "react";
import { Divider } from "../common/Divider";
import { Button } from "../common/Button";
import { ArrowLeft, Search } from "lucide-react";
import { InputAdornment, TextField } from "@mui/material";
import { FormFile } from "@/types/form";
import { get } from "lodash";
import { FileType as StoreUnit } from "@/types/file";

type Props = {
  show: boolean;
  loading: boolean;
  formFiles: FormFile[];
  selectedFormFile?: FormFile;
  onClose: () => void;
  onConfirm: (selectedItem: FormFile) => void;
};

export const SelectFormFileModal = ({
  show,
  onClose,
  onConfirm,
  loading,
  formFiles = [],
  selectedFormFile,
}: Props) => {
  const [selectedItem, setSelectedItem] = useState<number>();
  const [searchKey, setSearchKey] = useState("");

  const filters = (
    <div className="mb-8">
      <TextField
        variant="filled"
        placeholder="Tìm kiếm tên file"
        size="small"
        fullWidth
        hiddenLabel
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search />
            </InputAdornment>
          ),
          classes: {
            underline: "",
          },
        }}
        value={searchKey}
        onChange={(e) => {
          setSearchKey(e.target.value);
        }}
      />
    </div>
  );

  const handleRadioChange = (id: number) => {
    setSelectedItem(id);
  };

  const handleClose = () => {
    onClose?.();
    setSelectedItem(undefined);
  };

  const handleConfirm = async () => {
    if (onConfirm && selectedItem !== null) {
      const selected = formFiles.find((item) => item.id === selectedItem);
      if (!selected) {
        return;
      }
      if (selected && selected.configures && selected.configures.length > 0) {
        selected.configures.sort((a, b) => a.order - b.order);
      }
      await onConfirm(selected);
    }
    handleClose();
    // setSelectedItem(null);
  };

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto flex flex-col bg-white w-[408px] rounded-none p-0">
          <div className="flex items-center justify-center py-4 px-6 w-full">
            <div className="text-lg font-semibold">Chọn biểu mẫu</div>
          </div>
          <Divider />
          <div className="mb-4 h-[300px] overflow-y-auto">
            <form className="px-6 py-4 flex flex-col gap-y-4">
              <div className="flex flex-col gap-2 my-2 text-sm text-gray-80">
                <div className="font-medium text-black mb-2">
                  Danh sách biểu mẫu
                </div>
                {filters}
                {formFiles.map((item) => (
                  <div
                    className="flex items-center border-b border-gray-20 pb-2"
                    key={item.id}
                  >
                    <input
                      type="radio"
                      checked={
                        selectedItem
                          ? selectedItem === item.id
                          : get(selectedFormFile, "id", 0) === item.id
                      }
                      onChange={() => handleRadioChange(get(item, "id", 0))}
                    />
                    <div className="ml-2">{item.name}</div>
                  </div>
                ))}
              </div>
            </form>
          </div>
          <Divider />
          <div className="flex justify-between p-6">
            <Button
              onClick={handleClose}
              size="small"
              outlined
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none border-0 shadow-none !p-0"
              disabled={loading}
            >
              <ArrowLeft size={16} strokeWidth={3} className="mr-2" />
              Quay lại
            </Button>
            <Button
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
              onClick={handleConfirm}
              loading={loading}
            >
              <span className="text-sm text-gray-0 font-medium">Xác nhận</span>
            </Button>
          </div>
        </div>
      </div>
    )
  );
};
