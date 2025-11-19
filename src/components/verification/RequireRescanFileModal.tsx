import React, { useState } from "react";
import { X } from "lucide-react";
import { Button } from "../common/Button";
import { Divider } from "../common/Divider";
import { Checkbox } from "@mui/material";
import { useSnackBarStore } from "@/store/snackBarStore";
import { ScanError, VerificationStatus } from "@/types/file";
import { RichTextEditor } from "../common/RichTextEditor";

type Props = {
  loading: boolean;
  type: string;
  typeLabel: string;
  show: boolean;
  onClose?: () => void;
  onConfirm?: (
    status: VerificationStatus,
    description: ScanError
  ) => Promise<void>;
};
// type CheckboxKeys = "unclearScan" | "unclearText" | "foldedDocument" | "other";

const checkbox: Record<string, string> = {
  unclearScan: "Hình ảnh scan không rõ ràng, bị nhoè, mờ",
  unclearText: "Chữ trên tài liệu scan không rõ ràng, mờ, nhoè",
  foldedDocument: "Tài liệu bị gập, che khuất nội dung, nhàu nát",
  other: "Khác",
};

export const RequireRescanFileModal = ({
  show,
  onClose,
  onConfirm,
  loading,
}: Props) => {
  const [description, setDescription] = useState("");
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);

  const [checkboxes, setCheckboxes] = useState<Record<string, boolean>>({
    unclearScan: false,
    unclearText: false,
    foldedDocument: false,
    other: false,
  });

  const handleClose = () => {
    onClose?.();
  };

  const handleResetState = () => {
    setDescription("");
    setCheckboxes({
      unclearScan: false,
      unclearText: false,
      foldedDocument: false,
      other: false,
    });
  };

  const handleConfirm = async () => {
    const selectedReasons = Object.entries(checkboxes)
      .filter(([key, value]) => value)
      .map(([key]) => key);
    const fullDescription = {
      reasons: selectedReasons.map((key) => checkbox[key]),
      description: description,
    };
    const status = VerificationStatus.FAIL_VERIFICATION;
    await onConfirm?.(status, fullDescription);
    handleResetState();
    handleClose();
  };

  const handleCheckboxChange = (key: string) => {
    setCheckboxes((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    show && (
      <div>
        <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
          <div className="relative mx-auto flex flex-col bg-white w-[450px] rounded-none p-0">
            <div className="flex items-center justify-between py-4 px-6 w-full">
              <div className="text-lg font-semibold">
                Yêu cầu scan lại tài liệu
              </div>
              <button onClick={handleClose} disabled={loading}>
                <X size={20} />
              </button>
            </div>
            <Divider />

            <div className="mb-4">
              <form className="px-6 py-4 flex flex-col gap-y-4">
                <div className="flex flex-col gap-2 my-2 text-sm text-gray-80">
                  <div className="flex gap-1">
                    <div className="font-medium text-black">Lý do</div>
                    <div className="text-red-500">*</div>
                  </div>
                  <div className="text-gray-80">Lựa chọn các lý do phù hợp</div>
                  <div className="flex items-center">
                    <Checkbox
                      size="small"
                      checked={checkboxes.unclearScan}
                      onChange={() => handleCheckboxChange("unclearScan")}
                    />
                    <div>Hình ảnh scan không rõ ràng, bị nhoè, mờ</div>
                  </div>
                  <div className="flex items-center">
                    <Checkbox
                      size="small"
                      checked={checkboxes.unclearText}
                      onChange={() => handleCheckboxChange("unclearText")}
                    />
                    <div>Chữ trên tài liệu scan không rõ ràng, mờ, nhoè</div>
                  </div>
                  <div className="flex items-center">
                    <Checkbox
                      size="small"
                      checked={checkboxes.foldedDocument}
                      onChange={() => handleCheckboxChange("foldedDocument")}
                    />
                    <div>Tài liệu bị gập, che khuất nội dung, nhàu nát</div>
                  </div>
                  <div className="flex items-center">
                    <Checkbox
                      size="small"
                      checked={checkboxes.other}
                      onChange={() => handleCheckboxChange("other")}
                    />
                    <div>Khác</div>
                  </div>
                  {checkboxes.other && (
                    <>
                      <div className="font-medium text-sm text-black mt-4">
                        Mô tả
                      </div>
                      <RichTextEditor
                        initValue={description}
                        onChange={(value: string) => setDescription(value)}
                        placeholder="Mô tả"
                        customClassNames="h-20 mb-4"
                      />
                      {/* <TextArea
                        value={description}
                        placeholder="Placeholder text"
                        onChange={(value: string) => setDescription(value)}
                        name="description"
                      /> */}
                    </>
                  )}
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
