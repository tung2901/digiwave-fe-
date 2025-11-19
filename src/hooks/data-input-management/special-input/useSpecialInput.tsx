import { APP_URL } from "@/const/appUrl";
import { FORM_FILE_TYPE } from "@/const/form-file";
import { PROJECT_ID_KEY } from "@/const/project";
import { SYSTEM_MODULES } from "@/const/system";
import { useFolderTree } from "@/hooks/folder-tree/useFolderTree";
import { useProject } from "@/hooks/project/useProject";
import {
  changeVerificationInputData,
  errorReportInputDataFile,
} from "@/request/file";
import { getFormFiles } from "@/request/project/form-config/form";
import { useProjectStore } from "@/store/projectStore";
import { useSnackBarStore } from "@/store/snackBarStore";
import { useUserStore } from "@/store/user/userStore";
import { FormFile } from "@/types/form";
import { StoreUnit } from "@/types/storeUnit";
import { localStorageHelper } from "@/util/local-storage";
import { getAllObjectsInPath } from "@/util/path";
import { mapFolderChilren } from "@/util/store-unit";
import { capitalizeFirstLetter } from "@/util/string";
import { assign, get, set } from "lodash";
import { useRouter } from "next/navigation";
import qs from "qs";
import { useCallback, useEffect, useMemo, useState } from "react";

export const useSpecialInput = () => {
  const { loading: loadingProject, isAdmin } = useProject();

  const {
    //loading
    loadingNodes,
    loadingFiles,
    openNodes,
    setOpenNode,
    //states
    tree,
    currentFolder,
    availablePaths,
    files,
    filePage,
    filePerPage,
    totalFilePage,
    //methods
    setCurrentFolder,
    setTree,
    setFiles,
    setFilePage,
    setLoadingNode,
    fetchAndSetupTree,
    handleFetchPath,
    handleFetchPathChildren,
    handleFetchFile,
  } = useFolderTree(SYSTEM_MODULES.SPECIAL_INFORMATION);

  const [currentProject] = useProjectStore((state) => [state.currentProject]);
  const [currentUser] = useUserStore((state) => [state.user]);
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);
  const router = useRouter();

  const [isGrid, setIsGrid] = useState(true);
  const [loading, setLoading] = useState(false);
  const [modalState, setModalState] = useState({
    reviewFile: false,
    selectFormFile: false,
  });
  const [currentFile, setCurrentFile] = useState<StoreUnit>();
  const [formFiles, setFormFiles] = useState<FormFile[]>([]);
  const [selectedFormFile, setSelectedFormFile] = useState<FormFile>();

  const handleBreadcrumbClick = useCallback(
    async (path: StoreUnit) => {
      if (!currentFolder || currentFolder?.id === path.id) return;
      setCurrentFolder(path);
      await handleFetchPath(path.id!);
    },
    [currentFolder, setCurrentFolder]
  );

  const currentPathBreadcrumbs = useMemo(() => {
    if (!currentFolder || !tree) return [];
    const paths = getAllObjectsInPath(tree, currentFolder.id!);
    if (!paths || paths.length === 0) return [];
    return paths.map((path) => ({
      title: capitalizeFirstLetter(path.name),
      onClick: async () => await handleBreadcrumbClick(path),
    }));
  }, [currentFolder, handleBreadcrumbClick, tree]);

  const handleFolderClick = async (path: StoreUnit) => {
    if (currentFolder && currentFolder.id === path.id) return;
    await handleFetchPath(path.id!, true, true);
    setCurrentFolder(path);
  };

  const handleDoubleClick = async (file: StoreUnit) => {
    handleToggleReviewFileModal(file);
  };

  const fetchFormFiles = async (file?: StoreUnit) => {
    const reviewFile = file ? file : currentFile;
    if (!reviewFile) return;
    setLoading(true);
    const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY) || 1;
    const filters = {
      projects: {
        id: {
          $eq: projectId,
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
    } catch (error) {
      console.log('Unexpected Error')
      showError("Lỗi", "Lỗi khi lấy danh sách form file");
    } finally {
      setLoading(false);
    }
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
    setLoading(false);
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
      console.log('Unexpected Error')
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
      await handleFetchPath(currentFolder!.id!);
      showSuccess("Thành công", "Báo lỗi file thành công");
    } catch (error) {
      console.log('Unexpected Error')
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
      console.log('Unexpected Error')
      showError("Lỗi", "Lưu file thất bại");
    } finally {
      handleCloseReviewFileModal();
      setLoading(false);
    }
  };

  const handleChangeVerificationInputDataFile = async () => {
    setLoading(true);
    try {
      if (!currentFile) return;
      const body = {
        fileId: currentFile.id!,
      };
      await changeVerificationInputData(body);
      await handleFetchPath(currentFolder!.id!);
      handleCloseReviewFileModal();
      showSuccess("Thành công", "Xác thực file thành công");
    } catch (error) {
      showError("Lỗi", "Xác thực file thất bại");
    } finally {
      setLoading(false);
      setModalState((prev) => ({ ...prev, reviewFile: false }));
    }
  };

  const handleConfirmSelectFormFile = async (selectedItem: number) => {
    const selected = formFiles.find((item) => item.id === selectedItem);
    if (selected && selected.configures && selected.configures.length > 0) {
      selected.configures.sort((a, b) => a.order - b.order);
    }
    setSelectedFormFile(selected);
  };

  const handleRefresh = async () => {
    await fetchFormFiles();
  };

  useEffect(() => {
    if (!currentProject) return;
    if (!currentProject.rootFolder) {
      showError("Lỗi", "Dự án không có thư mục gốc!");
      router.push(APP_URL.PROJECT);
    }
    fetchAndSetupTree();
  }, [currentProject]);

  useEffect(() => {
    fetchFormFiles();
  }, [currentFile]);

  return {
    tree,
    openNodes,
    setOpenNode,
    currentFolder,
    availablePaths,
    files,
    filePage,
    filePerPage,
    totalFilePage,
    loadingNodes,
    loadingFiles,
    loadingProject,
    isAdmin,
    isGrid,
    setIsGrid,
    setFilePage,
    loading,
    currentPathBreadcrumbs,
    currentFile,
    modalState,
    setSelectedFormFile,
    handleChangeVerificationInputDataFile,
    handleRefresh,
    handleCloseReviewFileModal,
    handleToggleSeclectFormFile,
    handleConfirmSelectFormFile,
    handleErrorReviewFileModal,
    handleSaveAddReviewFileModal,
    handleErrorReport,
    handleFolderClick,
    handleDoubleClick,
    formFiles,
    selectedFormFile,
  };
};
