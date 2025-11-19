import { Plus, X } from 'lucide-react'
import React, { useState } from 'react'
import { Button } from '../common/Button'
import { Divider } from '../common/Divider'
import { TextArea } from '../common/TextArea'
import { CategoryAddBody, CategoryForm } from '@/types/category'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { categorySchema } from '@/validation/category'
import { Input } from '../common/Input'
import { Switch } from '../ui/switch'

type Props = {
  type: string
  typeLabel: string
  show: boolean
  onClose?: () => void
  onAdd?: (formAddData: CategoryAddBody) => Promise<void>
  loading: boolean
}

export const AddModal = ({
  type,
  typeLabel,
  show,
  onClose,
  onAdd,
  loading
}: Props) => {
  const [formAddData, setFormAddData] = useState<CategoryAddBody>({
    code: '',
    name: '',
    description: '',
    isActive: false,
    type: type
  })

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    watch
  } = useForm<CategoryForm>({
    mode: 'onSubmit',
    resolver: zodResolver(categorySchema)
  })
  const isActiveCategory = watch('isActive')

  const handleChangeBody = (key: string, value: string) => {
    setFormAddData((prevState) => ({
      ...prevState,
      [key]: value
    }))
  }

  const handleToggleIsActive = () => {
    setFormAddData((prevState) => ({
      ...prevState,
      isActive: !prevState.isActive
    }))
  }

  const handleClose = () => {
    onClose?.()
    setFormAddData({
      code: '',
      name: '',
      description: '',
      isActive: false,
      type: type
    })
    reset({
      code: '',
      name: '',
      description: '',
      isActive: false,
      type: type
    })
  }

  const handleAdd = async (formAddData: any) => {
    await onAdd?.(formAddData)
    handleClose()
  }

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto flex flex-col bg-white w-[408px] rounded-none p-0">
          <div className="flex items-center justify-between py-4 px-6 w-full">
            <div className="text-lg font-semibold">Thêm mới</div>
            <button onClick={handleClose} disabled={loading}>
              <X size={20} />
            </button>
          </div>
          <Divider />

          <div className="mb-4">
            <form className="px-6 py-4 flex flex-col gap-y-4">
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  <div className="text-black text-sm font-medium">
                    Kích hoạt
                  </div>
                  <div className="text-red-500">*</div>
                </div>
                <div className="flex items-center gap-x-1 text-sm font-normal">
                  <div
                    className={
                      isActiveCategory ? 'text-gray-50' : 'text-gray-100'
                    }
                  >
                    Tắt
                  </div>
                  <Controller
                    name="isActive"
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      // <Switch
                      //   value={value}
                      //   onChange={onChange}
                      //   inputProps={{ 'aria-label': 'controlled' }}
                      //   style={{ color: '#5A69CC' }}
                      // />
                      <Switch
                        checked={value}
                        onCheckedChange={onChange}
                        color='#5A69CC'
                        aria-readonly
                        className='mx-2 h-5'
                      />
                    )}
                  />

                  <div
                    className={
                      !isActiveCategory ? 'text-gray-50' : 'text-gray-100'
                    }
                  >
                    Bật
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">
                    Mã {typeLabel}
                  </div>
                  <div className="text-red-500">*</div>
                </div>
                <Controller
                  name="code"
                  control={control}
                  render={({ field: { value, onChange, disabled } }) => (
                    <Input
                      type="text"
                      value={value}
                      onChange={onChange}
                      placeholder={`Nhập mã ${typeLabel}`}
                      customClassNames="w-full"
                      customInputClassNames="text-sm"
                      error={errors.code?.message}
                      hiddenValidate={disabled}
                      clearable
                    />
                  )}
                />
                {/* onChange={(value: string) => handleChangeBody('code', value)} */}
              </div>
              <div className="flex flex-col gap-2 my-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">
                    Tên {typeLabel}
                  </div>
                  <div className="text-red-500">*</div>
                </div>
                <Controller
                  name="name"
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Input
                      type="text"
                      value={value}
                      placeholder={`Nhập tên ${typeLabel}`}
                      onChange={onChange}
                      customClassNames="w-full"
                      customInputClassNames="text-sm"
                      error={errors.name?.message}
                    />
                  )}
                />
              </div>

              <div className="flex flex-col gap-2">
                <div className="font-medium text-sm text-black">Mô tả</div>
                <Controller
                  name="description"
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <TextArea
                      value={value}
                      placeholder="Nhập mô tả"
                      onChange={onChange}
                      name="description"
                    />
                  )}
                />
              </div>
            </form>
          </div>
          <Divider />
          <div className="flex justify-between p-6">
            <Button
              onClick={handleClose}
              size="small"
              outlined
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
              disabled={loading}
            >
              Huỷ
            </Button>
            <Button
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
              onClick={handleSubmit(handleAdd)}
              loading={loading}
            >
              <Plus width={20} height={20} color="#fff" />
              <span className="text-sm text-gray-0 font-medium">Thêm mới</span>
            </Button>
          </div>
        </div>
      </div>
    )
  )
}
