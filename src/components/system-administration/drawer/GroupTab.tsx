import { Button } from '@/components/common/Button'
import { CommonTable } from '@/components/common/CommonTable'
import { InputField } from '@/components/common/InputField'
import { DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import { getGroupAdmins } from '@/request/system-admin/groupAdmin'
import { useUserAdminStore } from '@/store/category-management/userAdminStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { ApplicationGroup } from '@/types/applicationGroup'
import { GroupType } from '@/types/systemAdmin'
import { arrayToObjectById } from '@/util/helper'
import { InputAdornment } from '@mui/material'
import { ColumnDef } from '@tanstack/react-table'
import { Search, X } from 'lucide-react'
import qs from 'qs'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'

type Props = {
  handleUpdateUser: (formData: any) => Promise<void>
}

export const GroupTab = ({ handleUpdateUser }: Props) => {
  const [toggleDrawer, currentUser] = useUserAdminStore((state) => [
    state.toggleDrawer,
    state.selectedUser
  ])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const [groups, setGroups] = useState<ApplicationGroup[]>([])
  const [selectedGroups, setSelectedGroups] = useState<{
    [key: number]: ApplicationGroup
  }>({})

  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE)

  const [searchKey, setSearchKey] = useState('')
  const [rowSelection, setRowSelection] = useState<{ [key: number]: boolean }>(
    {}
  )

  const renderSelections = useCallback(() => {
    // const selectionIndexes = Object.keys(rowSelection)
    if (!selectedGroups) return
    const currentSelections = Object.values(selectedGroups)
    return currentSelections.map((group, index) => {
      return (
        <div
          className="rounded-full p-2 bg-gray-10 text-sm flex gap-x-1 items-center"
          key={group.id}
        >
          {group.name}
          <X
            size={16}
            className="cursor-pointer"
            onClick={() => handleRemoveSelection(group.id)}
          />
        </div>
      )
    })
  }, [selectedGroups, rowSelection])

  const handleRemoveSelection = (id: number) => {
    const newSelection = { ...selectedGroups }
    delete newSelection[id]
    setSelectedGroups(newSelection)
    handleSyncSelection(groups, newSelection)
  }

  const columns: ColumnDef<GroupType>[] = [
    {
      accessorKey: 'code',
      header: 'Mã',
      cell: (info: any) => info.getValue()
    },
    {
      accessorKey: 'name',
      header: 'Tên',
      cell: (info: any) => info.getValue()
    },
    {
      accessorKey: 'description',
      header: 'Mô tả',
      cell: (info: any) => info.getValue() ?? '--'
    }
  ]

  const fetchGroupAdmins = useDebouncedCallback(async () => {
    if (
      (!selectedGroups || Object.keys(selectedGroups).length === 0) &&
      currentUser &&
      currentUser.groups.length > 0
    ) {
      const selected = arrayToObjectById(currentUser.groups)
      setSelectedGroups(selected)
    }
    setLoading(true)
    try {
      const filters = []
      if (searchKey)
        filters.push({
          $or: [
            { name: { $contains: searchKey } },
            { code: { $contains: searchKey } }
          ]
        })
      const query = qs.stringify({
        filters: {
          $and: filters
        },
        populate: ['project'],
        pagination: {
          pageSize: docsPerPage,
          page: page
        }
      })
      const res = await getGroupAdmins(query)
      setGroups(res.data)
      setTotalPage(res.meta.pagination.pageCount)
      setTotalDocs(res.meta.pagination.total)

      handleSyncSelection(res.data, selectedGroups)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách nhóm quyền')
    } finally {
      setLoading(false)
    }
  }, 500)

  const handleSyncSelection = (
    groups: ApplicationGroup[],
    selectedGroups: { [key: number]: ApplicationGroup }
  ) => {
    if (selectedGroups && groups) {
      const userGroupIds = Object.values(selectedGroups).map(
        (group) => group.id
      )
      const result: { [key: number]: boolean } = {}

      // Filter elements from arrayA based on arrayB
      groups.forEach((obj, index) => {
        if (userGroupIds.includes(obj.id)) {
          result[index] = true // Store index with value true in result object
        }
      })
      setRowSelection(result)
    }
  }

  const handleUpdate = async () => {
    setLoading(true)
    try {
      if (!currentUser || !currentUser.id) {
        showError('Lỗi', 'Cập nhật không thành công')
        return
      }
      const res = await handleUpdateUser({
        groups: Object.values(selectedGroups).map((group) => group.id)
      })
      showSuccess('Thành công', 'Cập nhật thành công!')
      toggleDrawer()
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Cập nhật không thành công')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const selectionIndexes = Object.keys(rowSelection)
    groups.forEach((group, index) => {
      if (
        selectionIndexes.includes(index.toString()) &&
        !selectedGroups[group.id]
      ) {
        setSelectedGroups((prev) => ({
          ...prev,
          [group.id]: group
        }))
      } else if (
        !selectionIndexes.includes(index.toString()) &&
        selectedGroups[group.id]
      ) {
        setSelectedGroups((prev) => {
          const newSelectedGroups = { ...prev }
          delete newSelectedGroups[group.id]
          return newSelectedGroups
        })
      }
    })
  }, [rowSelection])

  useEffect(() => {
    fetchGroupAdmins()
  }, [searchKey, page, docsPerPage, currentUser, fetchGroupAdmins])

  const renderActions = (
    <div className="flex justify-between bottom-0 w-full border-t border-gray-20 px-6 py-4 bg-white">
      <Button outlined onClick={toggleDrawer}>
        Thoát
      </Button>

      <div className="flex justify-end gap-2">
        <Button
          backgroundColor="#5A69CC"
          textColor="white"
          onClick={handleUpdate}
        >
          Cập nhật
        </Button>
      </div>
    </div>
  )

  return (
    <div>
      <div className="w-full p-6 overflow-y-auto">
        <div className="max-w-[50%] mb-4">
          <InputField
            value={searchKey}
            onChange={setSearchKey}
            startAdornment={
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            }
            placeholder="Nhập từ khoá tìm kiếm"
          />
        </div>
        <div className="w-full flex flex-wrap gap-2 mb-4">
          {renderSelections()}
        </div>
        <CommonTable
          data={groups}
          columns={columns}
          manualPagination={true}
          onPageChange={setPage}
          onPageSizeChange={setDocsPerPage}
          page={page}
          docsPerPage={docsPerPage}
          totalDocs={totalDocs}
          totalPage={totalPage}
          onRowSelection={setRowSelection}
          selectedRow={rowSelection}
          enableRowSelection
        />
      </div>
      {renderActions}
    </div>
  )
}
