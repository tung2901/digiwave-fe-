import { useSnackBarStore } from '@/store/snackBarStore'
import { ColumnDef } from '@tanstack/react-table'
import { useCallback, useEffect, useMemo, useState } from 'react'
import qs from 'qs'
import { SquarePen } from 'lucide-react'
import { useScanStore } from '@/store/scan/scanStore'
import {
  createFormFile,
  deleteFormFile,
  getFormFields,
  getFormFiles,
  updateFormFile,
  updateFormFileData
} from '@/request/project/form-config/form'
import { FormField, FormFile } from '@/types/form'
import { set } from 'lodash'
import { useDebouncedCallback } from 'use-debounce'
import { FORM_FIELD_TYPE } from '@/const/formField'

export const useFormFile = () => {
  const [formFiles, setFormFiles] = useState<FormFile[]>([])
  const [formFields, setFormFields] = useState<FormField[]>([])
  const [currentForm, setCurrentForm] = useState<FormFile>()
  const [loading, setLoading] = useState(false)
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(10)
  const [drawer, setDrawer] = useScanStore((state) => [
    state.drawer,
    state.setDrawer
  ])
  const [searchKey, setSearchKey] = useState('')

  const fetchFormFiles = useDebouncedCallback(async () => {
    setLoading(true)
    const filters: any = [
      {
        isSystem: true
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
      filters: { $and: filters },
      populate: {
        configures: {
          populate: ['field', 'file']
        }
      }
    })
    try {
      const res = await getFormFiles(query)
      setFormFiles(res.data)
      setTotalDocs(res.meta.pagination.total)
    } catch (error) {
      console.log('Unexpected Error')
      showError('Lỗi', 'Lỗi khi lấy danh sách form file')
    } finally {
      setLoading(false)
    }
  }, 500)

  const fetchFormFields = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getFormFields()
      setFormFields(res.data)
    } catch (error) {
      console.log('Unexpected Error')
      showError('Lỗi', 'Lỗi khi lấy danh sách form field')
    } finally {
      setLoading(false)
    }
  }, [showError])

  const handleAddForm = useCallback(() => {
    setCurrentForm(undefined)
    setDrawer(true)
  }, [setDrawer])

  const handleEditForm = useCallback(
    (form: FormFile) => () => {
      setCurrentForm(form)
      setDrawer(true)
    },
    [setDrawer]
  )

  const handleSubmit = async (formFile: FormFile) => {
    setLoading(true)
    try {
      if (!formFile) {
        showError('Lỗi', 'Vui lòng kiểm tra lại dữ liệu ')
        return
      }
      const configures = formFile.configures
      if (configures)
        configures.map((configure) => {
          if (
            configure.field.dataType === FORM_FIELD_TYPE.SELECT ||
            configure.field.dataType === FORM_FIELD_TYPE.RADIO ||
            configure.field.dataType === FORM_FIELD_TYPE.CHECKBOX ||
            configure.field.dataType === FORM_FIELD_TYPE.MULTI_SELECT
          ) {
            if (
              !configure.defaultValue ||
              !Array.isArray(configure.defaultValue)
            ) {
              // do nothing
            } else {
              configure.defaultValue = configure.defaultValue.map(
                (item: any) => ({
                  id: item.id,
                  name: item.name
                })
              )
            }
          }
          return configure
        })
      set(formFile, 'isSystem', true)
      await createFormFile(formFile)
      await fetchFormFiles()
      setCurrentForm(undefined)
      showSuccess('Thành công', 'Tạo biểu mẫu thành công')
      return true
    } catch (error) {
      console.log('Unexpected Error')
      showError('Lỗi', 'Tạo biểu mẫu thất bại')
      return false
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = async (formFile: FormFile) => {
    setLoading(true)
    try {
      if (!formFile || !formFile.id) {
        showError('Lỗi', 'Vui lòng chọn biểu mẫu')
        return
      }
      set(formFile, 'isSystem', true)
      await updateFormFile(formFile.id, formFile)
      await fetchFormFiles()
      setCurrentForm(undefined)
      showSuccess('Thành công', 'Cập nhật biểu mẫu thành công')
      return true
    } catch (error) {
      console.log('Unexpected Error')
      showError('Lỗi', 'Tạo biểu mẫu thất bại')
      return false
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (formFile: FormFile) => {
    setLoading(true)
    try {
      if (!formFile || !formFile.id) {
        showError('Lỗi', 'Vui lòng chọn biểu mẫu')
        return
      }
      // set(formFile, 'isSystem', true)
      await deleteFormFile(formFile.id)
      await fetchFormFiles()
      setCurrentForm(undefined)
      return true
    } catch (error) {
      console.log('Unexpected Error')
      showError('Lỗi', 'Tạo biểu mẫu thất bại')
      return false
    } finally {
      setLoading(false)
    }
  }

  const columns: ColumnDef<FormFile>[] = useMemo(
    () => [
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
        accessorKey: 'inputType',
        header: 'Kiểu mẫu nhập',
        cell: (info: any) => info.getValue()
      },
      {
        id: 'actions',
        header: '',
        size: 88,
        cell: ({ row }) => {
          return (
            <div
              className="w-full items-center cursor-pointer"
              onClick={handleEditForm(row.original)}
            >
              <SquarePen size={16} />
            </div>
          )
        }
      }
    ],
    [handleEditForm]
  )

  useEffect(() => {
    fetchFormFiles()
    fetchFormFields()
  }, [])

  useEffect(() => {
    fetchFormFiles()
  }, [searchKey, fetchFormFiles])

  return {
    searchKey,
    setSearchKey,
    currentForm,
    setCurrentForm,
    formFields,
    loading,
    columns,
    formFiles,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setPage,
    setDocsPerPage,
    drawer,
    setDrawer,
    handleSubmit,
    handleEdit,
    handleAddForm,
    handleDelete
  }
}
