import { DEFAULT_FILE_PER_PAGE } from '@/const/file'
import { DEFAULT_SYSTEM_ROLES, SYSTEM_MODULES } from '@/const/system'
import { getStoreUnit, getStoreUnits } from '@/request/storeUnit'
import { useLoadingStore } from '@/store/loadingStore'
import { useProjectStore } from '@/store/projectStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useUserStore } from '@/store/user/userStore'
import { StoreUnit } from '@/types/storeUnit'
import { User } from '@/types/user'
import {
  defaultFilePopulate,
  fileFiltersByModuleRole,
  folderFiltersByModuleRole,
  folderPopulateByModuleRole,
  isActionsAllowed,
  pathFiltersByModuleRole
} from '@/util/folder-tree'
import { getUniqueAvailablePaths, replaceFolderNodeById } from '@/util/path'
import { cloneDeep, get, set } from 'lodash'
import qs from 'qs'
import { useEffect, useMemo, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'

export const useFolderTree = (
  module: string,
  userRole?: string,
  forOtherUser?: User,
  disableAutoFetch = false,
  forceFilterPaths = false,
  disableAutoFetchFiles = false
) => {
  const [availablePaths, setAvailablePaths] = useState<string[]>([])
  const [strictPaths, setStrictPaths] = useState<string[]>([])

  const [tree, setTree] = useState<StoreUnit>()
  const [currentFolder, setCurrentFolder] = useState<StoreUnit>()
  const [files, setFiles] = useState<StoreUnit[]>([])
  const [filePage, setFilePage] = useState(1)
  const [filePerPage, setFilePerPage] = useState(DEFAULT_FILE_PER_PAGE)
  const [totalFilePage, setTotalFilePage] = useState(1)
  const [totalFiles, setTotalFiles] = useState(0)

  const [checkerNum, setCheckerNum] = useState(-1)

  const [loadingNodes, setLoadingNodes] = useState<{ [key: number]: boolean }>(
    {}
  )
  const [loadingFiles, setLoadingFiles] = useState(false)
  const [openNodes, setOpenNodes] = useState<{ [key: number]: boolean }>()

  const [showError] = useSnackBarStore((state) => [state.error])
  const [isProjectAdmin, isProjectGuest, isSuperAdmin] = useUserStore(
    (state) => [state.isProjectAdmin, state.isProjectGuest, state.isSuperAdmin]
  )
  const [currentUser] = useUserStore((state) => [state.user])
  const [currentProject] = useProjectStore((state) => [state.currentProject])
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])

  const user = useMemo(() => {
    if (forOtherUser) return forOtherUser
    return currentUser
  }, [forOtherUser, currentUser])

  const role = useMemo(() => {
    if (userRole) return userRole
    if (isProjectAdmin() || isSuperAdmin()) return DEFAULT_SYSTEM_ROLES.ADMIN
    if (isProjectGuest()) return DEFAULT_SYSTEM_ROLES.GUEST
    return module
  }, [isProjectAdmin, isProjectGuest, isSuperAdmin, module, userRole])

  const needFilterPaths = useMemo(() => {
    if (forceFilterPaths) return true
    if (isProjectAdmin() || isSuperAdmin() || isProjectGuest()) return false
    return true
  }, [forceFilterPaths, isProjectAdmin, isProjectGuest, isSuperAdmin])

  const fetchAvailablePaths = useDebouncedCallback(async () => {
    try {
      showLoading('Đang tải dữ liệu...')
      const filters = pathFiltersByModuleRole(module, user!.id)
      const res = await getStoreUnits(
        qs.stringify({
          filters,
          sort: ['name:asc'],
          pagination: {
            page: 1,
            pageSize: 1000
          }
        })
      )
      if (res) {
        const folders = res.data
        const paths = folders.map((folder: StoreUnit) => folder.path)
        setStrictPaths(paths)
        const availablePaths = getUniqueAvailablePaths(paths)
        setAvailablePaths(availablePaths)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', get(error, 'message', 'Lỗi không xác định'))
    } finally {
      hideLoading()
    }
  }, 100)

  const fetchNextLevelFolders = async (parentId: number) => {
    if (
      role !== DEFAULT_SYSTEM_ROLES.ADMIN &&
      (!parentId || !availablePaths || availablePaths.length === 0)
    )
      return

    try {
      setLoadingNode(parentId, true)
      const filters = folderFiltersByModuleRole(
        module,
        role,
        parentId,
        user!.id,
        availablePaths
      )
      const populate = folderPopulateByModuleRole(module, role)
      const query = qs.stringify({
        filters,
        populate,
        sort: ['name:asc'],
        pagination: {
          page: 1,
          pageSize: 1000
        }
      })
      const res = await getStoreUnits(query)
      if (res) {
        const units = res.data
        const mappedUnits = units.map((unit: StoreUnit) => ({
          ...unit,
          isActionsAllowed: isActionsAllowed(unit, module, role, strictPaths)
        }))
        const parentUpdateBody = {
          children: mappedUnits,
          isChildrenFetched: true
        }
        updateTreeBranch(parentId, parentUpdateBody)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', get(error, 'message', 'Lỗi không xác định'))
    } finally {
      setLoadingNode(parentId!, false)
    }
  }

  const fetchFolderFiles = async (parentId: number) => {
    if (!parentId) return
    try {
      setLoadingFiles(true)
      const filters = fileFiltersByModuleRole(
        module,
        role,
        parentId,
        user!.id,
        checkerNum
      )
      const populate = defaultFilePopulate
      const query = qs.stringify({
        filters,
        populate,
        pagination: {
          page: filePage,
          pageSize: filePerPage
        },
        sort: ['name:asc']
      })
      const res = await getStoreUnits(query)
      if (res) {
        const files = res.data
        setFiles(files)
        setTotalFiles(get(res, 'meta.pagination.total', 0))
        setTotalFilePage(get(res, 'meta.pagination.pageCount', 1))
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', get(error, 'message', 'Lỗi không xác định'))
    } finally {
      setLoadingFiles(false)
    }
  }

  const setLoadingNode = (id: number, loading: boolean) => {
    setLoadingNodes((prev) => ({
      ...prev,
      [id]: loading
    }))
  }

  const setOpenNode = (id: number, open: boolean) => {
    setOpenNodes((prev) => ({
      ...prev,
      [id]: open
    }))
  }

  const updateTreeBranch = (nodeId: number, body: any, setOpen = false) => {
    if (!tree) return
    setTree((prev) => {
      const tempTree = cloneDeep(prev)
      const updatedTree = replaceFolderNodeById(tempTree!, nodeId, body)
      if (updatedTree) return updatedTree
      return prev
    })
    if (setOpen) setOpenNode(nodeId, true)
  }

  const handleFetchPathChildren = async (
    folderId: number,
    needFetchFiles: boolean
  ) => {
    if (!folderId) return
    await fetchNextLevelFolders(folderId)
    if (needFetchFiles) {
      setFilePage(1)
      await fetchFolderFiles(folderId)
    }
  }

  const handleFetchPath = async (
    folderId: number,
    needFetchChildrenFolders = true,
    needFetchFiles = true
  ) => {
    try {
      setLoadingNode(folderId, true)
      const filters = folderFiltersByModuleRole(
        module,
        role,
        folderId,
        user!.id,
        availablePaths
      )
      const populate = folderPopulateByModuleRole(module, role)
      const query = qs.stringify({
        filters,
        populate
      })
      const res = await getStoreUnit(folderId, query)
      if (!res) return
      const fetchedUnit = res.data as StoreUnit
      // Check if user is a checker
      if (module === SYSTEM_MODULES.SCAN_CHECK && fetchedUnit.scanCheckerInfo) {
        const scanCheckerInfo = fetchedUnit.scanCheckerInfo as {
          [key: string]: number[]
        }
        Object.entries(scanCheckerInfo).forEach(([key, value]) => {
          if (value.includes(user!.id)) setCheckerNum(parseInt(key))
        })
      } else if (
        module === SYSTEM_MODULES.SPECIAL_INFORMATION_CHECK &&
        fetchedUnit.inputCheckerInfo
      ) {
        const specialInfoCheckerInfo = fetchedUnit.inputCheckerInfo as {
          [key: string]: number[]
        }
        Object.entries(specialInfoCheckerInfo).forEach(([key, value]) => {
          if (value.includes(user!.id)) setCheckerNum(parseInt(key))
        })
      } else {
        setCheckerNum(-1)
      }
      updateTreeBranch(folderId, res.data, true)
      if (needFetchChildrenFolders) {
        const fetchFiles =
          needFetchFiles ||
          !get(res, 'isChildrenFetched', false) ||
          get(currentFolder, 'id') === folderId

        await handleFetchPathChildren(folderId, fetchFiles)
      }
      return res.data
    } catch (error) {
      console.error(error)
      showError('Lỗi', get(error, 'message', 'Lỗi không xác định'))
    } finally {
      setLoadingNode(folderId, false)
    }
  }

  const handleFetchFile = async (fileId: number, parentId: number) => {
    try {
      setLoadingFiles(true)
      const res = await getStoreUnit(fileId)
      await handleFetchPath(parentId, true)
      return res.data
    } catch (error) {
      console.error(error)
    } finally {
      setLoadingFiles(false)
    }
  }

  const fetchAndSetupTree = async () => {
    setTree(undefined)
    const rootFolder = get(currentProject, 'rootFolder', {}) as StoreUnit
    set(rootFolder, 'isActionsAllowed', isProjectAdmin() || isSuperAdmin())
    set(rootFolder, 'isRoot', true)
    setTree(rootFolder)
    if (needFilterPaths) await fetchAvailablePaths()
    await fetchFolderFiles(rootFolder.id!)
  }

  useEffect(() => {
    if (currentProject && user && !disableAutoFetch) fetchAndSetupTree()
  }, [user, currentProject, needFilterPaths, disableAutoFetch])

  useEffect(() => {
    if (currentFolder && !disableAutoFetchFiles)
      fetchFolderFiles(currentFolder.id!)
  }, [currentFolder, filePage, filePerPage, disableAutoFetchFiles])

  return {
    //loading
    loadingNodes,
    loadingFiles,
    //states
    availablePaths,
    strictPaths,
    tree,
    currentFolder,
    files,
    filePage,
    filePerPage,
    totalFilePage,
    totalFiles,
    //methods
    setCurrentFolder,
    setTree,
    setFiles,
    setFilePage,
    setFilePerPage,
    setTotalFilePage,
    setTotalFiles,
    setLoadingNodes,
    setLoadingNode,
    fetchAndSetupTree,
    fetchFolderFiles,
    handleFetchFile,
    handleFetchPath,
    handleFetchPathChildren,
    openNodes,
    setOpenNode
  }
}
