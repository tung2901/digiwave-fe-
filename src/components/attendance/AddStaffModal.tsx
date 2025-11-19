import { Edit2, Plus, X } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { Button } from '../common/Button'
import { Divider } from '../common/Divider'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '../common/Input'
import { staffSchema, taskSchema } from '@/validation/attendance'
import { AttendanceStaff } from '@/types/attendance'
import { UserSelect } from '../scan/reports/UserSelect'
import { Switch } from '../ui/switch'
import { useSnackBarStore } from '@/store/snackBarStore'
import { UserAutocomplete } from '../common/UserAutocomplete'
import { get, set } from 'lodash'

type Props = {
  show: boolean
  onClose?: () => void
  onEdit?: (data: Partial<AttendanceStaff>) => Promise<void>
  onAdd?: (data: Partial<AttendanceStaff>) => Promise<void>
  staff?: AttendanceStaff
  isEdit?: boolean
}

const defaultValue = {
  fullName: '',
  isFulltime: true,
  baseSalary: '',
  projectSalary: '',
  overtimeFactor: '',
  sundayFactor: ''
}

export const AddStaffModal = ({
  show,
  onClose,
  onAdd,
  onEdit,
  staff,
  isEdit = false
}: Props) => {
  const [formAddData, setFormAddData] = useState<Partial<AttendanceStaff>>(
    staff ?? defaultValue
  )
  const [userAccountId, setUserAccountId] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const showError = useSnackBarStore((state) => state.error)

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset
  } = useForm<AttendanceStaff>({
    mode: 'onSubmit',
    resolver: zodResolver(staffSchema)
  })

  const handleClose = () => {
    onClose?.()
    setFormAddData(defaultValue)
    reset(defaultValue)
  }

  const handleAdd = async (formAddData: any) => {
    setLoading(true)
    try {
      if (userAccountId) set(formAddData, 'linkedAccount', userAccountId)
      await onAdd?.(formAddData)
      reset(defaultValue)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Có lỗi xảy ra khi thêm nhân viên')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = async (formEditData: any) => {
    setLoading(true)
    try {
      if (userAccountId) set(formEditData, 'linkedAccount', userAccountId)
      await onEdit?.(formEditData)
      reset(defaultValue)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Có lỗi xảy ra khi sửa nhân viên')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (show && isEdit && staff) {
      reset(staff)
      const userId = get(staff, 'linkedAccount.id')
      if (userId) setUserAccountId(userId.toString())
    } else if (show && !isEdit) {
      reset(defaultValue)
      setUserAccountId('')
    }
  }, [show, isEdit, staff, reset])

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto flex flex-col bg-white w-[408px] rounded-none p-0">
          <div className="flex items-center justify-between py-4 px-6 w-full">
            <div className="text-lg font-semibold">
              {isEdit ? 'Sửa' : 'Thêm mới'}
            </div>
            <button onClick={handleClose} disabled={loading}>
              <X size={20} />
            </button>
          </div>
          <Divider />

          <div className="mb-4">
            <form className="px-6 py-4 flex flex-col gap-y-4">
              <div className="flex flex-col gap-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">
                    Họ và tên
                  </div>
                  <div className="text-red-500">*</div>
                </div>
                <Controller
                  name="fullName"
                  control={control}
                  render={({ field: { value, onChange, disabled } }) => (
                    <Input
                      type="text"
                      value={value}
                      onChange={onChange}
                      placeholder="Nhập dữ liệu"
                      customClassNames="w-full"
                      customInputClassNames="text-sm"
                      error={errors.fullName?.message}
                      hiddenValidate={disabled}
                      clearable
                    />
                  )}
                />
                {/* onChange={(value: string) => handleChangeBody('code', value)} */}
              </div>
              <div className="flex gap-2 mt-2 items-center justify-between">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">
                    Có phải Nhân viên DHT?
                  </div>
                  <div className="text-red-500">*</div>
                </div>
                <Controller
                  name="isFulltime"
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch checked={value} onCheckedChange={onChange} />
                  )}
                />
              </div>

              <div className="flex flex-col gap-2 mb-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">
                    Mức lương cơ bản 8h
                  </div>
                </div>
                <Controller
                  name="baseSalary"
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Input
                      type="number"
                      value={value}
                      placeholder="Nhập dữ liệu"
                      onChange={onChange}
                      customClassNames="w-full"
                      customInputClassNames="text-sm"
                    />
                  )}
                />
              </div>

              <div className="flex flex-col gap-2 my-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">
                    Mức lương dự án 8h
                  </div>
                </div>
                <Controller
                  name="projectSalary"
                  control={control}
                  render={({ field: { value, onChange, disabled } }) => (
                    <Input
                      type="text"
                      value={value}
                      onChange={onChange}
                      placeholder="Nhập dữ liệu"
                      customClassNames="w-full"
                      customInputClassNames="text-sm"
                      error={errors.projectSalary?.message}
                      hiddenValidate={disabled}
                      clearable
                    />
                  )}
                />
              </div>

              <div className="flex flex-col gap-2 my-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">
                    Hệ số lương tăng ca
                  </div>
                  <div className="text-red-500">*</div>
                </div>
                <Controller
                  name="overtimeFactor"
                  control={control}
                  render={({ field: { value, onChange, disabled } }) => (
                    <Input
                      type="text"
                      value={value}
                      onChange={onChange}
                      placeholder="Ví dụ: 1.15 cho 115% lương"
                      customClassNames="w-full"
                      customInputClassNames="text-sm"
                      error={errors.overtimeFactor?.message}
                      hiddenValidate={disabled}
                      clearable
                    />
                  )}
                />
              </div>

              <div className="flex flex-col gap-2 my-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">
                    Hệ số lương chủ nhật
                  </div>
                  <div className="text-red-500">*</div>
                </div>
                <Controller
                  name="sundayFactor"
                  control={control}
                  render={({ field: { value, onChange, disabled } }) => (
                    <Input
                      type="text"
                      value={value}
                      onChange={onChange}
                      placeholder="Ví dụ: 1.2 cho 120% lương"
                      customClassNames="w-full"
                      customInputClassNames="text-sm"
                      error={errors.sundayFactor?.message}
                      hiddenValidate={disabled}
                      clearable
                    />
                  )}
                />
              </div>

              <div className="flex flex-col gap-2 my-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">
                    Tài khoản liên kết (nếu có)
                  </div>
                </div>
                <UserAutocomplete
                  currentValue={userAccountId}
                  onChange={(value) => setUserAccountId(value ?? '')}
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
              onClick={handleSubmit(isEdit ? handleEdit : handleAdd)}
              loading={loading}
            >
              <div className="flex items-center gap-x-1.5">
                {isEdit ? (
                  <Edit2 size={16} color="#fff" />
                ) : (
                  <Plus size={16} color="#fff" />
                )}
                <span className="text-sm text-gray-0 font-medium">
                  {isEdit ? 'Chỉnh sửa' : 'Thêm mới'}
                </span>
              </div>
            </Button>
          </div>
        </div>
      </div>
    )
  )
}
