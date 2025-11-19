import { DEFAULT_DOCS_PER_PAGE, DEFAULT_PAGE } from '@/const/default'
import { addCategory, getCategories } from '@/request/category'
import { useSnackBarStore } from '@/store/snackBarStore'
import { Category, CategoryAddBody, CategoryType } from '@/types/category'
import { categoryTypeToLabel } from '@/util/category'
import { ColumnDef } from '@tanstack/react-table'
import classNames from 'classnames'
import { get } from 'lodash'
import { EyeIcon, EyeOffIcon } from 'lucide-react'
import moment, { Moment } from 'moment'
import qs from 'qs'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'

export const useCategory = (type: CategoryType) => {
  const typeLabel = useMemo(() => {
    return categoryTypeToLabel(type)
  }, [type])

  const [parentCategory, setParentCategory] = useState<Category>()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [searchKey, setSearchKey] = useState('')
  const [drawer, setDrawer] = useState(false)

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE)

  const [category, setCategory] = useState<Category>()
  const [showAddNewModal, setShowAddNewModal] = useState(false)

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const handleShowCategoryDrawer = (category: Category) => {
    setDrawer(true)
    setCategory(category)
  }

  const clear = () => {
    setSearchKey('')
    setPage(DEFAULT_PAGE)
    setDocsPerPage(DEFAULT_DOCS_PER_PAGE)
  }

  const columns: ColumnDef<Category>[] = useMemo(
    () => [
      {
        accessorKey: 'code',
        header: 'Mã'
      },
      {
        accessorKey: 'name',
        header: `${typeLabel}`
      },
      {
        accessorKey: 'description',
        header: 'Mô tả'
      },
      {
        accessorKey: 'createdAt',
        header: 'Ngày tạo',
        cell: (info: any) => (
          <span>{moment(info.getValue()).format('DD/MM/yyyy hh:mm:ss')}</span>
        )
      },
      {
        id: 'status',
        header: 'Trạng thái',
        cell: ({ row }) => (
          <div
            className={classNames(
              'text-xs rounded-full flex justify-center items-center py-1 w-fit px-3',
              row.original.isActive && 'bg-[#78A7FF] text-white',
              !row.original.isActive && 'bg-gray-200 text-[#7D7D80]'
            )}
          >
            {row.original.isActive ? 'Kích hoạt' : 'Không sử dụng'}
          </div>
        )
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          return (
            <EyeIcon
              size={20}
              className="cursor-pointer"
              onClick={() => handleShowCategoryDrawer(row.original)}
            />
          )
        },
        size: 20
      }
    ],
    [typeLabel]
  )

  const getParentCategory = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getCategories(
        qs.stringify({
          filters: {
            $and: [
              { type: { $eq: type } },
              { parent: { $null: true } },
              { isSystem: { $eq: true } }
            ]
          },
          pagination: {
            start: 0,
            limit: 1
          }
        })
      )
      if (res) {
        setParentCategory(res.data[0])
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách danh mục cha')
    } finally {
      setLoading(false)
    }
  }, [showError, type])

  const searchCategories = useDebouncedCallback(async () => {
    setLoading(true)
    try {
      const filters = []
      filters.push({ type: { $eq: type } })
      filters.push({ parent: { $notNull: true } })
      filters.push({ isSystem: { $eq: true } })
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
        pagination: {
          page: page,
          pageSize: docsPerPage
        },
        populate: ['folder']
      })
      const res = await getCategories(query)
      if (res) {
        setCategories(res.data)
        setTotalDocs(res.meta.pagination.total)
        setTotalPage(res.meta.pagination.pageCount)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách danh mục')
    } finally {
      setLoading(false)
    }
  }, 500)

  const handleAddNew = async (formAddData: CategoryAddBody) => {
    setLoading(true)
    try {
      const query = {
        data: {
          ...formAddData,
          type: type,
          parent: parentCategory?.id,
          isSystem: true
        }
      }
      const res = await addCategory(query)
      clear()
      await searchCategories()
      showSuccess('Thành công', 'Thêm mới thành công')
      return res
    } catch (error) {
      console.error(error)
      showError('Lỗi', get(error, 'message', 'Lỗi khi thêm mới'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!parentCategory) {
      getParentCategory()
    }
    searchCategories()
  }, [
    searchKey,
    page,
    docsPerPage,
    searchCategories,
    parentCategory,
    getParentCategory
  ])

  return {
    loading,
    setLoading,
    drawer,
    setDrawer,
    typeLabel,
    columns,
    category,
    categories,
    searchKey,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    showAddNewModal,
    setSearchKey,
    setPage,
    setDocsPerPage,
    handleAddNew,
    setShowAddNewModal,
    clear,
    searchCategories
  }
}
