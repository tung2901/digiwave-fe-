import { DEFAULT_PROJECT_CONFIG, PROJECT_ID_KEY } from '@/const/project'
import { DEFAULT_SYSTEM_ROLES, SYSTEM_MODULES } from '@/const/system'
import { useFolderTree } from '@/hooks/folder-tree/useFolderTree'
import { useProject } from '@/hooks/project/useProject'
import {
  assignCheckerUsers,
  assignUsers,
  updateStoreUnit
} from '@/request/storeUnit'
import { getUsers } from '@/request/user'
import { useLoadingStore } from '@/store/loadingStore'
import { useProjectStore } from '@/store/projectStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useUserStore } from '@/store/user/userStore'
import { ProjectConfiguration } from '@/types/project'
import { AssignType, StoreUnit } from '@/types/storeUnit'
import { User } from '@/types/user'
import { defaultRoleToGroupCode } from '@/util/file'
import { localStorageHelper } from '@/util/local-storage'
import { getAllObjectsInPath } from '@/util/path'
import { chunkPromises } from '@/util/promise'
import { capitalizeFirstLetter } from '@/util/string'
import { cloneDeep, get, set } from 'lodash'
import { FileCheckIcon, FileEditIcon, ScanText } from 'lucide-react'
import qs from 'qs'
import { useCallback, useEffect, useMemo, useState } from 'react'

type Props = {
  onClose?: () => void
  onRefresh?: () => Promise<void>
}

