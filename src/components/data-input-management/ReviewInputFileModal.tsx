import React, { useCallback, useEffect, useState } from "react";
import { useSnackBarStore } from "@/store/snackBarStore";

import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Plus,
  TriangleAlert,
  X,
} from "lucide-react";
import { LottieAnim } from "../common/LottieAnim";
import { Divider } from "../common/Divider";
import { Button } from "../common/Button";
import {
  FileStatus,
  InputError,
  VerificationInputDataFileBody,
  VerificationStatus,
} from "@/types/file";
import { NoData, NoDataDialog } from "../common/NoData";
import { TextArea } from "../common/TextArea";
import { get } from "lodash";
import qs from "qs";
import { getFormFileData } from "@/request/formData";
import {
  FormConfigureDataType,
  FormFileConfigure,
  FormFileDataType,
} from "@/types/form";
import { FORM_FIELD_TYPE } from "@/const/formField";
import { InputForm } from "./InputForm";
import { PdfViewer } from "../common/PdfViewer";
import { localStorageHelper } from "@/util/local-storage";
import { RichTextEditor } from "../common/RichTextEditor";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Card, CardContent, CardFooter } from "../ui/card";
import { ErrorChip, StatusChip } from "../common/StatusChip";
import moment from "moment";
import { downloadFile } from "@/request/storeUnit";
import { Checkbox } from "@mui/material";
import { StoreUnit } from "@/types/storeUnit";

type Props = {
  show: boolean;
  file?: StoreUnit;
  onClose?: () => void;
  onVerify?: (body: VerificationInputDataFileBody) => Promise<void>;
  onRefresh?: () => void;
};

