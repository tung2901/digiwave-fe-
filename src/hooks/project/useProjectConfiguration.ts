import { updateProject } from '@/request/project/project-configuration'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useMemo, useState } from 'react'
import { useProject } from './useProject'
import { useProjectStore } from '@/store/projectStore'
import { get } from 'lodash'
import { DEFAULT_DOCS_PER_PAGE } from '@/const/default'

export const useProjectConfiguration = () => {
  const [searchKey, setSearchKey] = useState('')

  const [page, setPage] = useState(1)
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE)

  const { fetchProject } = useProject()
  const currentProject = useProjectStore((state) => state.currentProject)

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const [loading, setLoading] = useState(false)

  const [configurationModalState, setConfigurationModalState] = useState({
    edit: false,
    create: false
  })

  const handleToggleEditConfigurationModal = () => {
    setConfigurationModalState((prev) => ({
      ...prev,
      edit: !prev.edit
    }))
  }

  const handleToggleCreateConfigurationModal = () => {
    setConfigurationModalState((prev) => ({
      ...prev,
      create: !prev.create
    }))
  }

  const handleEditConfiguration = async (id: number, value: string) => {
    try {
      setLoading(true)
      await updateProject(id, { data: { value } })
      await fetchProject(get(currentProject, 'id', 0))
      handleToggleEditConfigurationModal()
      showSuccess('Thành công', 'Cập nhật cấu hình thành công')
    } catch (error) {
      showError('Lỗi', 'Cập nhật cấu hình không thành công')
    } finally {
      setLoading(false)
    }
  }

  const filteredConfiguration = useMemo(() => {
    if (!currentProject || !currentProject.configurations) return []
    return currentProject?.configurations.filter(
      (config) =>
        config.name.includes(searchKey) ||
        config.code.includes(searchKey) ||
        config.value.includes(searchKey)
    )
  }, [currentProject, searchKey])

  const totalPage = useMemo(
    () => Math.ceil(filteredConfiguration.length / docsPerPage),
    [filteredConfiguration.length, docsPerPage]
  )

  return {
    loading,
    page,
    totalPage,
    docsPerPage,
    setPage,
    setDocsPerPage,
    searchKey,
    setSearchKey,
    configurationModalState,
    handleToggleEditConfigurationModal,
    handleToggleCreateConfigurationModal,
    handleEditConfiguration,
    filteredConfiguration
  }
}
