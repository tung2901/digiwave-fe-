import { PROJECT_ID_KEY } from '@/const/project'
import { DEFAULT_SYSTEM_ROLES, SYSTEM_MODULES } from '@/const/system'
import { useFolderTree } from '@/hooks/folder-tree/useFolderTree'
import { getUsers } from '@/request/user'
import { useProjectStore } from '@/store/projectStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { StoreUnit } from '@/types/storeUnit'
import { User } from '@/types/user'
import { defaultRoleToGroupCode } from '@/util/file'
import { localStorageHelper } from '@/util/local-storage'
import { getAllObjectsInPath, replaceFolderNodeById } from '@/util/path'
import { capitalizeFirstLetter } from '@/util/string'
import { set } from 'lodash'
import qs from 'qs'
import { useCallback, useEffect, useMemo, useState } from 'react'

export const useScanner = () => {
  const [currentScanner, setCurrentScanner] = useState<User>()
  const [scanners, setScanners] = useState<User[]>([])
  const [loading, setLoading] = useState(false)

  const [selectedScannerFiles, setSelectedScannerFiles] = useState<{
    [key: number]: boolean
  }>({})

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
    setFilePerPage,
    setLoadingNode,
    fetchAndSetupTree,
    handleFetchPath,
    handleFetchPathChildren,
    handleFetchFile
  } = useFolderTree(
    SYSTEM_MODULES.ADMIN_ADJUST,
    DEFAULT_SYSTEM_ROLES.SCAN,
    currentScanner,
    true,
    true
  )

  const [currentProject] = useProjectStore((state) => [state.currentProject])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const changeScanner = async (id: string) => {
    if (!scanners || scanners.length === 0) return
    const scanner = scanners.find((scanner) => scanner.id.toString() === id)
    if (scanner && scanner.id !== currentScanner?.id) {
      setCurrentScanner(scanner)
      setLoading(true)
    }
  }

  const fetchScannerTree = async () => {
    try {
      await fetchAndSetupTree()
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải dữ liệu người tải lên!')
    } finally {
      setLoading(false)
    }
  }

  const handleBreadcrumbClick = useCallback(
    async (path: StoreUnit) => {
      if (!currentFolder || currentFolder?.id === path.id) return
      setCurrentFolder(path)
      await handleFetchPath(path.id!)
    },
    [currentFolder, setCurrentFolder]
  )

  const scannerBreadcrumbs = useMemo(() => {
    if (!currentFolder || !tree) return []
    const paths = getAllObjectsInPath(tree, currentFolder.id!)
    if (!paths || paths.length === 0) return []
    return paths.map((path) => ({
      title: capitalizeFirstLetter(path.name),
      onClick: async () => await handleBreadcrumbClick(path)
    }))
  }, [currentFolder, handleBreadcrumbClick, tree])

  const fetchAndSetupData = async () => {
    setLoading(true)
    try {
      const scanners = await fetchProjectScanners()
      if (!scanners) return
      setScanners(scanners)
      if (!currentScanner && scanners.length > 0) {
        const defaultScanner = scanners[0]
        setCurrentScanner(defaultScanner)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải dữ liệu người tải lên!')
    } finally {
      setLoading(false)
    }
  }

  const handleScannerFolderClick = async (path: StoreUnit) => {
    await handleFetchPath(path.id!, true, true)
    setCurrentFolder(path)
    handleDeselectAllScannerFiles()
  }

  const handleSelectScannerFile = (id: number, isSelected: boolean) => {
    if (isSelected) {
      setSelectedScannerFiles((state) => ({ ...state, [id]: true }))
    } else {
      setSelectedScannerFiles((state) => {
        const newState = { ...state }
        delete newState[id]
        return newState
      })
    }
  }

  const handleSelectAllScannerFiles = () => {
    const newSelectedScannerFiles = {}
    files.forEach((file) => {
      if (file.id) set(newSelectedScannerFiles, `${file.id}`, true)
    })
    setSelectedScannerFiles(newSelectedScannerFiles)
  }

  const handleDeselectAllScannerFiles = () => {
    setSelectedScannerFiles({})
  }

  const fetchProjectScanners = async () => {
    const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY)
    setLoading(true)
    try {
      const filters = {
        blocked: {
          $eq: false
        },
        projects: {
          id: {
            $eq: projectId
          }
        },
        groups: {
          code: {
            // $endsWithi: defaultRoleToGroupCode(DEFAULT_SYSTEM_ROLES.SCAN),
            $containsi: [
              currentProject?.name.toUpperCase(),
              defaultRoleToGroupCode(DEFAULT_SYSTEM_ROLES.SCAN)
            ].join('_')
          },
          project: {
            id: {
              $eq: projectId
            }
          }
        }
      }
      const query = qs.stringify({
        filters,
        start: 0,
        limit: 1000,
        populate: [
          'department',
          'groups',
          'gender',
          'position',
          'avatar',
          'projects'
        ]
      })
      const res = await getUsers(query)
      if (res) return res
    } catch (error) {
      showError('Lỗi', 'Lỗi khi lấy danh sách user')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (currentProject) fetchAndSetupData()
  }, [currentProject, currentScanner])

  useEffect(() => {
    if (currentScanner) fetchScannerTree()
  }, [currentScanner])

  return {
    currentScanner,
    setCurrentScanner,
    currentScannerFolder: currentFolder,
    scannerTree: tree,
    scannerLoadingNodes: loadingNodes,
    scannerLoadingFiles: loadingFiles,
    scannerFilePage: filePage,
    scannerOpenNodes: openNodes,
    scannerSetOpenNode: setOpenNode,
    scannerSetFilePage: setFilePage,
    scannerSetFilePerPage: setFilePerPage,
    scannerTotalFilePage: totalFilePage,
    setCurrentScannerFolder: setCurrentFolder,
    setScannerTree: setTree,
    setScannerLoadingNodes: setLoading,
    setScannerFiles: setFiles,
    scannerFiles: files,
    scannerLoading: loading,
    setScannerLoading: setLoading,
    scanners,
    setScanners,
    changeScanner,
    setLoadingNode,
    scannerBreadcrumbs,
    scannerFolderPaths: availablePaths,
    selectedScannerFiles,
    handleScannerFolderClick,
    handleSelectScannerFile,
    handleSelectAllScannerFiles,
    handleDeselectAllScannerFiles,
    handleFetchScannerFolder: handleFetchPath
  }
}