export const ReviewInputFileModal = ({
  show,
  file,
  onClose,
  onVerify,
  onRefresh,
}: Props) => {
  const [loading, setLoading] = useState(false);
  const [fileUrl, setFileUrl] = useState("");
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);
  const [isShowReVerification, setIsShowReVerification] = useState(false);
  const [isShowDetailFormData, setIsShowDetailFormData] = useState(true);
  const [rejectDescription, setRejectDescription] = useState("");
  const [formFileData, setFormFileData] = useState<FormFileDataType>();
  const [selectedItems, setSelectedItems] = useState<{ id: number }[]>([]);

  const fetchFormData = useCallback(async () => {
    try {
      setLoading(true);
      const query = qs.stringify({
        populate: [
          "storeUnit",
          "form",
          "formConfigureDatas",
          "formConfigureDatas.configure",
          "formConfigureDatas.configure.field",
          "formConfigureDatas.configure.dataSource",
          "formConfigureDatas.configure.dataSource.entries",
        ],
        filters: {
          storeUnit: {
            id: {
              $eq: file?.id,
            },
          },
        },
      });
      const response = await getFormFileData(query);
      setFormFileData(response.data[0]);
    } catch (error) {
      showError("Lỗi", "Không thể tải dữ liệu nhập");
    } finally {
      setLoading(false);
    }
  }, [file]);

  const handleLoadFile = useCallback(async () => {
    if (!file) {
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
  }, [file, showError]);

  const selectedItemIds = selectedItems.map((item) => item.id.toString());

  const handleConfirm = async (
    description: InputError = {
      selectedItems: selectedItemIds,
      other: rejectDescription,
    }
  ) => {
    try {
      setLoading(true);
      const body: VerificationInputDataFileBody = {
        fileId: get(file, "id", 0),
        status: !isShowReVerification
          ? VerificationStatus.VERIFICATIONED
          : VerificationStatus.FAIL_VERIFICATION,
        description,
        projectId: localStorageHelper.getItem<number>("projectId") || 0,
      };

      onVerify && (await onVerify(body));
    } catch (error) {
      console.log(error);
      showError("Lỗi", "Yêu cầu thất bại");
    } finally {
      await fetchFormData();
      setIsShowReVerification(false);
      setRejectDescription("");
      setIsShowDetailFormData(false);
      onRefresh && onRefresh();
      setLoading(false);
    }
  };

  const handleClose = () => {
    onClose && onClose();
    setIsShowReVerification(false);
    setRejectDescription("");
    setSelectedItems([]);
    setIsShowDetailFormData(false);
  };

  const handleCheckboxChange = (id: number) => {
    const index = selectedItems.findIndex((item) => item.id === id);
    if (index !== -1) {
      setSelectedItems((prev) => [
        ...prev.slice(0, index),
        ...prev.slice(index + 1),
      ]);
    } else {
      setSelectedItems((prev) => [...prev, { id }]);
    }
  };

  const renderForm = (
    config: Partial<FormConfigureDataType>,
    formFileId: number,
    file?: StoreUnit
  ) => {
    const dataType = get(config, "configure.field.dataType");
    let entries = get(config, "configure.dataSource.entries", []);
    if (
      dataType === FORM_FIELD_TYPE.SELECT ||
      dataType === FORM_FIELD_TYPE.MULTI_SELECT ||
      dataType === FORM_FIELD_TYPE.CHECKBOX ||
      dataType === FORM_FIELD_TYPE.RADIO
    ) {
      entries = get(config, "configure.dataSource.entries", []);
    }

    return (
      <InputForm
        configId={get(config, "data.id", 0)}
        defaultValue={config.value}
        formId={formFileId}
        fileId={file?.id ?? 0}
        dataType={dataType}
        entries={entries}
        disabled={true}
      />
    );
  };

  useEffect(() => {
    setSelectedItems([]);
    if (file) handleLoadFile();
    fetchFormData();
  }, [file, handleLoadFile]);

  const buildContent = (
    <>
      <div className="w-full h-full flex flex-col relative">
        <div className="flex justify-between items-center border-gray-20 border-b p-4">
          <div className="text-xl text-gray-100">{get(file, "path", "")}</div>
          <div
            onClick={!loading ? handleClose : undefined}
            className="cursor-pointer"
          >
            <X size={20} color="#969699" />
          </div>
        </div>
        <div className="grid grid-cols-5 grow divide-x max-h-screen overflow-hidden">
          <div className="h-full col-span-3 overflow-y-auto">
            {fileUrl && <PdfViewer fileUrl={fileUrl} />}
          </div>
          <div className="col-span-2 h-full overflow-y-auto p-4">
            <div className="flex flex-col h-full">
              <Tabs defaultValue="form" className="h-full">
                <TabsList className="">
                  <TabsTrigger value="form">Mẫu nhập</TabsTrigger>
                  <TabsTrigger value="file-info">Thông tin file</TabsTrigger>
                  <TabsTrigger value="error-info">Chi tiết lỗi</TabsTrigger>
                </TabsList>
                <TabsContent value="form" className="mt-4 h-[calc(100%-81px)]">
                  <Card className="h-full">
                    <CardContent className="p-4 h-[calc(100%-64px)] grow flex flex-col">
                      <div
                        className="grow overflow-y-auto max-h-full flex flex-col gap-4"
                        onClick={() => setIsShowDetailFormData((prev) => !prev)}
                      >
                        <div className="flex flex-col justify-start items-center mt-4 gap-y-6">
                          {!formFileData?.form && (
                            <NoData customClasses="!min-h-[220px] mt-10" />
                          )}
                          {formFileData?.form && (
                            <div className="flex gap-2 items-center justify-between">
                              <div className="flex items-center justify-between py-2 px-3 grow">
                                <div className="mr-2">Tên mẫu nhập:</div>
                                <div>{get(formFileData, "form.name", "")}</div>
                              </div>
                            </div>
                          )}
                        </div>
                        {formFileData?.formConfigureDatas.map((data) => (
                          <div
                            key={data.id}
                            className="mb-4 flex flex-col gap-1"
                          >
                            <div className="flex gap-1 items-center">
                              <span className="text-gray-80 mb-1">
                                {get(data, "configure.title", "")}
                              </span>
                              {get(data, "configure.isRequire", false) && (
                                <span className="text-red-500">*</span>
                              )}
                              {Array.isArray(
                                get(file, "inputDataError.selectedItems")
                              ) &&
                                get(
                                  file,
                                  "inputDataError.selectedItems",
                                  [] as string[]
                                ).includes(data.id.toString()) && (
                                  <div className="relative group">
                                    <TriangleAlert
                                      color="red"
                                      size={16}
                                      className="mb-1 cursor-pointer"
                                    />
                                    <div className="absolute hidden group-hover:block border border-red-400 bg-white text-red-400 text-sm rounded py-1 px-2 top-5 left-[54%] -translate-x-1/2 z-50 w-max">
                                      Trường thông tin nhập sai
                                    </div>
                                  </div>
                                )}
                            </div>
                            {formFileData &&
                              renderForm(
                                data,
                                get(formFileData, "form.id", 0),
                                file
                              )}
                          </div>
                        ))}
                        {isShowReVerification && (
                          <div className="flex flex-col bg-white min-h-80 mt-4">
                            <div>
                              Yêu cầu nhập lại tài liệu{" "}
                              <span className="text-red-500">*</span>
                            </div>
                            <Divider className="my-3" />
                            <div className="h-full">
                              <div className="text-sm">Nội dung yêu cầu</div>
                              <div className="px-4 py-3 h-full">
                                <RichTextEditor
                                  customClassNames="h-40"
                                  initValue={rejectDescription}
                                  onChange={(value: string) =>
                                    setRejectDescription(value)
                                  }
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="file-info">
                  <Card className="h-full">
                    <CardContent className="text-left p-4">
                      <div>
                        <div className="font-semibold text-sm">Tên file:</div>
                        <div className="text-sm">{file?.name}</div>
                      </div>
                      <div className="mt-4">
                        <div className="font-semibold text-sm">Trạng thái:</div>
                        <div className="flex mt-1 gap-x-1.5">
                          <StatusChip
                            status={file?.status ?? FileStatus.SCAN}
                          />
                          {file?.inputDataError && (
                            <ErrorChip status="Kiểm duyệt thất bại" />
                          )}
                        </div>
                      </div>
                      <div className="mt-4">
                        <div className="font-semibold text-sm">
                          Ngày upload:
                        </div>
                        <div className="text-sm">
                          {moment(file?.createdAt).format("DD/MM/yyyy")}
                        </div>
                      </div>
                      <div className="mt-4">
                        <div className="font-semibold text-sm">
                          Người upload:
                        </div>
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
                    <CardContent className="text-left text-sm p-4">
                      <div className="font-semibold mb-2">Lý do:</div>
                      {file?.inputDataError ? (
                        <div
                          dangerouslySetInnerHTML={{
                            __html: get(file, "inputDataError.other", "--"),
                          }}
                        />
                      ) : (
                        <NoDataDialog title="Không có chi tiết" />
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
              {/* data end */}
            </div>
          </div>
        </div>
      </div>
    </>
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
