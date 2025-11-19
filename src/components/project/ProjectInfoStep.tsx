import React from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { Input } from '../common/Input'
import DatePicker from 'react-date-picker'
import 'react-date-picker/dist/DatePicker.css'
import 'react-calendar/dist/Calendar.css'
import { CalendarDays } from 'lucide-react'
import moment from 'moment'
import { ProjectForm } from '@/types/project'

export const ProjectInfoStep = () => {
  const { control, trigger, register } = useFormContext<ProjectForm>()

  return (
    <>
      <div className="flex flex-wrap gap-x-4">
        <div className="flex flex-col w-full grow basis-1">
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Mã <span className="text-red-500">*</span>
          </div>
          <Controller
            name="projectInfoSchema.code"
            control={control}
            render={({ field: { value, onChange }, fieldState }) => (
              <Input
                type="text"
                value={value}
                onChange={onChange}
                placeholder="Nhập thông tin"
                customClassNames="w-full"
                customInputClassNames="text-sm"
                error={fieldState && fieldState.error?.message}
                clearable
              />
            )}
          />
        </div>

        <div className="flex flex-col w-full grow basis-1">
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Tên dự án <span className="text-red-500">*</span>
          </div>
          <Controller
            name="projectInfoSchema.name"
            control={control}
            render={({ field: { value, onChange }, fieldState }) => (
              <Input
                type="text"
                value={value}
                onChange={onChange}
                placeholder="Nhập thông tin"
                customClassNames="w-full"
                customInputClassNames="text-sm"
                error={fieldState && fieldState.error?.message}
                clearable
              />
            )}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mt-4">
        <div className="flex flex-col w-full grow basis-1">
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Tên đơn vị <span className="text-red-500">*</span>
          </div>
          <Controller
            name="projectInfoSchema.division"
            control={control}
            render={({ field: { value, onChange }, fieldState }) => (
              <Input
                type="text"
                value={value}
                onChange={onChange}
                placeholder="Nhập thông tin"
                customClassNames="w-full"
                customInputClassNames="text-sm"
                error={fieldState && fieldState.error?.message}
                clearable
              />
            )}
          />
        </div>

        <div className="flex flex-col w-full basis-1 grow">
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Key <span className="text-red-500">*</span>
          </div>
          <Controller
            name="projectInfoSchema.key"
            control={control}
            render={({ field: { value, onChange }, fieldState }) => (
              <Input
                type="text"
                value={value}
                onChange={onChange}
                placeholder="Nhập thông tin"
                customClassNames="w-full"
                customInputClassNames="text-sm"
                error={fieldState && fieldState.error?.message}
                clearable
              />
            )}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mt-4">
        <div className="flex flex-col w-full grow basis-1">
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Thời gian bắt đầu
          </div>
          <Controller
            name="projectInfoSchema.startTime"
            control={control}
            render={({ field: { value, onChange } }) => (
              <DatePicker
                onChange={onChange}
                value={value ? value.toISOString() : moment.utc().toISOString()}
                format="dd/MM/yyyy"
                openCalendarOnFocus={false}
                calendarIcon={<CalendarDays size={20} />}
                clearIcon={null}
              />
            )}
          />
        </div>

        <div className="flex flex-col w-full grow basis-1">
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Thời gian kết thúc
          </div>
          <Controller
            name="projectInfoSchema.endTime"
            control={control}
            render={({ field: { value, onChange } }) => (
              <DatePicker
                onChange={onChange}
                value={value ? value.toISOString() : moment.utc().toISOString()}
                format="dd/MM/yyyy"
                openCalendarOnFocus={false}
                calendarIcon={<CalendarDays size={20} />}
                clearIcon={null}
              />
            )}
          />
        </div>
      </div>
    </>
  )
}
