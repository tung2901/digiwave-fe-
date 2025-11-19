import React, { useCallback, useEffect, useState } from "react";
import { useSnackBarStore } from "@/store/snackBarStore";
import { FileStatus, ScanError, VerificationStatus } from "@/types/file";
import { X } from "lucide-react";
import { LottieAnim } from "../common/LottieAnim";
import { Divider } from "../common/Divider";
import { Button } from "../common/Button";
import { PdfViewer } from "../common/PdfViewer";
import { get } from "lodash";
import { Card, CardContent } from "../ui/card";
import { ErrorChip, StatusChip } from "../common/StatusChip";
import moment from "moment";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { downloadFile } from "@/request/storeUnit";
import { StoreUnit } from "@/types/storeUnit";

type Props = {
  show: boolean;
  file?: StoreUnit;
  onClose: () => void;
  onRequireRescan?: () => void;
  onConfirm?: (
    status: VerificationStatus,
    description: ScanError
  ) => Promise<void>;
};

export const ReviewFileModal = ({
  show,
  file,
  onClose,
  onRequireRescan,
  onConfirm,
}: Props) => {
  const [loading, setLoading] = useState(false);
  const [fileUrl, setFileUrl] = useState("");

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);

  const handleLoadFile = useCallback(async () => {
    if (!file) {
      showError("Lỗi", "Không thể tải file!");
      return;
    }
    setLoading(true);
    try {
      const res = await downloadFile(file.id!);
      const uri = URL.createObjectURL(res);
      setFileUrl(uri);
    } catch (error) {
      showError("Lỗi", "Không thể tải file!");
    } finally {
      setLoading(false);
    }
  }, [file]);

  const handleConfirmClick = () => {
    const status = VerificationStatus.VERIFICATIONED;
    const description: ScanError = {
      reasons: [],
      description: "",
    };
    onConfirm && onConfirm(status, description);
  };

  useEffect(() => {
    if (show && file) {
      handleLoadFile();
    }
  }, [file]);

  const buildContent = (
    <div className="w-full h-full flex flex-col overflow-y-auto relative">
      <div className="flex justify-between items-center border-gray-20 border-b p-4">
        <div className="text-xl text-gray-100">{get(file, "path", "")}</div>
        <div
          onClick={!loading ? onClose : undefined}
          className="cursor-pointer"
        >
          <X size={20} color="#969699" />
        </div>
      </div>
      <div className="grid grid-cols-5 grow divide-x !h-[calc(100%-63px-75px)] ">
        <div className="col-span-3 h-full overflow-y-auto">
          {fileUrl && <PdfViewer fileUrl={fileUrl} />}
        </div>
        <div className="col-span-2 p-4 h-full overflow-y-auto">
          <Tabs defaultValue="error-info">
            <TabsList>
              <TabsTrigger value="error-info">Lưu ý</TabsTrigger>
              <TabsTrigger value="file-info">Thông tin file</TabsTrigger>
            </TabsList>
            <TabsContent value="file-info">
              <Card>
                <CardContent className="text-left p-4">
                  <div>
                    <div className="font-semibold text-sm">Tên file:</div>
                    <div className="text-sm">{file?.name}</div>
                  </div>
                  <div className="mt-4">
                    <div className="font-semibold text-sm">Trạng thái:</div>
                    <div className="flex mt-1 gap-x-1.5">
                      <StatusChip status={file?.status ?? FileStatus.SCAN} />
                      {file?.inputDataError && (
                        <ErrorChip status="Kiểm duyệt thất bại" />
                      )}
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="font-semibold text-sm">Ngày upload:</div>
                    <div className="text-sm">
                      {moment(file?.createdAt).format("DD/MM/yyyy")}
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="font-semibold text-sm">Người upload:</div>
                    <div className="text-sm">
                      {get(file, "uploader.username", "--")}
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="font-semibold text-sm">
                      Người nhập liệu:
                    </div>
                    <div className="text-sm">
                      {get(file, "userInput.username", "--")}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="error-info">
              <Card>
                <CardContent className="text-left p-4">
                  <div className="text-sm text-gray-80">
                    Vui lòng kiểm tra kỹ thông tin trước khi xác nhận, gồm các
                    trường hợp sau:
                    <Divider className="my-2" />
                    <ul className="list-disc list-inside italic">
                      <li>Hình ảnh scan không rõ ràng, bị nhoè, mờ</li>
                      <li>Chữ trên tài liệu scan không rõ ràng, mờ, nhoè</li>
                      <li>Tài liệu bị gập, che khuất nội dung, nhàu nát</li>
                    </ul>
                    <div className="mt-4">
                      Nếu không thoả mãn các tiêu chí trên, xin vui lòng yêu cầu
                      Scan lại.
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <div className="sticky bottom-0 w-full bg-white">
        <div className="flex justify-between p-4 pb-4 border-t w-full">
          <Button className="border border-gray-20" onClick={onRequireRescan}>
            Yêu cầu scan lại
          </Button>
          <Button className="bg-blue-50 text-white" onClick={handleConfirmClick}>
            Chấp nhận
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="bg-white absolute w-[90%] h-[88%] text-center top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 !z-40">
          {loading ? <LottieAnim /> : buildContent}
        </div>
      </div>
    )
  );
};
