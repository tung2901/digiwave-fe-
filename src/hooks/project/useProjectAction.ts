import { createProject, deleteProject } from '@/request/project/project'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useState } from 'react'
import { useProject } from './useProject'
import { get } from 'lodash'

export const useProjectActions = () => {
  const [dialogState, setDialogState] = useState({
    createProject: false
  })

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const [loading, setLoading] = useState(false)

  const clearAllModals = () => {
    setDialogState({
      createProject: false
    })
  }

  const handleCreateProject = async (data: any) => {
    setLoading(true)
    try {
      await createProject(data)
      showSuccess('Thành công', 'Tạo dự án mới thành công!')
      setDialogState({ ...dialogState, createProject: false })
      return true
    } catch (error) {
      console.error(error)
      showError('Lỗi', get(error, 'message', 'Không thể tạo dự án mới!'))
      return false
    } finally {
      setLoading(false)
    }
  }

  const handleToggleCreateProject = () => {
    setDialogState({
      ...dialogState,
      createProject: !dialogState.createProject
    })
  }

  const handleDeleteProject = async (projectId: number) => {
    setLoading(true)
    try {
      await deleteProject(projectId)
      showSuccess('Thành công', 'Xóa dự án thành công!')
    } catch (error) {
      showError('Lỗi', 'Không thể xóa dự án!')
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    setDialogState,
    dialogState,
    clearAllModals,
    handleCreateProject,
    handleToggleCreateProject,
    handleDeleteProject
  }
}
