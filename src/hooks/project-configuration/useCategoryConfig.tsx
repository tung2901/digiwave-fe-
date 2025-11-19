import { useSnackBarStore } from '@/store/snackBarStore'
import { ColumnDef } from '@tanstack/react-table'
import { useEffect, useMemo, useState } from 'react'
import qs from 'qs'
import { SquarePen } from 'lucide-react'
import {
  addCategory,
  deleteCategory,
  getCategories,
  updateCategory
} from '@/request/category'
import { Category } from '@/types/category'
import { localStorageHelper } from '@/util/local-storage'
import { updateProject } from '@/request/project/project'
import { useProject } from '../project/useProject'
import { useProjectStore } from '@/store/projectStore'
import { get, set } from 'lodash'
import { useDebouncedCallback } from 'use-debounce'

export const useCategoryConfig = () => {
  const [systemCategories, setSystemCategories] = useState<Category[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [category, setCategory] = useState<Category>()
  const [loading, setLoading] = useState(false)
  const [searchKey, setSearchKey] = useState('')
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])
  const currentProject = useProjectStore((state) => state.currentProject)
  const { fetchProject } = useProject()

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(10)
  const [showSelectTypeCategoryModal, setShowSelectTypeCategoryModal] =
    useState(false)
  const [showTypeCategoryModal, setShowTypeCategoryModal] = useState(false)
  const [showCreateNewCategoryModal, setShowCreateNewCategoryModal] =
    useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const currentSystemCategories = useMemo(() => {
    if (!currentProject || !currentProject.categories) return []
    const currentSystemCategoryIds = currentProject.categories.map(
      (category) => category.id
    )
    return systemCategories.filter((category) =>
      currentSystemCategoryIds.includes(category.id)
    )
  }, [currentProject, systemCategories])

  const columns: ColumnDef<Category>[] = [
    { header: 'STT', cell: ({ row }) => <span>{row.index + 1}</span> },
    {
      accessorKey: 'code',
      header: 'Mã',
      cell: (info: any) => info.getValue()
    },
    {
      accessorKey: 'name',
      header: 'Tên mẫu',
      cell: (info: any) => info.getValue()
    },
    {
      header: 'Số lượng giá trị',
      id: 'entriesCount',
      cell: ({ row }) => <div>{get(row, 'original.entries.length', 0)}</div>
    },
    {
      id: 'actions',
      header: '',
      size: 36,
      cell: ({ row }) => {
        return (
          <div className="w-full items-center">
            <SquarePen
              size={16}
              onClick={() => handleEditClick(row.original)}
            />
          </div>
        )
      }
    }
  ]

  const handleEditClick = (category: Category) => {
    setIsEditing(true)
    setCategory(category)
    setShowCreateNewCategoryModal(true)
  }

  const handleAddNewClick = () => {
    setIsEditing(false)
    setCategory(undefined)
    setShowCreateNewCategoryModal(true)
  }

  const fetchProjectCategories = useDebouncedCallback(async () => {
    setLoading(true)
    try {
      const projectId = localStorageHelper.getItem<number>('projectId') || 1
      const filters: any = [
        { parent: { $null: true } },
        {
          projects: {
            id: {
              $eq: projectId
            }
          }
        }
      ]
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
        populate: ['parent', 'entries']
      })
      const res = await getCategories(query)
      setCategories(res.data)
      setTotalDocs(res.meta.pagination.total)
    } catch (error) {
      showError('Lỗi', 'Lỗi khi lấy danh sách danh mục')
    } finally {
      setLoading(false)
    }
  }, 500)

  const fetchSystemCategories = async () => {
    setLoading(true)
    try {
      // Fetch system categories here
      const res = await getCategories(
        qs.stringify({
          filters: {
            $and: [{ parent: { $null: true } }, { isSystem: { $eq: true } }]
          }
        })
      )
      setSystemCategories(res.data)
    } catch (error) {
      showError('Lỗi', 'Lỗi khi lấy danh sách danh mục')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectTypeCategory = (isNewCategory: boolean) => {
    if (isNewCategory) {
      setShowSelectTypeCategoryModal(false)
      setShowCreateNewCategoryModal(true)
      handleAddNewClick()
    } else {
      setShowSelectTypeCategoryModal(false)
      setShowTypeCategoryModal(true)
    }
  }

  const handleDeleteCategory = async () => {
    if (!category) {
      showError('Lỗi', 'Vui lòng chọn danh mục cần xóa')
      return
    }
    try {
      setLoading(true)
      if (!category.isSystem) {
        const entries = get(category, 'entries', [])
        const promises = entries.map((entry) => deleteCategory(entry.id))
        await Promise.all(promises)
        await deleteCategory(category.id)
      } else {
        const categories = get(currentProject, 'categories', [])
          .filter((cat) => cat.id !== category.id)
          .map((cat) => cat.id)
        await updateProject(currentProject!.id, {
          ...currentProject,
          categories
        })
      }
      await fetchProject(currentProject!.id)
      await fetchProjectCategories()
      setShowCreateNewCategoryModal(false)
      showSuccess('Thành công', 'Xóa danh mục thành công')
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi xóa danh mục')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmTypeCategory = async (selectedItems: number[]) => {
    if (!selectedItems || selectedItems.length === 0) {
      showError('Lỗi', 'Vui lòng chọn ít nhất một danh mục')
      return
    }
    try {
      setLoading(true)
      const projectId = localStorageHelper.getItem<number>('projectId') || 1
      await updateProject(projectId, {
        categories: Array.from(
          new Set([
            ...get(currentProject, 'categories', [])
              .filter((category) => !category.isSystem)
              .map((category) => category.id),
            ...selectedItems.map((id) => id)
          ])
        )
      })
      await fetchProject(projectId)
      setShowTypeCategoryModal(false)
      showSuccess('Thành công', 'Thêm mới danh mục vào dự án thành công')
      await fetchProjectCategories()
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi chọn danh mục')
    } finally {
      setLoading(false)
    }
    // Handle the selected items here
  }

  const handleConfirmUpdateCategory = async (data: any) => {
    if (!category) {
      showError('Lỗi', 'Vui lòng chọn danh mục cần cập nhật')
      return
    }
    try {
      setLoading(true)
      const projectId = localStorageHelper.getItem<number>('projectId') || 1
      //Delete all old entries
      const promisesDelete = get(category, 'entries', []).map((entry) =>
        deleteCategory(entry.id)
      )
      await Promise.all(promisesDelete)

      //Add new all entries
      const promises = get(data, 'data', []).map(async (category: any) => {
        const body = {
          data: {
            code: category.code,
            name: category.name,
            isSystem: false,
            isActive: true,
            parent: category.id
          }
        }
        return await addCategory(body)
      })
      const newEntries = await Promise.all(promises)

      const parentBody = {
        data: {
          code: data.code,
          name: data.name,
          isSystem: false,
          isActive: true,
          projects: [projectId],
          entries: newEntries.map((entry) => entry.data.id)
        }
      }
      await updateCategory(category.id, parentBody)
      await fetchProjectCategories()
      await fetchProject(projectId)
      setShowCreateNewCategoryModal(false)

      showSuccess('Thành công', 'Cập nhật danh mục dự án')
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi cập nhật danh mục')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmCreateNewCategory = async (data: any) => {
    // Handle the new category data
    try {
      setLoading(true)
      const projectId = localStorageHelper.getItem<number>('projectId') || 1
      const parentBody = {
        data: {
          code: data.code,
          name: data.name,
          isSystem: false,
          isActive: true,
          projects: [projectId]
        }
      }
      const parentRes = await addCategory(parentBody)
      const parentId = parentRes.data.id
      const promises = get(data, 'data', []).map(async (category: any) => {
        const body = {
          data: {
            code: category.code,
            name: category.name,
            isSystem: false,
            isActive: true,
            parent: parentId
          }
        }
        return await addCategory(body)
      })
      await Promise.all(promises)
      await fetchProjectCategories()
      await fetchProject(projectId)
      setShowCreateNewCategoryModal(false)

      showSuccess('Thành công', 'Thêm mới danh mục vào dự án thành công')
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi chọn danh mục')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSystemCategories()
    fetchProjectCategories()
    if (!currentProject) {
      const projectId = localStorageHelper.getItem<number>('projectId') || 1
      fetchProject(projectId)
    }
  }, [])

  useEffect(() => {
    fetchProjectCategories()
  }, [searchKey])

  return {
    category,
    loading,
    columns,
    categories,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setPage,
    setDocsPerPage,
    handleAddNewClick,
    isEditing,
    handleConfirmTypeCategory,
    handleConfirmUpdateCategory,
    showTypeCategoryModal,
    showSelectTypeCategoryModal,
    showCreateNewCategoryModal,
    setShowSelectTypeCategoryModal,
    setShowTypeCategoryModal,
    setShowCreateNewCategoryModal,
    handleSelectTypeCategory,
    handleConfirmCreateNewCategory,
    handleDeleteCategory,
    systemCategories,
    currentSystemCategories,
    searchKey,
    setSearchKey
  }
}
