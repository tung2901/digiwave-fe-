import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSnackBarStore } from "@/store/snackBarStore";
import { downloadFile, editFile } from "@/request/file";
import { FileStatus, VerificationStatus } from "@/types/file";
import { Plus, X, TriangleAlert, ArrowLeft } from "lucide-react";
import { LottieAnim } from "../common/LottieAnim";
import { Divider } from "../common/Divider";
import { Button } from "../common/Button";
import {
  FormConfigureData,
  FormFile,
  FormFileConfigure,
  FormFileDataType,
} from "@/types/form";
import { NoData, NoDataDialog } from "../common/NoData";
import {
  createFormFileData,
  updateFormFileData,
} from "@/request/project/form-config/form";
import { FORM_FIELD_TYPE } from "@/const/formField";
import { first, get, isArray, isObject, set } from "lodash";
import { InputForm } from "./InputForm";
import { PdfViewer } from "../common/PdfViewer";
import { RichTextEditor } from "../common/RichTextEditor";
import qs from "qs";
import { deleteFormFileData, getFormFileData } from "@/request/formData";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Card, CardContent, CardFooter } from "../ui/card";
import { ErrorChip, StatusChip } from "../common/StatusChip";
import moment from "moment";
import { useInputFile } from "@/hooks/data-input-management/input-file/useInputFile";
import { verifyFormConfigDatas } from "@/util/form-file-data";
import { FORM_FILE_TYPE } from "@/const/form-file";
import { StoreUnit } from "@/types/storeUnit";
import { convertStringToOcrKey } from "@/util/string";
import { OcrSelect } from "./OcrSelect";
import { CommonTable } from "../common/CommonTable";

type Props = {
  show: boolean;
  file?: StoreUnit;
  onClose: () => void;
  onError: () => void;
  onSaveAdd: () => void;
  onVerification: () => void;
  onConfirm?: (
    status?: VerificationStatus.VERIFICATIONED,
    description?: string
  ) => Promise<void>;
  formFile?: FormFile;
  formFiles?: FormFile[];
  onSelectFormFile: () => void;
  onErrorReport?: (description: string) => Promise<void>;
  onFormFileBack?: (formFile?: FormFile) => void;
  getNextFile?: (currentFileId: number) => StoreUnit | undefined;
  onRefreshInputFiles?: () => Promise<void>;
  onShowNextFile?: (nextFile: StoreUnit) => void;
  extractOcrData?: (fileId: number) => void;
};

