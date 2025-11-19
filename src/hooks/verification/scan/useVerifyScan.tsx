import { APP_URL } from "@/const/appUrl";
import { PROJECT_ID_KEY } from "@/const/project";
import { DEFAULT_SYSTEM_ROLES, SYSTEM_MODULES } from "@/const/system";
import { useFolderTree } from "@/hooks/folder-tree/useFolderTree";
import { useProject } from "@/hooks/project/useProject";
import { verificationScanFile } from "@/request/file";
import { useProjectStore } from "@/store/projectStore";
import { useSnackBarStore } from "@/store/snackBarStore";
import { ScanError, VerificationStatus } from "@/types/file";
import { StoreUnit } from "@/types/storeUnit";
import { localStorageHelper } from "@/util/local-storage";
import { getAllObjectsInPath } from "@/util/path";
import { capitalizeFirstLetter } from "@/util/string";
import { get } from "lodash";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

export const useVerifyScan = () => {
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
  } = useFolderTree(SYSTEM_MODULES.SCAN_CHECK);

  const [currentProject] = useProjectStore((state) => [state.currentProject]);
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);
  const router = useRouter();

  const [isGrid, setIsGrid] = useState(true);
  const [loading, setLoading] = useState(false);
  const [currentFile, setCurrentFile] = useState<StoreUnit>();
  const [modalState, setModalState] = useState({
    receiveFile: false,
    reviewFile: false,
    requireRescan: false,
  });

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

  const handleDoubleClick = async (file: StoreUnit) => {
    if (file.isFolder) {
      await handleFolderClick(file);
    } else {
      handleToggleReviewFileModal(file);
    }
  };

  const handleToggleReviewFileModal = (file: StoreUnit) => {
    setCurrentFile(file);
    setModalState((prev) => ({ ...prev, reviewFile: !prev.reviewFile }));
  };

  const handleCloseReviewFileModal = () => {
    setCurrentFile(undefined);
    setModalState((prev) => ({ ...prev, reviewFile: false }));
  };

  const handleToggleRequireScanModal = () => {
    setModalState((prev) => ({ ...prev, requireRescan: !prev.requireRescan }));
  };

  const handleVerificationScanFile = async (
    status = VerificationStatus.VERIFICATIONED,
    description: ScanError = { reasons: [], description: "" }
  ) => {
    setLoading(true);
    try {
      const body = {
        fileId: get(currentFile, "id", 0),
        status: status,
        description,
        projectId: localStorageHelper.getItem<number>(PROJECT_ID_KEY) || 0,
      };
      await verificationScanFile(body);
      await handleFetchPath(currentFolder!.id!, true, true);
      handleCloseReviewFileModal();
      showSuccess("Thành công", "Yêu cầu thành công");
    } catch (error) {
      console.log("Unexpected Error");
      showError("Lỗi", "Yêu cầu thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleFolderClick = async (path: StoreUnit) => {
    if (currentFolder && currentFolder.id === path.id) return;
    await handleFetchPath(path.id!, true, true);
    setCurrentFolder(path);
  };

  useEffect(() => {
    if (!currentProject) return;
    if (!currentProject.rootFolder) {
      showError("Lỗi", "Dự án không có thư mục gốc!");
      router.push(APP_URL.PROJECT);
    }
    fetchAndSetupTree();
  }, [currentProject]);

  return {
    tree,
    currentFolder,
    availablePaths,
    files,
    filePage,
    filePerPage,
    totalFilePage,
    loadingNodes,
    loadingFiles,
    loadingProject,
    openNodes,
    setOpenNode,
    isAdmin,
    isGrid,
    setIsGrid,
    loading,
    currentPathBreadcrumbs,
    currentFile,
    modalState,
    setFilePage,
    handleDoubleClick,
    handleCloseReviewFileModal,
    handleToggleRequireScanModal,
    handleVerificationScanFile,
    handleFolderClick,
  };
};
