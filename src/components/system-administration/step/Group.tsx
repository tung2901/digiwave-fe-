import { CommonTable } from '@/components/common/CommonTable'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { GroupType } from '@/types/systemAdmin'
import { ColumnDef } from '@tanstack/react-table'
import { getGroupAdmins } from '@/request/system-admin/groupAdmin'
import { useSnackBarStore } from '@/store/snackBarStore'
import { InputField } from '@/components/common/InputField'
import InputAdornment from '@mui/material/InputAdornment'
import { Search, X } from 'lucide-react'
import { useCreateUserStore } from '@/store/system-admin/createUserStore'
import { ApplicationGroup } from '@/types/applicationGroup'
import qs from 'qs'
import { useDebouncedCallback } from 'use-debounce'
import { DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import { arrayToObjectById } from '@/util/helper'

export const Group = () => {
  const [userGroups, setUserGroups, setNextCallback, nextStep] =
    useCreateUserStore((state) => [
      state.groups,
      state.setGroups,
      state.setNextCallback,
      state.nextStep
    ])

  const showError = useSnackBarStore((state) => state.error)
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
  const [firstLoad, setFirstLoad] = useState(true)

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

  const handleSyncGroupSelection = (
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

  const handleRemoveSelection = (id: number) => {
    const newSelection = { ...selectedGroups }
    delete newSelection[id]
    setSelectedGroups(newSelection)
    handleSyncGroupSelection(groups, newSelection)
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

      handleSyncGroupSelection(res.data, selectedGroups)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách nhóm quyền')
    } finally {
      setLoading(false)
    }
  }, 500)

  const handleNext = useCallback(async () => {
    setUserGroups(Object.values(selectedGroups))
    nextStep()
  }, [selectedGroups, nextStep])

  useEffect(() => {
    // if (firstLoad) {
    //   setFirstLoad(false)
    //   return
    // }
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
        selectedGroups &&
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
    setFirstLoad(true)
  }, [searchKey, page, docsPerPage])

  useEffect(() => {
    setNextCallback(handleNext)
    if (!selectedGroups && userGroups && userGroups.length > 0) {
      const selected = arrayToObjectById(userGroups)
      setSelectedGroups(selected)
    }
  }, [handleNext, setNextCallback])

  return (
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
  )
}
