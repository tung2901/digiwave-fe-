import { APP_URL } from '@/const/appUrl'
import { DEFAULT_SYSTEM_ROLES, SYSTEM_MODULES } from '@/const/system'
import { useFolderTree } from '@/hooks/folder-tree/useFolderTree'
import { useProject } from '@/hooks/project/useProject'
import { verificationInputDataFile } from '@/request/file'
import { useLoadingStore } from '@/store/loadingStore'
import { useProjectStore } from '@/store/projectStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useUserStore } from '@/store/user/userStore'
import { VerificationInputDataFileBody } from '@/types/file'
import { StoreUnit } from '@/types/storeUnit'
import { getAllObjectsInPath } from '@/util/path'
import { capitalizeFirstLetter } from '@/util/string'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'

export const useSpecialVerifyInput = () => {
  const { loading: loadingProject, isAdmin } = useProject()
  const {
    tree,
    openNodes,
    setOpenNode,
    currentFolder,
    availablePaths,
    files,
    filePage,
    filePerPage,
    totalFilePage,
    setFilePage,
    loadingNodes,
    loadingFiles,
    setCurrentFolder,
    fetchAndSetupTree,
    handleFetchPath
  } = useFolderTree(SYSTEM_MODULES.SPECIAL_INFORMATION_CHECK)

  const [currentProject] = useProjectStore((state) => [state.currentProject])
  const [currentUser] = useUserStore((state) => [state.user])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])
  const router = useRouter()

  const [isGrid, setIsGrid] = useState(true)
  const [loading, setLoading] = useState(false)
  const [currentFile, setCurrentFile] = useState<StoreUnit>()
  const [reviewFileModal, setReviewFileModal] = useState(false)

  const handleBreadcrumbClick = useCallback(
    async (path: StoreUnit) => {
      if (!currentFolder || currentFolder?.id === path.id) return
      setCurrentFolder(path)
      await handleFetchPath(path.id!)
    },
    [currentFolder, setCurrentFolder]
  )

  const currentPathBreadcrumbs = useMemo(() => {
    if (!currentFolder || !tree) return []
    const paths = getAllObjectsInPath(tree, currentFolder.id!)
    if (!paths || paths.length === 0) return []
    return paths.map((path) => ({
      title: capitalizeFirstLetter(path.name),
      onClick: async () => await handleBreadcrumbClick(path)
    }))
  }, [currentFolder, handleBreadcrumbClick, tree])

  const handleDoubleClick = async (file: StoreUnit) => {
    setCurrentFile(file)
    setReviewFileModal(true)
  }

  const handleToggleReviewListFormModal = useCallback(
    (file: StoreUnit) => {
      setCurrentFile(file)
      setReviewFileModal(true)
    },
    [setCurrentFile, setReviewFileModal]
  )

  const handleCloseReviewListFormModal = () => {
    setCurrentFile(undefined)
    setReviewFileModal(false)
  }

  const handleVerify = async (body: VerificationInputDataFileBody) => {
    try {
      setLoading(true)
      await verificationInputDataFile(body)
      await handleFetchPath(currentFolder!.id!)
      showSuccess('Thành công', 'Kiểm duyệt thành công')
    } catch (error) {
      showError('Lỗi', 'Có lỗi xảy ra khi kiểm duyệt')
    } finally {
      setLoading(false)
      handleCloseReviewListFormModal()
    }
  }

  const handleFolderClick = async (path: StoreUnit) => {
    if (currentFolder && currentFolder.id === path.id) return
    await handleFetchPath(path.id!, true, true)
    setCurrentFolder(path)
  }

  const handleRefresh = async () => {
    if (!currentFolder) return
    try {
      showLoading()
      await handleFetchPath(currentFolder!.id!)
    } catch (error) {
      showError('Lỗi', 'Có lỗi xảy ra khi tải lại dữ liệu')
    } finally {
      hideLoading()
    }
  }

  useEffect(() => {
    if (!currentProject) return
    if (!currentProject.rootFolder) {
      showError('Lỗi', 'Dự án không có thư mục gốc!')
      router.push(APP_URL.PROJECT)
    }
    fetchAndSetupTree()
  }, [currentProject])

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
    loading,
    currentPathBreadcrumbs,
    currentFile,
    reviewFileModal,
    setFilePage,
    handleDoubleClick,
    handleFolderClick,
    handleVerify,
    handleToggleReviewListFormModal,
    handleCloseReviewListFormModal,
    handleRefresh
  }
}
