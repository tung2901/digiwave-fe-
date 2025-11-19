import { DEFAULT_DOCS_PER_PAGE } from "@/const/default";
import { useSnackBarStore } from "@/store/snackBarStore";
import { FileReceived } from "@/types/file-received";
import { ColumnDef } from "@tanstack/react-table";
import { useCallback, useEffect, useMemo, useState } from "react";
import moment from "moment";
import { get } from "lodash";
import { SquarePen } from "lucide-react";
import { formatFileSize } from "@/util/file";
import {
  ChangeVerificationInputDataFileBody,
  FileStatus,
  ReceiveInputDataFileBody,
  ReceiveVerificationFileBody,
  VerificationInputDataFileBody,
} from "@/types/file";
import listTypeFormData from "@/app/data/mock/form-config/ListTypeFormData.json";
import {
  changeVerificationInputData,
  getFiles,
  receiveInputDataFile,
  verificationInputDataFile,
} from "@/request/file";
import qs from "qs";
import { useUserStore } from "@/store/user/userStore";
import Image from "next/image";
import { useDebouncedCallback } from "use-debounce";
import { receiveVerificationFile } from "@/request/verification-scan/verification";
import { localStorageHelper } from "@/util/local-storage";
import { StatusChip } from "@/components/common/StatusChip";
import { StoreUnit } from "@/types/storeUnit";

