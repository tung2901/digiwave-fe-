import { DEFAULT_DOCS_PER_PAGE } from "@/const/default";
import { useSnackBarStore } from "@/store/snackBarStore";
import { FileReceived } from "@/types/file-received";
import { ColumnDef } from "@tanstack/react-table";
import { useCallback, useEffect, useMemo, useState } from "react";
import moment from "moment";
import { assign, filter, first, get, isArray, set } from "lodash";
import { SquarePen } from "lucide-react";
import { formatFileSize } from "@/util/file";
import { FileStatus } from "@/types/file";
import {
  errorReportInputDataFile,
  getFiles,
  getFile,
  changeVerificationInputData,
} from "@/request/file";
import qs from "qs";
import { useUserStore } from "@/store/user/userStore";
import { receiveInputFile } from "@/request/data-input-management/input";
import Image from "next/image";
import { getFormFiles } from "@/request/project/form-config/form";
import { FormFile } from "@/types/form";
import { localStorageHelper } from "@/util/local-storage";
import { StoreUnit } from "@/types/storeUnit";
import { FORM_FILE_TYPE } from "@/const/form-file";
import { extractOcrData } from "@/request/storeUnit";

export const useInputFile = () => {
  const [loading, setLoading] = useState(false);
  const [searchKey, setSearchKey] = useState("");

  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE);
  const [ocrValues, setOcrValues] = useState<{ [key: string]: any }>({});

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);

  const [modalState, setModalState] = useState({
    receiveFile: false,
    reviewFile: false,
    selectFormFile: false,
  });

  const [formReceivedData, setFormReceivedData] = useState<FileReceived>({
    numberOfCoverFiles: 0,
    numberOfFiles: 0,
  });
  const [currentFile, setCurrentFile] = useState<StoreUnit>();
  const [formFiles, setFormFiles] = useState<FormFile[]>([]);

  const [inputFiles, setInputFiles] = useState<StoreUnit[]>([]);
  const [selectedFormFile, setSelectedFormFile] = useState<FormFile>();

  const [user] = useUserStore((state) => [state.user]);

  const columns: ColumnDef<StoreUnit>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: "Tên",
      },
      {
        accessorKey: "isCover",
        header: "Bìa",
        cell: ({ row }) => {
          const isCover = get(row, "original.isCover", false);
          return (
            isCover && (
              <Image
                src="/icons/check-circle.svg"
                alt="warning"
                height={16}
                width={16}
              />
            )
          );
        },
      },
      {
        accessorKey: "size",
        header: "Kích thước",
        cell: (info: any) => formatFileSize(info.getValue()),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        cell: (info: any) => (
          <span>{moment(info.getValue()).format("DD/MM/yyyy hh:mm:ss")}</span>
        ),
      },
      {
        accessorKey: "userVerification",
        header: "Người tải tài liệu",
        cell: (info: any) => get(info.getValue(), "username", ""),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          return (
            <SquarePen
              color="#7D7D80"
              size={20}
              className="cursor-pointer"
              onClick={() => handleToggleReviewFileModal(row.original)}
            />
          );
        },
        size: 20,
      },
    ],
    [inputFiles]
  );

  const handleToggleReceiFileModal = () => {
    setModalState((prev) => ({ ...prev, receiveFile: !prev.receiveFile }));
  };

  const handleToggleReviewFileModal = async (file: StoreUnit) => {
    try {
      setLoading(true);
      await fetchFormFiles(file);
    } catch (error) {
      showError("Lỗi", "Lỗi khi lấy danh sách biểu mẫu");
    } finally {
      setLoading(false);
    }
    setCurrentFile((prev) => ({ ...prev, ...file }));
    setModalState((prev) => ({ ...prev, reviewFile: !prev.reviewFile }));
  };

  const handleCloseReviewFileModal = () => {
    setModalState((prev) => ({ ...prev, reviewFile: false }));
    setCurrentFile(undefined);
  };

  const handleToggleSeclectFormFile = () => {
    setModalState((prev) => ({
      ...prev,
      selectFormFile: !prev.selectFormFile,
    }));
  };

  const handleErrorReviewFileModal = async () => {
    setLoading(true);
    try {
      showSuccess("Thành công", "Báo lỗi file thành công");
    } catch (error) {
      console.log("Unexpected Error");
      showError("Lỗi", "Báo lỗi file thất bại");
    } finally {
      handleCloseReviewFileModal();
      setLoading(false);
    }
  };

  const handleErrorReport = async (errorDescription: string) => {
    setLoading(true);
    try {
      if (!currentFile || !currentFile?.id) return;
      const body = {
        fileId: currentFile.id,
        description: errorDescription,
        projectId: localStorageHelper.getItem<number>("projectId") || 0,
      };
      await errorReportInputDataFile(body);
      await fetchInputFiles();
      showSuccess("Thành công", "Báo lỗi file thành công");
    } catch (error) {
      console.log("Unexpected Error");
      showError("Lỗi", "Báo lỗi file thất bại");
    } finally {
      handleCloseReviewFileModal();
      setLoading(false);
    }
  };

  const handleSaveAddReviewFileModal = async () => {
    setLoading(true);
    try {
      showSuccess("Thành công", "Lưu file thành công");
    } catch (error) {
      console.log("Unexpected Error");
      showError("Lỗi", "Lưu file thất bại");
    } finally {
      handleCloseReviewFileModal();
      setLoading(false);
    }
  };

  const handleOnChange = (key: string, value: string) => {
    let newValue = parseInt(value);
    if (isNaN(parseInt(value)) || value === "") {
      newValue = 0;
    }
    setFormReceivedData((prevState) => ({
      ...prevState,
      [key]: newValue,
    }));
  };

  const handleReceiveFile = async () => {
    setLoading(true);
    try {
      const body = {
        numberFiles: formReceivedData.numberOfFiles,
        numberCoverFiles: formReceivedData.numberOfCoverFiles,
        projectId: localStorageHelper.getItem<number>("projectId") || 0,
      };
      const res = await receiveInputFile(body);
      await fetchInputFiles();
      setModalState((prev) => ({ ...prev, receiveFile: false }));
      setFormReceivedData({
        numberOfCoverFiles: 0,
        numberOfFiles: 0,
      });
      showSuccess("Thành công", "Nhận file thành công");
    } catch (error) {
      console.log("Unexpected Error");
      showError("Lỗi", "Nhận file thất bại");
    } finally {
      setLoading(false);
    }
  };

  const fetchInputFiles = async () => {
    try {
      const filters = [];
      filters.push({
        status: {
          $eq: FileStatus.INPUT_DATA,
        },
      });
      filters.push({
        project: {
          id: {
            $eq: localStorageHelper.getItem<number>("projectId"),
          },
        },
      });
      if (searchKey) filters.push({ name: { $contains: searchKey } });
      if (user?.id) {
        filters.push({
          userInput: {
            id: {
              $eq: user?.id,
            },
          },
        });
      }
      const query = qs.stringify({
        populate: [
          "userVerification",
          "parent",
          "parent.formFile",
          "parent.formFile.configures",
          "parent.formFile.configures.field",
          "parent.formFile.configures.dataSource",
          "parent.formFile.configures.dataSource.entries",
          "parent.assignFormFiles",
          "parent.assignFormFiles.configures",
          "parent.assignFormFiles.configures.field",
          "parent.assignFormFiles.configures.dataSource",
          "parent.assignFormFiles.configures.dataSource.entries",
          "formFile",
          "formFile.configures",
          "formFile.configures.field",
          "formFile.configures.dataSource",
          "formFile.configures.dataSource.entries",
          "formFileData",
        ],
        filters: {
          $and: filters,
        },
      });
      const response = await getFiles(query);
      setInputFiles(response.data);
    } catch (error) {
      console.log("Unexpected Error");
    }
  };

  const fetchInputFile = async (storeUnitId: number) => {
    try {
      const filters = [];
      filters.push({
        status: {
          $eq: FileStatus.INPUT_DATA,
        },
      });
      filters.push({
        project: {
          id: {
            $eq: localStorageHelper.getItem<number>("projectId"),
          },
        },
      });
      if (searchKey) filters.push({ name: { $contains: searchKey } });
      if (user?.id) {
        filters.push({
          userInput: {
            id: {
              $eq: user?.id,
            },
          },
        });
      }
      const query = qs.stringify({
        populate: [
          "userVerification",
          "parent",
          "parent.formFile",
          "parent.formFile.configures",
          "parent.formFile.configures.field",
          "parent.formFile.configures.dataSource",
          "parent.formFile.configures.dataSource.entries",
          "parent.assignFormFiles",
          "parent.assignFormFiles.configures",
          "parent.assignFormFiles.configures.field",
          "parent.assignFormFiles.configures.dataSource",
          "parent.assignFormFiles.configures.dataSource.entries",
          "formFile",
          "formFile.configures",
          "formFile.configures.field",
          "formFile.configures.dataSource",
          "formFile.configures.dataSource.entries",
          "formFileData",
        ],
        filters: {
          $and: filters,
        },
      });
      const response = await getFile(storeUnitId, query);
      return response.data;
    } catch (error) {
      console.log("Unexpected Error");
    }
  };

  const fetchFormFiles = async (file?: StoreUnit) => {
    const reviewFile = file ? file : currentFile;
    if (!reviewFile) return;
    setLoading(true);
    const filters = {
      projects: {
        id: {
          $eq: localStorageHelper.getItem<number>("projectId"),
        },
      },
    };

    const fileType = get(reviewFile, "isCover", false)
      ? FORM_FILE_TYPE.COVER
      : get(reviewFile, "isIndex", false)
      ? FORM_FILE_TYPE.INDEX
      : FORM_FILE_TYPE.DEFAULT;

    switch (fileType) {
      case FORM_FILE_TYPE.COVER:
        assign(filters, { isCover: { $eq: true } });
        break;
      case FORM_FILE_TYPE.INDEX:
        assign(filters, { isIndex: { $eq: true } });
        break;
      default:
        const assignFormFiles = get(reviewFile, "parent.assignFormFiles", []);
        const normalFormFiles = assignFormFiles.filter(
          (item) => item.isCover === false && item.isIndex === false
        );
        assign(filters, { isIndex: { $eq: false }, isCover: { $eq: false } });
        const assignFormFileIds = normalFormFiles.map((item: any) => item.id);
        if (assignFormFileIds.length > 0) {
          assign(filters, {
            id: {
              $in: assignFormFileIds,
            },
          });
        }
        break;
    }

    const query = qs.stringify({
      filters: filters,
      populate: [
        "formFileData",
        "configures",
        "configures.field",
        "configures.dataSource",
        "configures.dataSource.entries",
        "projects",
      ],
    });
    try {
      const res = await getFormFiles(query);
      setFormFiles(res.data);
      setTotalDocs(res.meta.pagination.total);
      if (currentFile) {
        const formFile = res.data.find(
          (item: any) => item.id === currentFile.id
        );
        setSelectedFormFile(formFile);
      }
    } catch (error) {
      console.log("Unexpected Error");
      showError("Lỗi", "Lỗi khi lấy danh sách form file");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSelectFormFile = async (selectedItem: number) => {
    const selected = formFiles.find((item) => item.id === selectedItem);
    if (selected && selected.configures && selected.configures.length > 0) {
      selected.configures.sort((a, b) => a.order - b.order);
    }
    setSelectedFormFile(selected);
  };

  const handleChangeVerificationInputDataFile = async () => {
    setLoading(true);
    try {
      if (!currentFile || !currentFile.id) return;
      const body = {
        fileId: currentFile.id,
      };
      await changeVerificationInputData(body);
      // handleCloseReviewFileModal();
      showSuccess("Thành công", "Xác thực file thành công");
    } catch (error) {
      showError("Lỗi", "Xác thực file thất bại");
    } finally {
      setLoading(false);
      await fetchInputFiles();
      await fetchFormFiles();
      // setModalState((prev) => ({ ...prev, reviewFile: false }));
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    try {
      await fetchInputFiles();
    } catch (error) {
      showError("Lỗi", "Lỗi khi tải lại dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const getNextFile = (currentFileId: number): StoreUnit | undefined => {
    if (!inputFiles || inputFiles.length === 0) return undefined;

    const currentIndex = inputFiles.findIndex(
      (file) => file.id === currentFileId
    );
    if (currentIndex === -1 || currentIndex === inputFiles.length - 1) {
      return undefined; // No next file
    }

    return inputFiles[currentIndex + 1];
  };

  const handleShowNextFile = (nextFile: StoreUnit) => {
    setCurrentFile(nextFile);
    // Modal will remain open and show the next file
  };

  /**
   * Ocr data
   */
  const formatOcrData = (ocrData: any) => {
    const notDataField = ["_id", "_box", "_confidence", "image"];
    const formattedOcrData = {};
    for (const key of Object.keys(ocrData)) {
      // Check if key ends with any of the not data field suffixes
      if (!notDataField.some((suffix) => key.endsWith(suffix))) {
        if (isArray(ocrData[key])) {
          if (!notDataField.some((suffix) => key.endsWith(suffix))) {
            const firstItem = first(ocrData[key]);
            if (firstItem && typeof firstItem === "object") {
              for (const subKey of Object.keys(firstItem)) {
                if (!notDataField.some((suffix) => subKey.endsWith(suffix))) {
                  set(formattedOcrData, key, get(firstItem, subKey));
                }
              }
            }
          }
        } else {
          set(formattedOcrData, key, ocrData[key]);
        }
      }
    }
    return formattedOcrData;
  };

  const handleExtractOcrData = async () => {
    setLoading(true);
    try {
      if (!currentFile || !currentFile.id) return;
      const ocrData = get(currentFile, "ocrData", {});
      if (ocrData) {
        setOcrValues(formatOcrData(ocrData));
      } else {
        const ocrData = await extractOcrData(currentFile.id);
        if (ocrData) {
          setOcrValues(formatOcrData(ocrData));
          // refetch file
          const inputFile = await fetchInputFile(currentFile.id);
          if (inputFile) {
            setCurrentFile(inputFile);
            // set new inputFile to replace inputFiles in list
            const updatedInputFiles = inputFiles.map((file) =>
              file.id === inputFile.id ? inputFile : file
            );
            setInputFiles(updatedInputFiles);
          }
        } else {
          showError("Lỗi", "Không có dữ liệu OCR");
        }
      }
    } catch (error) {
      showError("Lỗi", "Lỗi khi lấy dữ liệu OCR");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchInputFiles();
    }
  }, [user, searchKey]);

  useEffect(() => {
    fetchFormFiles();
  }, [currentFile]);

  return {
    loading,
    columns,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setPage,
    setDocsPerPage,
    searchKey,
    modalState,
    setSearchKey,
    inputFiles,
    formFiles,
    currentFile,
    formReceivedData,
    selectedFormFile,
    ocrValues,
    setOcrValues,
    setSelectedFormFile,
    handleOnChange,
    handleReceiveFile,
    handleChangeVerificationInputDataFile,
    handleRefresh,
    handleToggleReceiFileModal,
    handleCloseReviewFileModal,
    handleToggleSeclectFormFile,
    handleConfirmSelectFormFile,
    handleErrorReviewFileModal,
    handleSaveAddReviewFileModal,
    handleErrorReport,
    handleToggleReviewFileModal,
    getNextFile,
    handleShowNextFile,
    formatOcrData,
    handleExtractOcrData,
  };
};