export const useAssign = ({ onClose, onRefresh }: Props) => {
  const [loading, setLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [currentRole, setCurrentRole] = useState<string>(
    DEFAULT_SYSTEM_ROLES.SCAN
  )
  const {
    tree,
    openNodes,
    setOpenNode,
    currentFolder,
    handleFetchPath,
    loadingNodes,
    setCurrentFolder,
    fetchAndSetupTree
  } = useFolderTree(SYSTEM_MODULES.SCAN, undefined, undefined, true, true)

  //Assign user modal
  const [folders, setFolders] = useState<StoreUnit[]>([])
  const [assignUserModal, setAssignUserModal] = useState(false)
  const [isAddUser, setIsAddUser] = useState(true)
  const [projectUsers, setProjectUsers] = useState<User[]>([])
  const [listAddUsers, setListAddUsers] = useState<User[]>([])
  const [listRemoveUsers, setListRemoveUsers] = useState<User[]>([])
  const [isMultiple, setIsMultiple] = useState(true)
  const [currentCheckNum, setCurrentCheckNum] = useState(1)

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
  const [listCheckers, setListCheckers] = useState<{ [key: number]: User[] }>(
    {}
  )

  const [firstPivot, setFirstPivot] = useState<number>()
  const [secondPivot, setSecondPivot] = useState<number>()

  const rolesConfigs: { [key: string]: any } = {
    [DEFAULT_SYSTEM_ROLES.SCAN]: {
      title: 'Scanner',
      description: 'Scan tài liệu và tải lên hệ thống theo thư mục',
      value: DEFAULT_SYSTEM_ROLES.SCAN,
      icon: <ScanText size={24} />,
      notice: 'Mỗi thư mục có thể có nhiều người đăng tải cùng lúc',
      tutorial:
        'Có thể chọn nhiều scanner để thêm vào thư mục cũng như chọn nhiều scanner để xoá khỏi thư mục. Nếu thư mục đã có scanner đã chọn thì sẽ không thêm vào nữa, tương tự, nếu scanner không có trong thư mục thì sẽ không xoá khỏi thư mục.'
    },
    [DEFAULT_SYSTEM_ROLES.SCAN_CHECK]: {
      title: 'Kiểm duyệt scan',
      description: 'Kiểm duyệt nội dung và chất lượng tài liệu scan',
      value: DEFAULT_SYSTEM_ROLES.SCAN_CHECK,
      icon: <FileCheckIcon size={24} />,
      notice: 'Mỗi thư mục chỉ có một người kiểm duyệt ở mỗi bước',
      tutorial:
        'Chỉ có thể chọn một người kiểm duyệt cho mỗi thư mục ở mỗi bước, nên nếu thư mục đã có người kiểm duyệt thì người kiểm duyệt mới sẽ thay thế người cũ. Số bước kiểm duyệt sẽ dựa vào cấu hình của dự án.'
    },
    [DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION]: {
      title: 'Nhập liệu đặc biệt',
      description: 'Nhập liệu các tài liệu có dữ liệu đặc biệt',
      value: DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION,
      icon: <FileEditIcon size={24} />,
      notice: 'Mỗi thư mục chỉ có một người nhập liệu ở một thời điểm',
      tutorial:
        'Chỉ có thể chọn một người nhập liệu đặc biệt cho mỗi thư mục, nên nếu thư mục đã có người nhập liệu thì người nhập liệu mới sẽ thay thế người cũ.'
    },
    [DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK]: {
      title: 'Kiểm duyệt đặc biệt',
      description: 'Kiểm duyệt các tài liệu nhập liệu đặc biệt',
      value: DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK,
      icon: <FileCheckIcon size={24} />,
      notice: 'Mỗi thư mục chỉ có một người kiểm duyệt ở mỗi bước',
      tutorial:
        'Chỉ có thể chọn một người kiểm duyệt cho mỗi thư mục ở mỗi bước, nên nếu thư mục đã có người kiểm duyệt thì người kiểm duyệt mới sẽ thay thế người cũ. Số bước kiểm duyệt sẽ dựa vào cấu hình của dự án.'
    }
  }

  const assignRoles = Object.values(rolesConfigs)
  const currentRoleConfig = useMemo(() => {
    if (!currentRole) return rolesConfigs[DEFAULT_SYSTEM_ROLES.SCAN]
    return rolesConfigs[currentRole]
  }, [currentRole])

  const handleBreadcrumbClick = useCallback(
    async (path: StoreUnit) => {
      if (!currentFolder || currentFolder?.id === path.id) return
      setCurrentFolder(path)
      await handleFetchPath(path.id!)
    },
    [setCurrentFolder, currentFolder]
  )

  const breadcrumbs = useMemo(() => {
    if (!currentFolder || !tree) return []
    const paths = getAllObjectsInPath(tree, currentFolder.id!)
    if (!paths || paths.length === 0) return []
    return paths.map((path) => ({
      title: capitalizeFirstLetter(path.name),
      onClick: async () => await handleBreadcrumbClick(path)
    }))
  }, [currentFolder, handleBreadcrumbClick, tree])

  const handleFolderClick = async (path: StoreUnit) => {
    await handleFetchPath(path.id!, true, true)
    setCurrentFolder(path)
    clearPivotFolders()
  }

  const clearState = () => {
    setCurrentStep(0)
    setCurrentRole(DEFAULT_SYSTEM_ROLES.SCAN)
    setCurrentFolder(undefined)
    clearPivotFolders()
    setListAddUsers([])
    setListRemoveUsers([])
    setListCheckers({})
    setFolders([])
  }

  const clearPivotFolders = () => {
    setFirstPivot(undefined)
    setSecondPivot(undefined)
  }

  const handleSelectPivotFolder = (index: number) => {
    if (firstPivot === undefined) {
      setFirstPivot(index)
      return
    }

    if (firstPivot === index) {
      setFirstPivot(undefined)
      setSecondPivot(undefined)
      return
    }

    if (secondPivot === index) {
      setSecondPivot(undefined)
      return
    }
    setSecondPivot(index)
  }

  const deselectPivotFolders = () => {
    setFirstPivot(undefined)
    setSecondPivot(undefined)
  }

  const selectAllPivotFolders = () => {
    if (!folders) return
    setFirstPivot(0)
    setSecondPivot(folders.length - 1)
  }

  const currentSelectedFolderIndexes = useMemo(() => {
    if (firstPivot === undefined) return []
    if (secondPivot === undefined) return [firstPivot]
    if (secondPivot !== undefined && firstPivot !== undefined) {
      // Determine the minimum and maximum of startIndex and endIndex
      const minIndex = Math.min(firstPivot, secondPivot)
      const maxIndex = Math.max(firstPivot, secondPivot)
      return Array.from(
        { length: maxIndex - minIndex + 1 },
        (_, i) => minIndex + i
      )
    }
    return []
  }, [firstPivot, secondPivot])

  //Assign user modal
  const openAssignUserModal = (
    isAddUser = true,
    isMultiple = true,
    checkNum = 1
  ) => {
    setAssignUserModal(true)
    setIsAddUser(isAddUser)
    setIsMultiple(isMultiple)
    setCurrentCheckNum(checkNum)
  }

  const backToMainModal = () => {
    setAssignUserModal(false)
  }

  const fetchUsers = useCallback(async () => {
    const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY) || 1
    if (!projectId) return
    if (!currentRole) return
    const assignType = defaultRoleToGroupCode(
      currentRole as DEFAULT_SYSTEM_ROLES
    )
    setLoading(true)
    try {
      const filters = []
      filters.push({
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
            // $endsWithi: defaultRoleToGroupCode(assignType)
            $eqi: [currentProject?.name.toUpperCase(), assignType].join('_')
          },
          project: {
            id: {
              $eq: projectId
            }
          }
        }
      })
      const query = qs.stringify({
        filters: {
          $and: filters
        },
        limit: 1000,
        start: 0,
        populate: ['groups', 'groups.project', 'avatar', 'projects']
      })
      const res = await getUsers(query)

      setProjectUsers(res)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách user')
    } finally {
      setLoading(false)
    }
  }, [currentProject?.name, currentRole, showError])

  const otherUsers = useMemo(() => {
    if (!projectUsers || projectUsers.length === 0) return []
    const addedUserIds = listAddUsers.map((user) => user.id)
    const removedUserIds = listRemoveUsers.map((user) => user.id)
    return projectUsers.filter(
      (user) =>
        !addedUserIds.includes(user.id) && !removedUserIds.includes(user.id)
    )
  }, [listAddUsers, listRemoveUsers, projectUsers])

  const handleSaveUsers = (choosenListUsers: User[]) => {
    if (isAddUser) {
      setListAddUsers(choosenListUsers)
    } else {
      setListRemoveUsers(choosenListUsers)
    }
    backToMainModal()
  }

  const handleSaveCheckers = (choosenListUsers: User[]) => {
    setListCheckers((prev) => {
      return {
        ...prev,
        [currentCheckNum]: choosenListUsers
      }
    })
    setListAddUsers((prev) => [
      ...prev,
      ...choosenListUsers.filter((user) => !prev.some((u) => u.id === user.id))
    ])
    backToMainModal()
  }

  const selectedFolders = useMemo(() => {
    if (!folders || !currentSelectedFolderIndexes) return []
    return currentSelectedFolderIndexes.map((index) => folders[index])
  }, [currentSelectedFolderIndexes, folders])

  const flattenObject = (originalObject: { [key: number]: User[] }) => {
    // Initialize result variables
    let flattenedArray = [] as number[]
    const idOnlyObject = {} as { [key: number]: number[] }

    // Iterate over the entries of the original object
    for (const [key, value] of Object.entries(originalObject)) {
      // Convert key to number for correct indexing
      const numericKey = Number(key)
      const ids = value.map((user) => user.id)

      // Push the value to the flattened array
      flattenedArray = [...flattenedArray, ...ids]

      // Map the key to the id in the idOnlyObject
      idOnlyObject[numericKey] = ids
    }

    return {
      flattenedArray,
      idOnlyObject
    }
  }

  const handleConfirmAssign = async () => {
    setLoading(true)
    try {
      if (!currentRole || !selectedFolders || selectedFolders.length === 0) {
        showError('Lỗi', 'Vui lòng hoàn thành tất cả các bước!')
        return
      }
      const promises = reviewResult.map(async (folder) => {
        let users: User[] = []
        const checkers = listCheckers

        switch (currentRole) {
          case DEFAULT_SYSTEM_ROLES.SCAN: {
            users = get(folder, 'assignedUsers', [])
            const userIds = users.map((user) => user.id)
            const type = AssignType.SCANNERS
            await assignUsers(type, folder.id!, userIds)
            break
          }
          case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION: {
            users = get(folder, 'assignedUsers', [])
            const userIds = users.map((user) => user.id)
            const type = AssignType.INPUTTERS
            await assignUsers(type, folder.id!, userIds)
            break
          }
          case DEFAULT_SYSTEM_ROLES.SCAN_CHECK: {
            const { flattenedArray } = flattenObject(checkers)
            const type = AssignType.SCANNERS
            return await assignCheckerUsers(type, folder.id!, flattenedArray)
          }
          case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK: {
            const { flattenedArray } = flattenObject(checkers)
            const type = AssignType.INPUTTERS
            return await assignCheckerUsers(type, folder.id!, flattenedArray)
          }
        }
      })
      await chunkPromises(promises, 10)
      await fetchAndSetupTree()
      showSuccess('Thành công', 'Gán vai trò thành công!')
      clearState()
      onClose?.()
      onRefresh?.()
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi thêm người dùng')
    } finally {
      setLoading(false)
    }
  }

  const checkerNum = useMemo(() => {
    if (!currentProject) return 1
    const configs = get(currentProject, 'configurations', [])

    const roleConfig = configs.find(
      (item: ProjectConfiguration) =>
        (currentRole === DEFAULT_SYSTEM_ROLES.SCAN_CHECK &&
          item.code === DEFAULT_PROJECT_CONFIG.NUMBER_VERIFICATION_SCAN_FILE) ||
        (currentRole === DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK &&
          item.code === DEFAULT_PROJECT_CONFIG.NUMBER_VERIFICATION_INPUT_DATA)
    )

    if (!roleConfig) return 1
    return parseInt(roleConfig.value)
  }, [currentProject, currentRole])

  const reviewResult = useMemo(() => {
    if (!currentFolder || !selectedFolders) return []
    const mappedResult = selectedFolders.map((folder) => {
      let users: User[] = []
      const mappedCheckers = {} as { [order: number]: User[] }

      switch (currentRole) {
        default:
        case DEFAULT_SYSTEM_ROLES.SCAN:
          users = cloneDeep(get(folder, 'scanners', []))
          listAddUsers.forEach((user) => {
            if (!users.find((u) => u.id === user.id)) {
              users.push(user)
            }
          })
          users = users.filter(
            (user) => !listRemoveUsers.find((u) => u.id === user.id)
          )
          break
        case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION:
          users = cloneDeep(get(folder, 'inputters', []))
          // if (listAddUsers.length > 0) users = listAddUsers;
          users = listAddUsers
          break
        case DEFAULT_SYSTEM_ROLES.SCAN_CHECK:
          users = cloneDeep(get(folder, 'scanCheckers', []))
          const scanCheckerInfo = get(folder, 'scanCheckerInfo', {}) as {
            [order: number]: number
          }

          Array.from({ length: checkerNum }).forEach((_, i) => {
            const index = i + 1
            if (listCheckers[index]) mappedCheckers[index] = listCheckers[index]
            else if (scanCheckerInfo && scanCheckerInfo[index]) {
              const id = scanCheckerInfo[index] // Get the id from the inputObject
              const existedScanChecker = users.find(
                (element) => element.id === id
              ) // Find the corresponding item in the array

              if (existedScanChecker) {
                mappedCheckers[index] = [existedScanChecker] // Set the result object's property
              }
            }
          })
          break
        case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK:
          users = cloneDeep(get(folder, 'inputCheckers', []))
          const inputCheckerInfo = get(folder, 'inputCheckerInfo', {}) as {
            [order: number]: number
          }

          Array.from({ length: checkerNum }).forEach((_, i) => {
            const index = i + 1
            if (listCheckers[index]) mappedCheckers[index] = listCheckers[index]
            else if (inputCheckerInfo && inputCheckerInfo[index]) {
              const id = inputCheckerInfo[index] // Get the id from the inputObject
              const existedScanChecker = users.find(
                (element) => element.id === id
              ) // Find the corresponding item in the array

              if (existedScanChecker) {
                mappedCheckers[index] = [existedScanChecker] // Set the result object's property
              }
            }
          })
          break
      }
      return {
        ...folder,
        assignedUsers: users,
        checkers: mappedCheckers
      }
    })

    return mappedResult
  }, [
    currentRole,
    selectedFolders,
    currentFolder,
    listAddUsers,
    listRemoveUsers,
    listCheckers
  ])

  useEffect(() => {
    if (currentStep === 2) fetchUsers()
    else if (currentStep === 0) clearState()
  }, [currentStep])

  useEffect(() => {
    if (currentFolder && currentFolder.children) {
      setFolders(currentFolder.children)
    } else {
      setFolders([])
    }
  }, [currentFolder])

  return {
    loading,
    openNodes,
    setOpenNode,
    currentStep,
    assignRoles,
    setCurrentStep,
    setCurrentRole,
    currentRole,
    currentRoleConfig,
    folders,
    selectedFolders,
    currentSelectedFolderIndexes,
    breadcrumbs,
    loadingNodes,
    fetchAndSetupTree,
    handleFolderClick,
    handleFetchPath,
    currentFolder,
    tree,
    clearState,
    handleSelectPivotFolder,
    firstPivot,
    secondPivot,
    deselectPivotFolders,
    selectAllPivotFolders,
    //assign user modal
    assignUserModal,
    openAssignUserModal,
    backToMainModal,
    isAddUser,
    projectUsers,
    listRemoveUsers,
    listAddUsers,
    otherUsers,
    handleSaveUsers,
    handleSaveCheckers,
    handleConfirmAssign,
    listCheckers,
    checkerNum,
    isMultiple,
    reviewResult
  }
}