export const useVerificationInputData = () => {
  const [loading, setLoading] = useState(false);
  const [searchKey, setSearchKey] = useState("");
  const [inputDataFiles, setInputDataFiles] = useState<StoreUnit[]>([]);
  const [currentInputDataFile, setCurrentInputDataFile] = useState<StoreUnit>();

  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE);
  const [showReceivedFileModal, setShowReceivedFileModal] = useState(false);
  const [showSelectFormModal, setShowSelectFormModal] = useState(false);
  const [showReviewListFormModal, setShowReviewListFormModal] = useState(false);
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);

  const [formReceivedData, setFormReceivedData] = useState<FileReceived>({
    numberOfCoverFiles: 0,
    numberOfFiles: 0,
  });

  const listForm = listTypeFormData.data;

  const [user] = useUserStore((state) => [state.user]);

  const fetchInputDataFiles = useCallback(async () => {
    try {
      setLoading(true);
      const filters = [];
      filters.push({
        userVerification: {
          id: {
            $eq: user?.id,
          },
        },
      });
      filters.push({ status: FileStatus.VERIFICATION_INPUT_DATA });
      filters.push({
        project: {
          id: {
            $eq: localStorageHelper.getItem<number>("projectId"),
          },
        },
      });
      const query = qs.stringify({
        populate: ["userVerification", "formFileData", "uploader", "userInput"],
        filters: {
          $and: filters,
        },
        pagination: {
          page: page,
          pageSize: docsPerPage,
        },
      });
      const response = await getFiles(query);
      setInputDataFiles(response.data);
      setTotalDocs(response.meta.pagination.total);
      setTotalPage(response.meta.pagination.pageCount);
    } catch (error) {
      showError("Lỗi", "Không thể tải files");
    } finally {
      setLoading(false);
    }
  }, [docsPerPage, page, showError, user?.id]);

  const searchInputFiles = useDebouncedCallback(async () => {
    setLoading(true);
    try {
      const filters = [];
      filters.push({
        userVerification: {
          id: {
            $eq: user?.id,
          },
        },
      });
      filters.push({ status: FileStatus.VERIFICATION_INPUT_DATA });
      filters.push({
        project: {
          id: {
            $eq: localStorageHelper.getItem<number>("projectId"),
          },
        },
      });
      if (searchKey) {
        filters.push({
          name: { $contains: searchKey },
        });
      }

      const query = qs.stringify({
        populate: ["userVerification", "formFileData", "uploader", "userInput"],
        filters: {
          $and: filters,
        },
        pagination: {
          page: page,
          pageSize: docsPerPage,
        },
      });
      const response = await getFiles(query);
      if (response) {
        setInputDataFiles(response.data);
        setTotalDocs(response.meta.pagination.total);
        setTotalPage(response.meta.pagination.pageCount);
      }
    } catch (error) {
      console.error(error);
      showError("Lỗi", "Lỗi khi lấy danh sách file nhập liệu");
    } finally {
      setLoading(false);
    }
  }, 500);

  const handleReceiveFile = async () => {
    try {
      setLoading(true);
      const body: ReceiveVerificationFileBody = {
        projectId: localStorageHelper.getItem<number>("projectId") || 0,
        type: FileStatus.INPUT_DATA,
        numberFiles: formReceivedData.numberOfFiles,
        numberCoverFiles: formReceivedData.numberOfCoverFiles,
      };
      await receiveVerificationFile(body);
      fetchInputDataFiles();
      showSuccess("Thành công", "Nhận tài liệu thành công");
    } catch (error) {
      showError("Lỗi", "Nhận tài liệu thất bại");
    } finally {
      setLoading(false);
      setShowReceivedFileModal(false);
      setFormReceivedData({
        numberOfCoverFiles: 0,
        numberOfFiles: 0,
      });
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

  const handleToggleReceivedFileModal = () => {
    setShowReceivedFileModal((prev) => !prev);
  };

  const handleToggleReviewListFormModal = useCallback(
    (fileId?: number) => {
      if (fileId) {
        const file = inputDataFiles.find((file) => file.id === fileId);
        if (file) {
          setCurrentInputDataFile(file);
          setShowReviewListFormModal(true);
        }
      } else {
        setCurrentInputDataFile(undefined);
        setShowReviewListFormModal(false);
      }
    },
    [inputDataFiles]
  );

  const handleCloseReviewListFormModal = useCallback(() => {
    setCurrentInputDataFile(undefined);
    setShowReviewListFormModal(false);
  }, []);

  const handleToggleSelectFormModal = () => {
    setShowSelectFormModal((prev) => !prev);
  };

  const handleVerify = async (body: VerificationInputDataFileBody) => {
    try {
      setLoading(true);
      await verificationInputDataFile(body);
      fetchInputDataFiles();
      showSuccess("Thành công", "Kiểm duyệt thành công");
    } catch (error) {
      showError("Lỗi", "Có lỗi xảy ra khi kiểm duyệt");
    } finally {
      setLoading(false);
      handleCloseReviewListFormModal();
    }
  };

  useEffect(() => {
    if (user?.id) searchInputFiles();
  }, [
    searchKey,
    page,
    docsPerPage,
    searchInputFiles,
    fetchInputDataFiles,
    user,
  ]);

  const columns: ColumnDef<StoreUnit>[] = useMemo(
    () => [
      {
        header: "STT",
        cell: ({ row }) => <span>{row.index + 1}</span>,
      },
      {
        accessorKey: "name",
        header: "Tên",
      },
      {
        accessorKey: "size",
        header: "Kích thước",
        cell: ({ row }) => {
          const size = get(row, "original.size", 0);
          return size > 0 ? formatFileSize(size) : "--";
        },
      },
      {
        accessorKey: "isCover",
        header: "Bìa",
        cell: ({ row }) => {
          const isCover = get(row, "original.isCover", false);
          return isCover ? (
            <Image
              src="/images/check.svg"
              alt="isCover"
              width={16}
              height={16}
            />
          ) : (
            "--"
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        cell: (info: any) => (
          <span>{moment(info.getValue()).format("DD/MM/yyyy hh:mm:ss")}</span>
        ),
      },
      {
        accessorKey: "downloader",
        header: "Người tải tài liệu",
      },
      {
        accessorKey: "action",
        header: "",
        cell: ({ row }) => (
          <div className="flex justify-center">
            <SquarePen
              size={16}
              onClick={() => handleToggleReviewListFormModal(row.original.id)}
            />
          </div>
        ),
      },
    ],
    [handleToggleReviewListFormModal]
  );

  return {
    listForm,
    loading,
    columns,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    inputDataFiles,
    currentInputDataFile,
    setPage,
    setDocsPerPage,
    searchKey,
    setSearchKey,
    showReceivedFileModal,
    showSelectFormModal,
    showReviewListFormModal,
    handleToggleReceivedFileModal,
    formReceivedData,
    handleOnChange,
    handleReceiveFile,
    handleCloseReviewListFormModal,
    handleToggleSelectFormModal,
    handleVerify,
    fetchInputDataFiles,
    handleToggleReviewListFormModal,
  };
};