export const ReviewFileModal = ({
  show,
  file,
  onClose,
  onError,
  onSaveAdd,
  onVerification,
  onSelectFormFile,
  onConfirm,
  formFile,
  formFiles,
  onErrorReport,
  onFormFileBack,
  getNextFile,
  onRefreshInputFiles,
  onShowNextFile,
  extractOcrData,
}: Props) => {
  const [loading, setLoading] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [fileUrl, setFileUrl] = useState("");
  const [activeTab, setActiveTab] = useState("form");

  const [isShowError, setIsShowError] = useState(false);
  const [errorDescription, setErrorDescription] = useState("");
  const [formFileData, setFormFileData] = useState<FormFileDataType>();
  const [currentFormFile, setCurrentFormFile] = useState<FormFile>();

  const prevFileId = useRef<number>();

  const {
    handleRefresh,
    setSelectedFormFile,
    ocrValues,
    setOcrValues,
    formatOcrData,
  } = useInputFile();

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);

  const [createFormConfigureData, setCreateFormConfigureData] = useState<
    Partial<{ id: number; configure: number; value: string }>[]
  >([]);

  const columns = [
    {
      header: "Trường dữ liệu",
      accessorKey: "field",
    },
    {
      header: "Giá trị",
      accessorKey: "value",
    },
  ];

  const handleLoadFile = async () => {
    if (!file) {
      showError("Lỗi", "Không thể tải file!");
      return;
    }
    try {
      if (!file || !file.id) return;
      // setLoading(true);
      const res = await downloadFile(file.id);
      const uri = URL.createObjectURL(res);
      setFileUrl(uri);
    } catch (error) {
      console.log("Unexpected Error");
      showError("Lỗi", "Không thể tải file!");
    } finally {
      // setLoading(false);
    }
  };

  const handleConfirm = async () => {
    const isAllRequireFieldFilled = verifyFormConfigDatas(
      createFormConfigureData,
      currentFormFile,
      formFileData
    );
    if (!isAllRequireFieldFilled) {
      showError("Lỗi", "Vui lòng điền đầy đủ thông tin");
      setLoading(false);
      return false;
    }

    try {
      if (!file && !formFileData && !currentFormFile) return false;
      // check if createFormConfigureData is fill all required field
      if (!get(file, "formFileData") && get(currentFormFile, "id")) {
        if (!file || !file.id) return false;
        await editFile(file!.id, {
          formFile: get(currentFormFile, "id", 0),
        });
        const body = {
          fileId: get(file, "id", 0),
          formId: get(currentFormFile, "id", 0),
          datas: createFormConfigureData.map((config) => {
            return {
              configure: config.configure,
              value: config.value,
            };
          }),
        };
        await createFormFileData(body);
      } else {
        const body = {
          fileId: get(file, "id", 0),
          formId: get(formFileData, "form.id", 0),
          datas: createFormConfigureData,
        };
        await updateFormFileData(get(formFileData, "id", 0), body);
      }
      await fetchFormData();
      await handleRefresh();
      return true;
    } catch (error) {
      console.log("Unexpected Error");
      showError("Lỗi", "Xác nhận thất bại!");
    }
  };

  const resetFormState = () => {
    setCurrentFormFile(undefined);
    setFormFileData(undefined);
    setFileUrl("");
    setCreateFormConfigureData([]);
    setIsShowError(false);
    setErrorDescription("");
    setActiveTab("form");
  };

  const handleClose = () => {
    onClose && onClose();
    setSelectedFormFile(undefined);
    resetFormState();
    onFormFileBack && onFormFileBack(undefined);
    prevFileId.current = undefined;
  };

  const handleError = () => {
    onError && onError();
  };

  const handleBack = () => {
    setSelectedFormFile(undefined);
    setFormFileData(undefined);
    onFormFileBack && onFormFileBack(undefined);
    setCurrentFormFile(undefined);
  };

  const handleVerification = async () => {
    if (!currentFormFile && !formFileData) {
      showError("Lỗi", "Chưa chọn form file");
      return;
    } else {
      try {
        setLoading(true);
        const res = await handleConfirm();
        if (res) {
          onVerification && onVerification();
          showSuccess("Thành công", "Chuyển duyệt thành công");

          // Refetch input files to get updated data
          if (onRefreshInputFiles) {
            await onRefreshInputFiles();
          }

          // Check if there's a next file and show it
          if (file && file.id && getNextFile) {
            const nextFile = getNextFile(file.id);
            if (nextFile && onShowNextFile) {
              onShowNextFile(nextFile);
              return; // Don't close modal, just show next file
            }
          }

          // If no next file, close the modal
          handleClose();
        }
      } catch (error) {
        console.error(error);
        showError("Lỗi", "Không thể chuyển duyệt");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleErrorReport = async () => {
    onErrorReport && onErrorReport(errorDescription);
  };

  const handleChangeConfigureData = useCallback(
    (configId: number, newValue: string) => {
      // Helper function to get field entries based on context
      const getFieldEntries = (
        configId: number
      ): { id: number; name: string }[] => {
        if (currentFormFile) {
          const configure = currentFormFile.configures?.find(
            (c) => c.id === configId
          );
          return get(configure, "dataSource.entries", []);
        } else if (formFileData) {
          const configureData = formFileData.formConfigureDatas?.find(
            (cd) => cd.configure.id === configId
          );
          return get(configureData, "configure.dataSource.entries", []);
        }
        return [];
      };

      // Find the configure to get its data type for validation
      let configureDataType = null;
      if (currentFormFile) {
        const configure = currentFormFile.configures?.find(
          (c) => c.id === configId
        );
        configureDataType = get(configure, "field.dataType");
      } else if (formFileData) {
        const configureData = formFileData.formConfigureDatas?.find(
          (cd) => cd.configure.id === configId
        );
        configureDataType = get(configureData, "configure.field.dataType");
      }

      // Get entries for select-type fields
      const entries = getFieldEntries(configId);

      // Format the value based on data type using the utility function
      const formattedValue = formatValueByType(
        newValue,
        configureDataType,
        entries
      );

      // Update createFormConfigureData for API calls
      const existingConfigIndex = createFormConfigureData.findIndex(
        (item) => get(item, "configure", 0) === configId
      );

      if (existingConfigIndex !== -1) {
        setCreateFormConfigureData((prev) => {
          const updatedComponents = [...prev];
          updatedComponents[existingConfigIndex] = {
            ...updatedComponents[existingConfigIndex],
            value: formattedValue,
          };
          return updatedComponents;
        });
      } else {
        setCreateFormConfigureData((prev) => {
          const updatedComponents = [...prev];
          updatedComponents.push({
            configure: configId,
            value: formattedValue,
          });
          return updatedComponents;
        });
      }

      const isCurrentFormFile =
        !get(file, "formFileData") && get(currentFormFile, "id");

      if (isCurrentFormFile && currentFormFile) {
        const mappedCurrentFormFile = {
          ...currentFormFile,
          configures: get(currentFormFile, "configures")
            ?.filter((configure) => {
              if (!configure || !configure.field) return false;
              else if (configure.field.dataType === FORM_FIELD_TYPE.HIDDEN)
                return false;

              return true;
            })
            ?.map((configure) => {
              if (configure.id === configId) {
                return {
                  ...configure,
                  value: formattedValue,
                };
              } else {
                return configure;
              }
            }),
        };
        setCurrentFormFile(mappedCurrentFormFile);
      }
      if (!isCurrentFormFile) {
        const mappedFormFileData = {
          ...formFileData,
          formConfigureDatas: get(formFileData, "formConfigureDatas")
            ?.filter((configureData) => {
              if (
                !configureData ||
                !configureData.configure ||
                !configureData.configure.field
              )
                return false;
              else if (
                configureData.configure.field.dataType ===
                FORM_FIELD_TYPE.HIDDEN
              )
                return false;

              return true;
            })
            ?.map((configureData) => {
              if (configureData.configure.id === configId) {
                return {
                  ...configureData,
                  value: formattedValue,
                  configure: {
                    ...configureData.configure,
                    value: formattedValue,
                  },
                };
              } else {
                return configureData;
              }
            }),
        };
        setFormFileData(mappedFormFileData as FormFileDataType);
      }
    },
    [formFileData, currentFormFile, file, createFormConfigureData]
  );

  /**
   * Format ocr values
   */
  // Utility functions for value formatting
  const formatDateValue = (value: string): string => {
    const trimmedValue = value.trim();

    // First check if the value contains any numbers (basic date validation)
    if (!/\d/.test(trimmedValue)) {
      console.warn(
        `Value "${value}" doesn't contain numbers, skipping date parsing`
      );
      return "";
    }

    // Try different date formats that OCR might extract
    const dateFormats = [
      "DD/MM/YYYY",
      "MM/DD/YYYY",
      "YYYY-MM-DD",
      "DD-MM-YYYY",
      "YYYY/MM/DD",
      "DD/MM/YY",
      "MM/DD/YY",
    ];
    let parsedDate = null;

    for (const format of dateFormats) {
      const parsed = moment(trimmedValue, format, true);
      if (parsed.isValid()) {
        parsedDate = parsed;
        break;
      }
    }

    // If no standard format works, try flexible parsing but be more strict
    if (!parsedDate) {
      const flexibleParsed = moment(trimmedValue);
      // Only accept flexible parsing if it results in a reasonable date
      if (
        flexibleParsed.isValid() &&
        flexibleParsed.year() > 1900 &&
        flexibleParsed.year() < 2100
      ) {
        parsedDate = flexibleParsed;
      }
    }

    // Format to expected format (DD/MM/YYYY)
    if (parsedDate && parsedDate.isValid()) {
      return parsedDate.format("DD/MM/YYYY");
    } else {
      console.warn(`Could not parse "${value}" as date, clearing field`);
      return "";
    }
  };

  const formatSelectValue = (
    value: string,
    entries: { id: number; name: string }[]
  ): string => {
    const trimmedValue = value.trim();

    // Check if the value matches any entry (by name)
    const matchingEntry = entries.find(
      (entry) =>
        entry.name && entry.name.toLowerCase() === trimmedValue.toLowerCase()
    );

    if (matchingEntry) {
      return matchingEntry.name;
    } else {
      console.warn(
        `Value "${value}" not found in select options, clearing field`
      );
      return "";
    }
  };

  const formatMultiSelectValue = (
    value: string,
    entries: { id: number; name: string }[]
  ): string => {
    const trimmedValue = value.trim();

    // Split the value by common separators and validate each part
    const valueParts = trimmedValue
      .split(/[,;|\n]/)
      .map((part) => part.trim())
      .filter((part) => part.length > 0);
    const validValues: string[] = [];

    for (const part of valueParts) {
      const matchingEntry = entries.find(
        (entry) => entry.name && entry.name.toLowerCase() === part.toLowerCase()
      );
      if (matchingEntry) {
        validValues.push(matchingEntry.name);
      }
    }

    if (validValues.length > 0) {
      return validValues.join(", ");
    } else {
      console.warn(
        `No valid options found in "${value}" for multi-select field, clearing field`
      );
      return "";
    }
  };

  const formatNumberValue = (value: string): string => {
    const numericValue = value.replace(/[^0-9.-]/g, "");
    if (numericValue && !isNaN(Number(numericValue))) {
      return numericValue;
    } else {
      console.warn(`Could not extract number from: ${value}`);
      return value.trim();
    }
  };

  // Main value formatting function
  const formatValueByType = (
    value: string,
    dataType: string | null | undefined,
    entries: { id: number; name: string }[] = []
  ): string => {
    if (!value || !dataType) return value;

    try {
      switch (dataType) {
        case FORM_FIELD_TYPE.DATETIME:
          return formatDateValue(value);

        case FORM_FIELD_TYPE.SELECT:
        case FORM_FIELD_TYPE.RADIO:
          if (typeof value === "string") {
            return formatSelectValue(value, entries);
          } else {
            return value;
          }

        case FORM_FIELD_TYPE.MULTI_SELECT:
        case FORM_FIELD_TYPE.CHECKBOX:
          if (typeof value === "string") {
            return formatMultiSelectValue(value, entries);
          } else {
            return value;
          }

        case FORM_FIELD_TYPE.NUMBER:
          return formatNumberValue(value);

        case FORM_FIELD_TYPE.TEXT:
        case FORM_FIELD_TYPE.LONG_TEXT:
        default:
          return value.trim();
      }
    } catch (error) {
      console.warn(`Error formatting value for type ${dataType}:`, error);
      return value;
    }
  };

  const handleExtractOcrData = async () => {
    setOcrLoading(true);
    try {
      if (!file || !file.id) return;
      extractOcrData && (await extractOcrData(file.id));
      // Switch to OCR data tab after successful extraction
      setActiveTab("ocr-data");
    } catch (error) {
      console.log("Unexpected Error");
      showError("Lỗi", "Không thể lấy dữ liệu OCR!");
    } finally {
      setOcrLoading(false);
    }
  };

  /**
   * End format ocr values
   */

  const fetchFormData = async () => {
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
      if (response.data.length === 0) {
        return;
      } else {
        setFormFileData(response.data[0]);
        // const formConfigureDatasRes = get(
        //   response.data[0],
        //   'formConfigureDatas',
        //   []
        // )
        // const formConfigureDatas = formConfigureDatasRes.map((item) => ({
        //   id: item.id,
        //   configure: item.configure.id,
        //   value: item.value
        // }))
        // setCreateFormConfigureData(formConfigureDatas)
      }
    } catch (error) {
      console.error(error);
      showError("Lỗi", "Không thể tải files");
    } finally {
      setLoading(false);
    }
  };

  const renderFormData = (
    config: Partial<FormConfigureData>,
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

    // Ensure defaultValue is always a string to prevent controlled/uncontrolled input warning
    const defaultValue =
      get(config, "value") ?? get(config, "configure.defaultValue") ?? "";

    return (
      <InputForm
        configId={get(config, "configure.id", 0)}
        onChange={(configId, newValue) =>
          handleChangeConfigureData(get(config, "configure.id", 0), newValue)
        }
        defaultValue={defaultValue}
        formId={formFileId}
        fileId={file?.id ?? 0}
        dataType={dataType}
        entries={entries}
      />
    );
  };

  const renderFormConfigure = (
    config: Partial<FormFileConfigure>,
    formFileId: number,
    file?: StoreUnit
  ) => {
    const dataType = get(config, "field.dataType");
    const configTitle = get(config, "title", "");
    const convertedTitle = convertStringToOcrKey(configTitle);
    let ocrValue = "";
    if (ocrValues) {
      for (const [key, value] of Object.entries(ocrValues)) {
        if (
          convertStringToOcrKey(key) === `${convertedTitle}_vanban` ||
          convertStringToOcrKey(key) === convertedTitle
        ) {
          ocrValue = value || "";
          break;
        }
      }
    }
    let entries;
    if (
      dataType === FORM_FIELD_TYPE.SELECT ||
      dataType === FORM_FIELD_TYPE.MULTI_SELECT ||
      dataType === FORM_FIELD_TYPE.CHECKBOX ||
      dataType === FORM_FIELD_TYPE.RADIO
    ) {
      entries = get(config, "dataSource.entries", []);
    }

    // Ensure defaultValue is always a string to prevent controlled/uncontrolled input warning
    const defaultValue =
      get(config, "value") ?? get(config, "defaultValue") ?? ocrValue ?? "";

    return (
      <InputForm
        configId={get(config, "id", 0)}
        onChange={(configId, newValue) =>
          handleChangeConfigureData(get(config, "id", 0), newValue)
        }
        defaultValue={defaultValue}
        formId={formFileId}
        fileId={file?.id ?? 0}
        dataType={dataType}
        entries={entries}
      />
    );
  };

  const handleAssignFormFileByParentFolder = async () => {
    try {
      if (!formFiles || formFiles.length === 0) return;
      const fileType = get(file, "isCover", false)
        ? FORM_FILE_TYPE.COVER
        : get(file, "isIndex", false)
        ? FORM_FILE_TYPE.INDEX
        : FORM_FILE_TYPE.DEFAULT;

      switch (fileType) {
        case FORM_FILE_TYPE.COVER: {
          const coverFormFiles = formFiles.filter(
            (formFile) => formFile.isCover
          );
          if (coverFormFiles.length > 0 && coverFormFiles.length === 1) {
            setCurrentFormFile(coverFormFiles[0]);
          } else {
            setCurrentFormFile(formFile);
          }
          break;
        }
        case FORM_FILE_TYPE.INDEX: {
          const indexFormFiles = formFiles.filter(
            (formFile) => formFile.isIndex
          );
          if (indexFormFiles.length > 0 && indexFormFiles.length === 1) {
            setCurrentFormFile(indexFormFiles[0]);
          } else {
            setCurrentFormFile(formFile);
          }
          break;
        }
        case FORM_FILE_TYPE.DEFAULT: {
          const normalFormFiles = get(
            file,
            "parent.assignFormFiles",
            []
          ).filter((item) => !item.isCover && !item.isIndex);
          if (normalFormFiles.length === 1 && !get(file, "formFile")) {
            const assignFormFile = first(
              get(file, "parent.assignFormFiles", [])
            );
            setCurrentFormFile((prev) => assignFormFile);
          } else {
            if (get(file, "formFile")) {
              setCurrentFormFile(get(file, "formFile"));
            } else {
              setCurrentFormFile(formFile);
            }
          }
        }
      }
    } catch (error) {
      showError("Lỗi", "Không thể tải files");
    } finally {
    }
  };

  useEffect(() => {
    if (file && file.id !== prevFileId.current) {
      // Reset state for new file
      setFileUrl("");
      setFormFileData(undefined);
      setCurrentFormFile(undefined);
      setCreateFormConfigureData([]);
      setIsShowError(false);
      setErrorDescription("");

      // Load new file data
      handleLoadFile();
      fetchFormData();
      handleAssignFormFileByParentFolder();
      prevFileId.current = file.id;
    }
    if (formFile) {
      setCurrentFormFile(formFile);
    }
  }, [file?.id, formFile]);

  useEffect(() => {
    if (currentFormFile && !formFileData) {
      const data: Partial<{ id: number; configure: number; value: string }>[] =
        [];
      currentFormFile.configures?.forEach((configure) => {
        const configTitle = get(configure, "title", "");
        const convertedTitle = convertStringToOcrKey(configTitle);
        let ocrValue = "";
        if (ocrValues) {
          for (const [key, value] of Object.entries(ocrValues)) {
            if (
              convertStringToOcrKey(key) === `${convertedTitle}_vanban` ||
              convertStringToOcrKey(key) === convertedTitle
            ) {
              ocrValue = value || "";
              break;
            }
          }
        }
        const defaultConfigureData = {
          configure: configure.id,
          value:
            get(configure, "value") ??
            get(configure, "defaultValue") ??
            ocrValue ??
            "",
        };
        data.push(defaultConfigureData);
      });
      setCreateFormConfigureData(data);
    } else {
      const data: Partial<{ id: number; configure: number; value: string }>[] =
        [];
      formFileData?.formConfigureDatas?.forEach((configureData) => {
        const defaultConfigureData = {
          id: configureData.id,
          configure: configureData.configure.id,
          value:
            get(configureData, "value", "") ??
            get(configureData, "configure.defaultValue", ""),
        };
        data.push(defaultConfigureData);
      });
      setCreateFormConfigureData(data);
    }
  }, [currentFormFile, formFileData]);

  // set ocr values from file
  useEffect(() => {
    if (file?.ocrData) {
      const formattedOcrData = formatOcrData(get(file, "ocrData.info"));
      setOcrValues(formattedOcrData);
    } else {
      setOcrValues({});
    }
  }, [file]);

  const buildContent = (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center border-gray-20 border-b p-4">
        <div className="text-xl text-gray-100">{get(file, "path", "")}</div>
        <div
          onClick={!loading ? handleClose : undefined}
          className="cursor-pointer"
        >
          <X size={20} color="#969699" />
        </div>
      </div>
      <div className="grid grid-cols-8 divide-x !h-[calc(100%-63px)]">
        <div className="overflow-y-auto col-span-5 !h-[calc(100%-33px)]">
          {fileUrl && <PdfViewer fileUrl={fileUrl} />}
        </div>
        <div className="col-span-3 p-4 !h-[calc(100%-33px)] overflow-y-hidden">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="h-full"
          >
            <TabsList>
              <TabsTrigger value="form">Mẫu nhập</TabsTrigger>
              <TabsTrigger value="file-info">Thông tin file</TabsTrigger>
              <TabsTrigger value="error-info">Chi tiết lỗi</TabsTrigger>
              <TabsTrigger value="ocr-data">Dữ liệu từ OCR</TabsTrigger>
            </TabsList>
            <TabsContent value="form" className="!h-[calc(100%-40px)]">
              <Card className="h-full flex flex-col overflow-y-auto">
                {currentFormFile || get(file, "formFile") ? (
                  <CardContent className="p-4 mb-4 h-[calc(100%-64px)]">
                    <div className="text-md text-gray-100 mb-8">
                      {`Mẫu nhập tài liệu : ${
                        currentFormFile?.name || get(file, "formFile.name")
                      }`}
                    </div>
                    <div className="overflow-y-auto max-h-full flex flex-col gap-4 h-[calc(100%-34px)]">
                      {formFileData &&
                        formFileData.formConfigureDatas
                          .filter((configure) => {
                            if (
                              !configure ||
                              !configure.configure ||
                              !configure.configure.field
                            )
                              return false;
                            else if (
                              configure.configure.field.dataType ===
                              FORM_FIELD_TYPE.HIDDEN
                            )
                              return false;

                            return true;
                          })
                          .map((configure) => (
                            <div key={configure.id} className="mb-4">
                              <div className="flex gap-1 items-center">
                                <span className="text-gray-80 mb-1">
                                  {get(configure, "configure.title", "")}
                                </span>
                                {get(
                                  configure,
                                  "configure.isRequire",
                                  false
                                ) && <span className="text-red-500">*</span>}
                                {Array.isArray(
                                  get(file, "inputDataError.selectedItems")
                                ) &&
                                  get(
                                    file,
                                    "inputDataError.selectedItems",
                                    [] as string[]
                                  ).includes(configure.id.toString()) && (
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
                              {renderFormData(
                                configure,
                                get(formFileData, "form.id", 0),
                                file
                              )}
                            </div>
                          ))}
                      {currentFormFile &&
                        !formFileData &&
                        get(currentFormFile, "configures", [])
                          .filter((configure) => {
                            if (!configure || !configure.field) return false;
                            else if (
                              configure.field.dataType ===
                              FORM_FIELD_TYPE.HIDDEN
                            )
                              return false;

                            return true;
                          })
                          .map((configure) => (
                            <div key={configure.id} className="mb-4">
                              <div className="flex justify-between">
                                <div className="flex gap-x-1.5 items-center">
                                  <span className="text-gray-80 mb-1">
                                    {get(configure, "title", "")}
                                  </span>
                                  {get(configure, "isRequire", false) && (
                                    <span className="text-red-500">*</span>
                                  )}
                                </div>
                                {(Object.keys(ocrValues).includes(
                                  convertStringToOcrKey(
                                    get(configure, "title", "")
                                  )
                                ) ||
                                  Object.keys(ocrValues).includes(
                                    `${convertStringToOcrKey(
                                      get(configure, "title", "")
                                    )}_vanban`
                                  )) && (
                                  <OcrSelect
                                    ocrValues={ocrValues}
                                    fieldTitle={get(configure, "title", "")}
                                    onSelect={(value) =>
                                      handleChangeConfigureData(
                                        get(configure, "id", 0),
                                        value
                                      )
                                    }
                                  />
                                )}
                              </div>
                              {currentFormFile &&
                                renderFormConfigure(
                                  configure,
                                  get(currentFormFile, "id", 0),
                                  file
                                )}
                            </div>
                          ))}
                    </div>
                  </CardContent>
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="mb-6">
                      <NoData />
                      <div className="flex justify-center mt-6">
                        <Button
                          className="border border-blue-50"
                          backgroundColor="white"
                          textColor="#5A69CC"
                          onClick={onSelectFormFile}
                        >
                          <Plus size={16} strokeWidth={3} className="mr-2" />
                          Chọn mẫu nhập
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {isShowError && (
                  <div className="min-h-[280px]">
                    <div>
                      Yêu cầu scan lại tài liệu{" "}
                      <span className="text-red-500">*</span>
                    </div>
                    <Divider className="my-4" />
                    <div className="h-full">
                      <div className="text-sm">Nội dung yêu cầu</div>
                      <div className="px-4 py-3 h-full">
                        <RichTextEditor
                          customClassNames="h-32"
                          initValue={errorDescription}
                          onChange={(value: string) => {
                            setErrorDescription(value);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}
                <CardFooter className="mt-6">
                  {currentFormFile || get(file, "formFile") ? (
                    <div className="flex justify-between w-full">
                      {!isShowError && !get(file, "formFile") && (
                        <Button onClick={handleBack}>
                          <ArrowLeft
                            size={16}
                            strokeWidth={3}
                            className="mr-2"
                          />
                          Quay lại
                        </Button>
                      )}
                      <Button
                        className="border border-blue-50"
                        backgroundColor="white"
                        textColor="#5A69CC"
                        onClick={() => setIsShowError((prev) => !prev)}
                      >
                        {isShowError ? "Huỷ" : "Báo lỗi"}
                      </Button>
                      {!isShowError && (
                        <div className="flex gap-2">
                          <Button
                            className="bg-blue-50 text-white"
                            onClick={handleVerification}
                          >
                            Chuyển duyệt
                          </Button>
                        </div>
                      )}
                      {isShowError && (
                        <div className="flex gap-2">
                          <Button
                            className="bg-blue-50 text-white"
                            onClick={handleErrorReport}
                          >
                            Báo lỗi
                          </Button>
                        </div>
                      )}
                    </div>
                  ) : null}
                </CardFooter>
              </Card>
            </TabsContent>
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
            <TabsContent value="ocr-data" className="!h-[calc(100%-40px)]">
              <Card className="h-full flex flex-col">
                <CardContent className="text-left text-sm p-4 flex-1 overflow-hidden">
                  <div className="font-semibold mb-2">Dữ liệu ocr:</div>
                  {ocrValues && Object.keys(ocrValues).length > 0 ? (
                    <div className="h-[calc(100%-30px)] overflow-auto">
                      <CommonTable
                        data={Object.entries(ocrValues).map(([key, value]) => ({
                          field: key,
                          value:
                            typeof value === "object" && value !== null
                              ? JSON.stringify(value, null, 2)
                              : String(value || "--"),
                        }))}
                        columns={columns}
                        disableFooter={true}
                        disableRowHover={true}
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8">
                      {ocrLoading ? (
                        <LottieAnim height={240} width={240} />
                      ) : (
                        <NoDataDialog title="Không có dữ liệu OCR" />
                      )}
                      <div className="mt-4">
                        <Button
                          className="bg-blue-50 text-white"
                          onClick={handleExtractOcrData}
                          loading={ocrLoading}
                        >
                          {ocrLoading
                            ? "Đang lấy dữ liệu..."
                            : "Lấy dữ liệu OCR"}
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="bg-white absolute w-[98%] h-[95%] text-center top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 !z-40">
          {loading ? <LottieAnim /> : buildContent}
        </div>
      </div>
    )
  );
};
