import { CalendarDays, Edit2, Plus, X } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { Button } from '../common/Button'
import { Divider } from '../common/Divider'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '../common/Input'
import { staffCostSchema } from '@/validation/attendance'
import { StaffCost, StaffCostForm, StaffCostType } from '@/types/attendance'
import { Switch } from '../ui/switch'
import { useSnackBarStore } from '@/store/snackBarStore'
import { StaffAutocomplete } from './StaffAutocomplete'
import { get } from 'lodash'
import { TextArea } from '../common/TextArea'
import 'react-date-picker/dist/DatePicker.css'
import 'react-calendar/dist/Calendar.css'
import DatePicker from 'react-date-picker'
import moment from 'moment'

type Props = {
  show: boolean
  onClose?: () => void
  onEdit?: (data: StaffCostForm) => Promise<void>
  onAdd?: (data: StaffCostForm) => Promise<void>
  staffCost?: StaffCost
  isEdit?: boolean
}

const defaultValue = {
  staff: null,
  isAdd: true,
  amount: '0',
  description: '',
  date: moment.utc().toISOString()
}

export const AddCostModal = ({
  show,
  onClose,
  onAdd,
  onEdit,
  staffCost,
  isEdit = false
}: Props) => {
  // const [formAddData, setFormAddData] = useState<StaffCostForm>(defaultValue)
  const [currentStaff, setCurrentStaff] = useState('')
  const [loading, setLoading] = useState(false)

  const showError = useSnackBarStore((state) => state.error)

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset
  } = useForm<StaffCostForm>({
    mode: 'onSubmit',
    resolver: zodResolver(staffCostSchema)
  })
  const handleClose = () => {
    onClose?.()
    reset(defaultValue)
  }

  const handleAdd = async (formAddData: any) => {
    setLoading(true)
    try {
      await onAdd?.(formAddData)
      reset(defaultValue)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Có lỗi xảy ra khi thêm chi phí')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = async (formEditData: any) => {
    setLoading(true)
    try {
      await onEdit?.(formEditData)
      reset(defaultValue)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Có lỗi xảy ra khi sửa chi phí')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (show && isEdit && staffCost) {
      const staff = get(staffCost, 'staffRecord.staff', null)
      const date = get(
        staffCost,
        'staffRecord.attendanceStaff.date',
        moment().format('YYYY-MM-DD')
      )
      const isAdd =
        get(staffCost, 'type', StaffCostType.Add) === StaffCostType.Add
      const defaultCost = {
        staff: staff,
        isAdd,
        amount: staffCost.amount.toString(),
        description: staffCost.description,
        date: moment.utc(date, 'YYYY-MM-DD').toISOString()
      }
      reset(defaultCost, { keepDirtyValues: true })
    } else if (show && !isEdit) {
      reset(defaultValue)
    }
  }, [show, isEdit, staffCost, reset])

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
              <div className="flex flex-col gap-2 mb-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">
                    Loại chi phí
                  </div>
                </div>
                <Controller
                  name="isAdd"
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <div className="flex gap-x-2 items-center text-sm">
                      <div>Phát sinh giảm</div>
                      <Switch checked={value} onCheckedChange={onChange} />
                      <div>Phát sinh tăng</div>
                    </div>
                  )}
                />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">
                    Ngày phát sinh
                  </div>
                  <div className="text-red-500">*</div>
                </div>
                <Controller
                  name="date"
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <DatePicker
                      onChange={(date) => {
                        onChange(
                          date instanceof Date ? moment(date).toISOString() : ''
                        )
                      }}
                      value={value}
                      format="dd/MM/yyyy"
                      openCalendarOnFocus={false}
                      calendarIcon={<CalendarDays size={20} />}
                      clearIcon={null}
                    />
                  )}
                />
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">Nhân sự</div>
                  <div className="text-red-500">*</div>
                </div>
                <Controller
                  name="staff"
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <StaffAutocomplete
                      currentValue={value ? get(value, 'id', 0).toString() : ''}
                      onChange={onChange}
                    />
                  )}
                />
              </div>

              <div className="flex flex-col gap-2 mb-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">Số tiền</div>
                  <div className="text-red-500">*</div>
                </div>
                <Controller
                  name="amount"
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Input
                      type="number"
                      value={value}
                      placeholder="Nhập dữ liệu"
                      onChange={onChange}
                      customClassNames="w-full"
                      customInputClassNames="text-sm"
                      error={errors.amount?.message}
                    />
                  )}
                />
              </div>

              <div className="flex flex-col gap-2 my-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">Mô tả</div>
                  <div className="text-red-500">*</div>
                </div>
                <Controller
                  name="description"
                  control={control}
                  render={({ field: { value, onChange, disabled } }) => (
                    <TextArea
                      value={value}
                      placeholder="Nhập dữ liệu"
                      onChange={onChange}
                      name="description"
                      error={errors.description?.message}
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
