import { UserAvatar } from '@/components/common/UserAvatar'
import { updateProject } from '@/request/project/project'
import { getUsers } from '@/request/user'
import { useConfirmModalStore } from '@/store/confirmModalStore'
import { useLoadingStore } from '@/store/loadingStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { User } from '@/types/user'
import { localStorageHelper } from '@/util/local-storage'
import { ColumnDef } from '@tanstack/react-table'
import { get } from 'lodash'
import { Trash2 } from 'lucide-react'
import qs from 'qs'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'

export const useProjectMember = () => {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [projectId, setProjectId] = useState(1)

  const [searchKey, setSearchKey] = useState('')

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(10)
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])
  const showConfirmModal = useConfirmModalStore((state) => state.show)

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])
  const [updateModal, setUpdateModal] = useState(false)

  // const handleCountUser = useDebouncedCallback(async () => {
  //   try {
  //     const filters = [];
  //     filters.push({
  //       blocked: {
  //         $eq: false,
  //       },
  //       projects: {
  //         id: {
  //           $eq: projectId
  //         }
  //       }
  //     });
  //     if (searchKey)
  //       filters.push({
  //         $or: [
  //           { username: { $contains: searchKey } },
  //           { email: { $contains: searchKey } },
  //           { phoneNumber: { $contains: searchKey } },
  //           { fullName: { $contains: searchKey } },
  //         ],
  //       });
  //     const countQuery = qs.stringify({
  //       $and: filters,
  //     });
  //     const count = await countUsers(countQuery);
  //     setTotalDocs(count);
  //   } catch (error) {
  //     console.error(error);
  //   }
  // }, 300)
  // const totalPage = useMemo(() => { return Math.ceil(totalDocs / docsPerPage) }, [docsPerPage, totalDocs])

  const fetchUsers = useDebouncedCallback(async () => {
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
        // start: docsPerPage * (page - 1),
        // limit: docsPerPage,
        start: 0,
        limit: 1000,
        populate: ['groups', 'avatar', 'projects', 'groups.project']
      })
      const res = await getUsers(query)
      setUsers(res)
      setTotalDocs(res.length)
    } catch (error) {
      showError('Lỗi', 'Lỗi khi lấy danh sách user')
    } finally {
      setLoading(false)
    }
  }, 500)

  const handleDeleteUser = useCallback(
    async (user: User) => {
      showLoading()
      try {
        const filteredUsers = users.filter((u) => u.id !== user.id)
        const userIds = filteredUsers.map((u) => u.id)
        await updateProject(projectId, { users: userIds })
        await fetchUsers()
        showSuccess('Thành công', 'Xóa user khỏi dự án thành công')
      } catch (error) {
        console.error(error)
        showError('Lỗi', 'Lỗi khi xóa user')
      } finally {
        hideLoading()
      }
    },
    [
      fetchUsers,
      hideLoading,
      projectId,
      showError,
      showLoading,
      showSuccess,
      users
    ]
  )

  const handleShowConfirmDelete = useCallback(
    (user: User) => {
      showConfirmModal({
        title: 'Xác nhận xóa',
        content: 'Bạn có chắc chắn muốn xóa tài khoản khỏi dự án này?',
        beforeConfirm: () => handleDeleteUser(user),
        confirmText: 'Xóa',
        cancelText: 'Hủy'
      })
    },
    [handleDeleteUser, showConfirmModal]
  )

  const columns: ColumnDef<User>[] = useMemo(
    () => [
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
        cell: (info: any) => info.getValue()
      },
      {
        header: 'Nhóm',
        size: 360,
        cell: ({ row }) => (
          <div className="flex gap-x-2 flex-wrap">
            {row.original.groups && row.original.groups
              .filter((group) => get(group, 'project.id') === projectId)
              .map((group: any) => (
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
        cell: ({ row }) => (
          <Trash2
            size={16}
            onClick={() => handleShowConfirmDelete(row.original)}
          />
        )
      }
    ],
    [handleShowConfirmDelete, projectId]
  )

  // useEffect(() => {
  //   const projectId = localStorageHelper.getItem<number>('projectId') || 1
  //   setProjectId(projectId)
  //   handleCountUser();
  // }, [searchKey, docsPerPage, users]);

  useEffect(() => {
    const projectId = localStorageHelper.getItem<number>('projectId') || 1
    setProjectId(projectId)
    fetchUsers()
  }, [searchKey, fetchUsers, page, docsPerPage])

  return {
    users,
    loading,
    columns,
    searchKey,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setSearchKey,
    setPage,
    setDocsPerPage,
    updateModal,
    setUpdateModal,
    fetchUsers
  }
}
