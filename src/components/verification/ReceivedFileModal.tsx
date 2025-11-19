import React from "react";
import { X } from "lucide-react";
import { Button } from "../common/Button";
import { Divider } from "../common/Divider";
import { InputField } from "../common/InputField";
import { FileReceived } from "@/types/file-received";
import { useSnackBarStore } from "@/store/snackBarStore";
type Props = {
  typeLabel: string;
  show: boolean;
  loading: boolean;
  formReceivedData: FileReceived;
  maxFilesReceive: number;
  onClose: () => void;
  onConfirmReceived: () => Promise<void>;
  handleOnChange: (key: string, value: string) => void;
};

export const ReceivedFileModal = ({
  loading,
  typeLabel,
  show,
  formReceivedData,
  maxFilesReceive,
  onClose,
  onConfirmReceived,
  handleOnChange,
}: Props) => {
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);

  const handleClose = () => {
    onClose?.();
  };

  const handleConfirm = async () => {
    onConfirmReceived();
  };

  // const handleAdd = async () => {
  //   if (
  //     formReceivedData.numberOfCoverFiles > MAX_COVER_FILES_RECEIVE ||
  //     formReceivedData.numberOfFiles > MAX_FILES_RECEIVE
  //   ) {
  //     showError("Lỗi", "Số lượng file nhận không hợp lệ");
  //   } else {
  //     //@TODO: handle receive file here
  //   }
  //   handleClose();
  // };

  return (
    show && (
      <div>
        <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
          <div className="relative mx-auto flex flex-col bg-white w-[408px] rounded-none p-0">
            <div className="flex items-center justify-between py-4 px-6 w-full">
              <div className="text-lg font-semibold">Nhận file kiểm tra</div>
              <button onClick={handleClose} disabled={loading}>
                <X size={20} />
              </button>
            </div>
            <Divider />

            <div className="mb-4">
              <form className="px-6 py-4 flex flex-col gap-y-4">
                <div className="flex flex-col gap-2 my-2">
                  <div className="flex gap-1">
                    <div className="font-medium text-sm text-black">
                      Số lượng file bìa
                    </div>
                    <div className="text-red-500">*</div>
                  </div>
                  {formReceivedData.numberOfCoverFiles > maxFilesReceive && (
                    <div className="text-red-500 text-sm">
                      Số lượng file bìa không được vượt quá {maxFilesReceive}
                    </div>
                  )}
                  <InputField
                    value={formReceivedData.numberOfCoverFiles.toString()}
                    placeholder={`Nhập tên ${typeLabel}`}
                    onChange={(value: string) =>
                      handleOnChange("numberOfCoverFiles", value)
                    }
                    name="numberOfCoverFiles"
                  />
                </div>
                <div className="flex flex-col gap-2 my-2">
                  <div className="flex gap-1">
                    <div className="font-medium text-sm text-black">
                      Số lượng file
                    </div>
                    <div className="text-red-500">*</div>
                  </div>
                  {formReceivedData.numberOfFiles > maxFilesReceive && (
                    <div className="text-red-500 text-sm">
                      Số lượng file không được vượt quá {maxFilesReceive}
                    </div>
                  )}
                  <InputField
                    value={formReceivedData.numberOfFiles.toString()}
                    placeholder={`Nhập tên ${typeLabel}`}
                    onChange={(value: string) =>
                      handleOnChange("numberOfFiles", value)
                    }
                    name="numberOfFiles"
                  />
                </div>
              </form>
            </div>
            <Divider />
            <div className="flex justify-between p-6">
              <Button
                onClick={handleClose}
                size="small"
                outlined
                className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
                disabled={loading}
              >
                Thoát
              </Button>
              <Button
                className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
                onClick={handleConfirm}
                loading={loading}
              >
                <span className="text-sm text-gray-0 font-medium">
                  Xác nhận
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  );
};
