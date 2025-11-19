import { useSnackBarStore } from '@/store/snackBarStore'
import { ColumnDef } from '@tanstack/react-table'
import { useCallback, useEffect, useMemo, useState } from 'react'
import qs from 'qs'
import { SquarePen } from 'lucide-react'
import { useScanStore } from '@/store/scan/scanStore'
import {
  createFormFile,
  deleteFormFile,
  downloadExcelFile,
  getFormFields,
  getFormFiles,
  updateFormFile
} from '@/request/project/form-config/form'
import { FormField, FormFile } from '@/types/form'
import { useDebouncedCallback } from 'use-debounce'
import { localStorageHelper } from '@/util/local-storage'
import { get, set } from 'lodash'
import { updateProject } from '@/request/project/project'
import { useProject } from '../project/useProject'
import { useProjectStore } from '@/store/projectStore'
import { DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import { useLoadingStore } from '@/store/loadingStore'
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
  const [searchKey, setSearchKey] = useState('')
  const [systemFormFiles, setSystemFormFiles] = useState<FormFile[]>([])

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE)
  const [showSelectTypeFormModal, setShowSelectTypeFormModal] = useState(false)
  const [showTypeFormModal, setShowTypeFormModal] = useState(false)
  const [drawer, setDrawer] = useScanStore((state) => [
    state.drawer,
    state.setDrawer
  ])
  const { fetchProject } = useProject()
  const currentProject = useProjectStore((state) => state.currentProject)
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])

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
              className="w-full items-center"
              onClick={handleEditForm(row.original)}
            >
              <SquarePen size={16} onClick={() => { }} />
            </div>
          )
        }
      }
    ],
    []
  )

  const fetchFormFiles = useDebouncedCallback(async () => {
    setLoading(true)
    const projectId = localStorageHelper.getItem('projectId') || 1
    const filters: any = [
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
      populate: [
        'configures',
        'configures.field',
        'configures.dataSource',
        'configures.dataSource.entries'
      ]
    })
    try {
      const res = await getFormFiles(query)
      setFormFiles(res.data)
      setTotalDocs(res.meta.pagination.total)
      setTotalPage(res.meta.pagination.pageCount)
    } catch (error) {
      console.log('Unexpected Error')
      showError('Lỗi', 'Lỗi khi lấy danh sách form file')
    } finally {
      setLoading(false)
    }
  }, 500)

  const fetchSystemFormFiles = useCallback(async () => {
    setLoading(true)
    const filters: any = [
      {
        isSystem: true
      }
    ]
    const query = qs.stringify({
      filters: {
        $and: filters
      },
      populate: [
        'configures',
        'configures.field',
        'configures.dataSource',
        'configures.dataSource.entries',
        'projects'
      ]
    })
    try {
      const res = await getFormFiles(query)
      setSystemFormFiles(res.data)
    } catch (error) {
      console.log('Unexpected Error')
      showError('Lỗi', 'Lỗi khi lấy danh sách biểu mẫu chung')
    } finally {
      setLoading(false)
    }
  }, [showError])

  const fetchFormFields = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getFormFields()
      setFormFields(res.data)
    } catch (error) {
      console.log('Unexpected Error')
      showError('Lỗi', 'Lỗi khi lấy danh sách trường dữ liệu')
    } finally {
      setLoading(false)
    }
  }, [showError])

  const handleEditForm = (form: FormFile) => () => {
    setCurrentForm(form)
    setDrawer(true)
  }

  const handleToggleSelectTypeFormModal = () => {
    setShowSelectTypeFormModal((prev) => !prev)
  }
  const handleToggleTypeFormModal = () => {
    setShowTypeFormModal((prev) => !prev)
  }

  const handleToggleSeclectModal = (isNewForm: boolean) => {
    if (isNewForm) {
      handleToggleSelectTypeFormModal()
      setCurrentForm(undefined)
      setDrawer(true)
    } else {
      handleToggleSelectTypeFormModal()
      handleToggleTypeFormModal()
    }
  }

  const handleConfirmTypeForm = async (selectedItems: number[]) => {
    if (!selectedItems || selectedItems.length === 0) {
      showError('Lỗi', 'Vui lòng chọn ít nhất một danh mục')
      return
    }
    try {
      setLoading(true)
      const projectId = localStorageHelper.getItem<number>('projectId') || 1
      await updateProject(projectId, {
        formFiles: Array.from(
          new Set([
            ...get(currentProject, 'formFiles', [])
              .filter((formFile) => !formFile.isSystem)
              .map((formFile) => formFile.id),
            ...selectedItems.map((id) => id)
          ])
        )
      })
      await fetchProject(projectId)
      await fetchSystemFormFiles()
      setShowTypeFormModal(false)
      showSuccess('Thành công', 'Thêm biểu mẫu chung vào dự án thành công')
      await fetchFormFiles()
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi chọn danh mục')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (formData: FormFile) => {
    setLoading(true)
    try {
      if (!formData) {
        return
      }
      const configures = formData.configures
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
      const projectId = localStorageHelper.getItem('projectId') || 1
      set(formData, 'projects', [projectId])
      await createFormFile(formData)
      await fetchFormFiles()
      await fetchProject(currentProject!.id)
      setCurrentForm(undefined)
      showSuccess('Thành công', 'Tạo biểu mẫu thành công')
    } catch (error) {
      console.log('Unexpected Error')
      showError('Lỗi', get(error, 'message', 'Tạo biểu mẫu thất bại'))
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = async (formData: FormFile) => {
    setLoading(true)
    try {
      if (!formData || !formData.id) {
        return
      }
      const configures = formData.configures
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

      await updateFormFile(formData.id, formData)
      await fetchFormFiles()
      await fetchProject(currentProject!.id)
      setCurrentForm(undefined)
      showSuccess('Thành công', 'Cập nhật biểu mẫu thành công')
    } catch (error) {
      console.log('Unexpected Error')
      showError('Lỗi', get(error, 'message', 'Cập nhật biểu mẫu thất bại'))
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

      if (!formFile.isSystem) {
        await deleteFormFile(formFile.id)
      } else {
        const projectId = localStorageHelper.getItem<number>('projectId') || 1
        await updateProject(projectId, {
          ...currentProject,
          formFiles: get(currentProject, 'formFiles', [])
            .filter((file) => file.id !== formFile.id)
            .map((file) => file.id)
        })
        await fetchSystemFormFiles()
      }
      await fetchProject(currentProject!.id)
      await fetchFormFiles()
      setCurrentForm(undefined)
      setDrawer(false)
      showSuccess('Thành công', 'Xoá biểu mẫu thành công')
    } catch (error) {
      console.log('Unexpected Error')
      showError('Lỗi', get(error, 'message', 'Tạo biểu mẫu thất bại'))
    } finally {
      setLoading(false)
    }
  }

  const handleExportExcel = async () => {
    if (!currentProject) {
      showError('Lỗi', 'Chưa chọn dự án')
      return
    }
    try {
      showLoading('Đang xử lý dữ liệu và tải xuống...')
      const res = await downloadExcelFile(currentProject.id)
      handleDownloadFile('Danh sách biểu mẫu.xlsx', res)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải xuống!')
    } finally {
      hideLoading()
    }
  }

  const handleDownloadFile = (name: string, blob: any) => {
    const pdfUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = pdfUrl
    link.download = name // specify the filename
    link.click()
  }

  useEffect(() => {
    fetchFormFiles()
    fetchFormFields()
    fetchSystemFormFiles()
  }, [])

  useEffect(() => {
    fetchFormFiles()
  }, [fetchFormFiles, searchKey, page, docsPerPage])

  return {
    systemFormFiles,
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
    handleConfirmTypeForm,
    showTypeFormModal,
    showSelectTypeFormModal,
    handleExportExcel,
    handleToggleSelectTypeFormModal,
    handleToggleSeclectModal,
    handleToggleTypeFormModal,
    handleSubmit,
    handleEdit,
    handleDelete,
    setSearchKey,
    searchKey
  }
}
