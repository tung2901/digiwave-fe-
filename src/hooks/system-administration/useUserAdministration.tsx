import { useSnackBarStore } from '@/store/snackBarStore'
import { ColumnDef } from '@tanstack/react-table'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  countUsers,
  createUser,
  deleteUser,
  getUsers,
  updateUser,
  uploadAvatar
} from '@/request/user'
import { useUserAdminStore } from '@/store/category-management/userAdminStore'
import { Pencil } from 'lucide-react'
import { useLoadingStore } from '@/store/loadingStore'
import { useCreateUserStore } from '@/store/system-admin/createUserStore'
import { get, set } from 'lodash'
import qs from 'qs'
import { UserAvatar } from '@/components/common/UserAvatar'
import { useDebouncedCallback } from 'use-debounce'
import { User } from '@/types/user'
import { DEFAULT_DOCS_PER_PAGE } from '@/const/default'

export const useUserAdministration = () => {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [showError, showSucces] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])
  const [
    drawer,
    setDrawer,
    selectedUser,
    setCurrentUser,
    currentUserFile,
    setCurrentUserFile
  ] = useUserAdminStore((state) => [
    state.drawer,
    state.toggleDrawer,
    state.selectedUser,
    state.setCurrentUser,
    state.file,
    state.setFile
  ])
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])
  const [page, setPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE)

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [searchKey, setSearchKey] = useState('')

  const [accountDetail, accountGeneral, file, setFile, groups, clear] =
    useCreateUserStore((state) => [
      state.accountDetail,
      state.accountGeneral,
      state.file,
      state.setFile,
      state.groups,
      state.clear
    ])

  const handleEdit = useCallback(
    (user: User) => {
      setCurrentUser(user)
      setDrawer()
    },
    [setCurrentUser, setDrawer]
  )

  const totalPage = Math.ceil(totalDocs / docsPerPage)

  const columns: ColumnDef<User>[] = useMemo(
    () => [
      { header: 'STT', cell: ({ row }) => <span>{row.index + 1}</span> },
      {
        accessorKey: 'avatar',
        header: 'Avatar',
        cell: ({ row }) => (
          <UserAvatar url={get(row, 'original.avatar.url')} size={36} />
        )
      },
      {
        accessorKey: 'username',
        header: 'Tài khoản',
        cell: (info: any) => info.getValue()
      },
      {
        accessorKey: 'fullName',
        header: 'Họ tên',
        cell: (info: any) => info.getValue(),
        size: 200
      },
      {
        accessorKey: 'email',
        header: 'Email',
        cell: (info: any) => info.getValue()
      },
      {
        accessorKey: 'phoneNumber',
        header: 'Số điện thoại',
        cell: (info: any) => info.getValue() || '--'
      },
      // {
      //   header: 'Trạng thái',
      //   cell: ({ row }: any) => (
      //     <div
      //       className={classNames(
      //         'text-xs rounded-full flex justify-center items-center py-1 w-fit px-3',
      //         !row.original.blocked && 'bg-[#78A7FF] text-white',
      //         row.original.blocked && 'bg-gray-200 text-[#7D7D80]'
      //       )}
      //     >
      //       {!row.original.blocked ? 'Kích hoạt' : 'Đã chặn'}
      //     </div>
      //   )
      // },
      {
        header: 'Nhóm',
        size: 360,
        cell: ({ row }) => (
          <div className="flex gap-2 flex-wrap">
            {row.original.groups &&
              row.original.groups.map((group: any) => (
                <div
                  key={group.id}
                  className="text-xs bg-gray-200 text-gray-500 px-2 py-1 rounded-full"
                >
                  {group.name}
                </div>
              ))}
          </div>
        )
      },
      {
        accessorKey: 'action',
        header: '',
        cell: (info: any) => (
          <Pencil size={16} onClick={() => handleEdit(info.row.original)} />
        )
      }
    ],
    [handleEdit]
  )

  const fetchUsers = useDebouncedCallback(async () => {
    setLoading(true)
    try {
      const filters = []
      filters.push({
        blocked: {
          $eq: false
        }
      })
      if (searchKey)
        filters.push({
          $or: [
            { username: { $contains: searchKey } },
            { email: { $contains: searchKey } },
            { phoneNumber: { $contains: searchKey } },
            { fullName: { $contains: searchKey } }
          ]
        })
      const query = qs.stringify({
        filters: {
          $and: filters
        },
        // pagination: {
        //   page: page,
        //   pageSize: docsPerPage
        // },
        limit: docsPerPage,
        start: (page - 1) * docsPerPage,
        populate: [
          'department',
          'groups',
          'groups.project',
          'gender',
          'position',
          'avatar'
        ],
        sort: 'updatedAt:desc'
      })
      const res = await getUsers(query)
      setUsers(res)
    } catch (error) {
      showError('Lỗi', 'Lỗi khi lấy danh sách user')
    } finally {
      setLoading(false)
    }
  }, 500)

  const handleCreateUser = useCallback(async () => {
    showLoading()
    try {
      const selectedGroupIds = groups?.map((group) => group.id)
      const projectIds = groups?.map((group) => get(group, 'project.id', -1))

      const query = {
        ...accountGeneral,
        ...accountDetail,
        // dateOfBirth: accountDetail?.dob.toISOString(),
        projects: projectIds,
        groups: selectedGroupIds,
        password: '123456'
      }
      if (file) {
        const formData = new FormData()
        formData.append('files', file)
        const res = await uploadAvatar(formData)
        if (res && res.length > 0) {
          set(query, 'avatar', res[0].id)
          setFile(null)
        }
      }
      const res = await createUser(query)
      clear()
      setShowCreateModal(false)
      showSucces('Thành công', 'Tạo tài khoản thành công')
      await fetchUsers()
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tạo tài khoản')
    } finally {
      hideLoading()
    }
  }, [
    showLoading,
    groups,
    accountGeneral,
    accountDetail,
    file,
    clear,
    showSucces,
    fetchUsers,
    setFile,
    showError,
    hideLoading
  ])

  const handleCountUser = async () => {
    try {
      const filters = []
      filters.push({
        blocked: {
          $eq: false
        }
      })
      if (searchKey)
        filters.push({
          $or: [
            { username: { $contains: searchKey } },
            { email: { $contains: searchKey } },
            { phoneNumber: { $contains: searchKey } },
            { fullName: { $contains: searchKey } }
          ]
        })
      const countQuery = qs.stringify({
        $and: filters
      })
      const count = await countUsers(countQuery)
      setTotalDocs(count)
    } catch (error) {
      console.error(error)
    }
  }

  const handleUpdateUser = async (formData: any) => {
    if (currentUserFile) {
      const formData = new FormData()
      formData.append('files', currentUserFile)
      const res = await uploadAvatar(formData)
      if (res && res.length > 0) {
        set(formData, 'avatar', res[0].id)
        setCurrentUserFile(null)
      }
    }
    const res = await updateUser(selectedUser!.id, formData)
    await fetchUsers()
  }

  const handleDeleteUser = async () => {
    const res = await deleteUser(selectedUser!.id)
    await fetchUsers()
  }

  useEffect(() => {
    handleCountUser()
  }, [searchKey, docsPerPage])

  useEffect(() => {
    fetchUsers()
  }, [searchKey, fetchUsers, page, docsPerPage])

  return {
    loading,
    columns,
    users,
    drawer,
    setDrawer,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setPage,
    setDocsPerPage,
    showCreateModal,
    setShowCreateModal,
    handleCreateUser,
    handleUpdateUser,
    handleDeleteUser,
    searchKey,
    setSearchKey,
    fetchUsers
  }
}
