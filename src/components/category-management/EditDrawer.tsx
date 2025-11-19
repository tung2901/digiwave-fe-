import { X } from 'lucide-react'
import React, { useEffect, useMemo, useState } from 'react'
import { Divider } from '../common/Divider'
import { useSnackBarStore } from '@/store/snackBarStore'
import { Category, CategoryUpdateBody } from '@/types/category'
import { deleteCategory, updateCategory } from '@/request/category'
import { InputField } from '../common/InputField'
import { TextArea } from '../common/TextArea'
import { Button } from '../common/Button'
import { get } from 'lodash'
import { Switch } from '../ui/switch'

type Props = {
  type: string
  typeLabel: string
  onClose: () => void
  onUpdate: () => void
  category: Category
}

export const EditDrawer = ({
  onClose,
  onUpdate,
  category,
  type,
  typeLabel
}: Props) => {
  const [loading, setLoading] = useState(false)
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])
  const [isEditing, setIsEditing] = useState(false)

  // const [formData, setFormData] = useState<CategoryUpdateBody>({
  //   code: category?.code || '',
  //   name: category?.name || '',
  //   description: category?.description || '',
  //   isActive: category.isActive
  // })
  const [formData, setFormData] = useState<CategoryUpdateBody>({
    code: '',
    name: '',
    description: '',
    isActive: false
  })

  const handleChangeBody = (key: string, value: string) => {
    setFormData((prevState) => ({
      ...prevState,
      [key]: value
    }))
  }

  const handleToggleIsActive = () => {
    setFormData((prevState) => ({
      ...prevState,
      isActive: !prevState.isActive
    }))
  }

  const toggleEditMode = (isEditing: boolean) => {
    setIsEditing(isEditing)
  }

  const handleOnClose = () => {
    onClose?.()
    setIsEditing(false)
  }

  const handleUpdate = async () => {
    setLoading(true)
    try {
      //TODO: Validate form
      const query = {
        data: formData
      }
      const res = await updateCategory(category.id, query)
      await onUpdate()
      showSuccess('Thành công', 'Cập nhật thành công!')
      handleOnClose()
    } catch (error) {
      console.error(error)
      showError('Lỗi', get(error, 'message', 'Lỗi khi cập nhật'))
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    setLoading(true)
    try {
      const res = await deleteCategory(category.id)
      showSuccess('Thành công', 'Xoá thành công!')
      handleOnClose()
      await onUpdate()
    } catch (error) {
      showError('Xoá không thành công', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setFormData({
      code: category?.code || '',
      name: category?.name || '',
      description: category?.description || '',
      isActive: category.isActive
    })
  }, [category])

  const content = useMemo(() => (
    <div className="p-5 grow">
      <div className="flex justify-between items-center">
        <div className="text-black text-sm font-medium">
          Hiển thị trong danh mục
        </div>
        <div className="flex items-center gap-x-1 text-sm font-normal">
          <div
            className={!formData.isActive ? 'text-gray-100' : 'text-gray-50'}
          >
            Tắt
          </div>
          {/* <Switch
            value={formData.isActive}
            onChange={handleToggleIsActive}
            inputProps={{ 'aria-label': 'controlled' }}
            style={{ color: '#5A69CC' }}
            disabled={!isEditing}
          /> */}
          <Switch
            checked={formData.isActive}
            onCheckedChange={handleToggleIsActive}
            disabled={!isEditing}
            color='#5A69CC'
            aria-readonly
            className='mx-2 h-5'
          />
          <div
            className={formData.isActive ? 'text-gray-100' : 'text-gray-50'}
          >
            Bật
          </div>
        </div>
      </div>
      <div className="text-sm font-medium text-black mt-5 mb-2">
        Mã {typeLabel}
      </div>
      <InputField
        value={formData.code}
        placeholder={`Nhập mã ${typeLabel}`}
        onChange={(value: string) => handleChangeBody('code', value)}
        name="code"
        disabled={!isEditing}
      />
      <div className="text-sm font-medium text-black mt-5 mb-2">
        Tên {typeLabel}
      </div>
      <InputField
        value={formData.name}
        placeholder={`Nhập tên ${typeLabel}`}
        onChange={(value: string) => handleChangeBody('name', value)}
        name="name"
        disabled={!isEditing}
      />
      <div className="text-sm font-medium text-black mt-5 mb-2">Mô tả</div>
      <TextArea
        value={formData.description ?? ''}
        placeholder="Nhập mô tả"
        onChange={(value: string) => handleChangeBody('description', value)}
        name="description"
        rows={6}
        disabled={!isEditing}
      />
    </div>
  ), [formData, isEditing, typeLabel, handleToggleIsActive, handleChangeBody])

  return (
    <div className="grow flex flex-col bg-white">
      <div className="p-5">
        <div className="flex items-center">
          <div className="grow text-xl font-medium">Thông tin chi tiết</div>
          <X
            size={16}
            strokeWidth={3}
            onClick={handleOnClose}
            className="cursor-pointer"
          />
        </div>
      </div>
      <Divider />
      {
        content
      }
      <Divider />
      <div className="flex justify-between p-4">
        {!isEditing ? (
          <Button outlined onClick={handleOnClose}>
            Thoát
          </Button>
        ) : (
          <Button outlined onClick={() => toggleEditMode(false)}>
            Quay lại
          </Button>
        )}
        <div className="flex justify-end gap-2">
          {!isEditing && (
            <Button
              backgroundColor="#D93E2D"
              textColor="white"
              onClick={handleDelete}
            >
              Xoá
            </Button>
          )}
          {!isEditing ? (
            <Button
              backgroundColor="#5A69CC"
              textColor="white"
              onClick={() => toggleEditMode(true)}
            >
              Cập nhật
            </Button>
          ) : (
            <Button
              backgroundColor="#5A69CC"
              textColor="white"
              onClick={handleUpdate}
            >
              Lưu Cập nhật
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
