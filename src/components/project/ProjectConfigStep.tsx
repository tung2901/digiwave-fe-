import React from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { Input } from '../common/Input'
import {
  MAX_INPUT_VERIFICATION_ATTEMPTS,
  MAX_NUMBER_HOURS_RECALL_INPUT_FILES,
  MAX_NUMBER_RECEIVED_FILES_INPUT_DATA,
  MAX_NUMBER_RECEIVED_FILES_SCAN_VERIFICATION,
  MAX_NUMBER_RECEIVED_FILES_VERIFICATION_INPUT_DATA,
  MAX_SCAN_VERIFICATION_ATTEMPTS
} from '@/validation/project'
import { Switch } from '../ui/switch'
import { ProjectForm } from '@/types/project'

export const ProjectConfigStep = () => {
  const { control, trigger, register } = useFormContext<ProjectForm>()

  return (
    <>
      <div className="w-full">
        <div className="flex gap-4 items-center">
          <div>Dự án hành chính</div>
          <Controller
            name="projectConfigSchema.isAdministrativeProject"
            control={control}
            render={({ field: { value, onChange } }) => (
              <Switch checked={value} onCheckedChange={onChange} />
            )}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-4 mt-4">
        <div className="flex flex-col w-full grow basis-1">
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Số lần kiểm tra scan <span className="text-red-500">*</span>
          </div>
          <Controller
            name="projectConfigSchema.numberCheckScan"
            control={control}
            render={({ field: { value, onChange }, fieldState }) => (
              <Input
                type="number"
                value={value}
                onChange={onChange}
                placeholder="Nhập thông tin"
                customClassNames="w-full"
                customInputClassNames="text-sm"
                error={fieldState && fieldState.error?.message}
                max={MAX_SCAN_VERIFICATION_ATTEMPTS}
                min={0}
                clearable
              />
            )}
          />
        </div>

        <div className="flex flex-col w-full grow basis-1">
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Số lần kiểm tra nhập liệu <span className="text-red-500">*</span>
          </div>
          <Controller
            name="projectConfigSchema.numberCheckInputData"
            control={control}
            render={({ field: { value, onChange }, fieldState }) => (
              <Input
                type="number"
                value={value}
                onChange={onChange}
                placeholder="Nhập thông tin"
                customClassNames="w-full"
                customInputClassNames="text-sm"
                error={fieldState && fieldState.error?.message}
                max={MAX_INPUT_VERIFICATION_ATTEMPTS}
                min={0}
                clearable
              />
            )}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-4 mt-4">
        <div className="flex flex-col w-full grow basis-1">
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Số file scan tối đa được nhận kiểm duyệt 1 lần{' '}
            <span className="text-red-500">*</span>
          </div>
          <Controller
            name="projectConfigSchema.maxNumberReceivedScanVerification"
            control={control}
            render={({ field: { value, onChange }, fieldState }) => (
              <Input
                type="number"
                value={value}
                onChange={onChange}
                placeholder="Nhập thông tin"
                customClassNames="w-full"
                customInputClassNames="text-sm"
                error={fieldState && fieldState.error?.message}
                max={MAX_NUMBER_RECEIVED_FILES_SCAN_VERIFICATION}
                min={0}
                clearable
              />
            )}
          />
        </div>

        <div className="flex flex-col w-full grow basis-1">
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Số file nhập liệu tối đa được nhận kiểm duyệt 1 lần{' '}
            <span className="text-red-500">*</span>
          </div>
          <Controller
            name="projectConfigSchema.maxNumberReceivedInputDataVerification"
            control={control}
            render={({ field: { value, onChange }, fieldState }) => (
              <Input
                type="number"
                value={value}
                onChange={onChange}
                placeholder="Nhập thông tin"
                customClassNames="w-full"
                customInputClassNames="text-sm"
                error={fieldState && fieldState.error?.message}
                max={MAX_NUMBER_RECEIVED_FILES_VERIFICATION_INPUT_DATA}
                min={0}
                clearable
              />
            )}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mt-4">
        <div className="flex flex-col w-full grow basis-1">
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Số lượng file nhập liệu tối đa được nhận{' '}
            <span className="text-red-500">*</span>
          </div>
          <Controller
            name="projectConfigSchema.maxNumberReceivedInputData"
            control={control}
            render={({ field: { value, onChange }, fieldState }) => (
              <Input
                type="number"
                value={value}
                onChange={onChange}
                placeholder="Nhập thông tin"
                customClassNames="w-full"
                customInputClassNames="text-sm"
                error={fieldState && fieldState.error?.message}
                max={MAX_NUMBER_RECEIVED_FILES_INPUT_DATA}
                min={0}
                clearable
              />
            )}
          />
        </div>
        <div className="flex flex-col w-full grow basis-1">
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Thời gian thu hồi files nhập liệu (h){' '}
            <span className="text-red-500">*</span>
          </div>
          <Controller
            name="projectConfigSchema.numberHoursRecallInputFiles"
            control={control}
            render={({ field: { value, onChange }, fieldState }) => (
              <Input
                type="number"
                value={value}
                onChange={onChange}
                placeholder="Nhập thông tin"
                customClassNames="w-full"
                customInputClassNames="text-sm"
                error={fieldState && fieldState.error?.message}
                max={MAX_NUMBER_HOURS_RECALL_INPUT_FILES}
                min={0}
                clearable
              />
            )}
          />
        </div>
        <div className="flex flex-wrap gap-4 mt-2 w-full">
          <div className="flex flex-col w-full grow basis-1">
            <div className="text-sm text-gray-70 font-medium text-start">
              Khối lượng scan theo Hợp đồng
              <span className="text-red-500">*</span>
            </div>
            <div className="text-gray-70 text-xs mb-2 mt-0.5">(trang A4)</div>
            <Controller
              name="projectConfigSchema.scanAmountOnContract"
              control={control}
              render={({ field: { value, onChange }, fieldState }) => (
                <Input
                  type="number"
                  value={value}
                  onChange={onChange}
                  placeholder="Nhập thông tin"
                  customClassNames="w-full"
                  customInputClassNames="text-sm"
                  error={fieldState && fieldState.error?.message}
                  min={0}
                  clearable
                />
              )}
            />
          </div>
          <div className="flex flex-col w-full grow basis-1">
            <div className="text-sm text-gray-70 font-medium text-start">
              Khối lượng trường nhập theo Hợp đồng{' '}
              <span className="text-red-500">*</span>
            </div>
            <div className="text-gray-70 text-xs mb-2 mt-0.5">
              (trường thông tin)
            </div>
            <Controller
              name="projectConfigSchema.inputFieldAmountOnContract"
              control={control}
              render={({ field: { value, onChange }, fieldState }) => (
                <Input
                  type="number"
                  value={value}
                  onChange={onChange}
                  placeholder="Nhập thông tin"
                  customClassNames="w-full"
                  customInputClassNames="text-sm"
                  error={fieldState && fieldState.error?.message}
                  min={0}
                  clearable
                />
              )}
            />
          </div>
        </div>
      </div>
    </>
  )
}
