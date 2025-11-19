import React, { useCallback, useEffect, useMemo, useState } from 'react'

import { ArrowRight, CalendarDays, Trash, X } from 'lucide-react'
import { Button } from '../common/Button'

import { useProject } from '@/hooks/project/useProject'
import { User } from '@/types/user'
import { ProjectFilesMetadata, ProjectForm } from '@/types/project'
import { assign, cloneDeep, get } from 'lodash'
import { ColumnDef } from '@tanstack/react-table'
import { ParallelList } from './ParallelList'
import { EditableCell } from './EditableCell'
import moment from 'moment'
import { EditableCellDatePicker } from './EditableCellDatePicker'
import { CommonStepper } from '../common/CommonStepper'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  MAX_INPUT_VERIFICATION_ATTEMPTS,
  MAX_NUMBER_HOURS_RECALL_INPUT_FILES,
  MAX_NUMBER_RECEIVED_FILES_INPUT_DATA,
  MAX_NUMBER_RECEIVED_FILES_SCAN_VERIFICATION,
  MAX_NUMBER_RECEIVED_FILES_VERIFICATION_INPUT_DATA,
  MAX_SCAN_VERIFICATION_ATTEMPTS,
  projectFormSchema
} from '@/validation/project'
import { Input } from '../common/Input'
import { Switch } from '../ui/switch'
import DatePicker from 'react-date-picker'
import 'react-date-picker/dist/DatePicker.css'
import 'react-calendar/dist/Calendar.css'
import { ProjectConfigStep } from './ProjectConfigStep'
import { ProjectInfoStep } from './ProjectInfoStep'

type Props = {
  onClick: (data: any) => Promise<boolean>
  onClose: () => void
  loading: boolean
  show: boolean
}

export const CreateProjectModal = ({
  onClick,
  onClose,
  loading,
  show
}: Props) => {
  const defaultProjectData = {
    code: '',
    projectName: '',
    division: '',
    projectKey: '',
    startTime: moment.utc(),
    endTime: moment.utc()
    // metadata: [],
    // users: []
  }

  const defaultProjectConfigData = {
    numberCheckScan: '',
    numberCheckInputData: '',
    maxNumberReceivedScanVerification: '',
    maxNumberReceivedInputData: '',
    maxNumberReceivedInputDataVerification: '',
    numberHoursRecallInputFiles: '',
    scanAmountOnContract: '0',
    inputFieldAmountOnContract: '0',
    isAdministrativeProject: false
  }

  const defaultFormProjectData = {
    projectInfoSchema: defaultProjectData,
    projectConfigSchema: defaultProjectConfigData
  }

  const [currentStep, setCurrentStep] = useState(0)
  const [metadata, setMetadata] = useState<ProjectFilesMetadata[]>([])
  const { users, fetchUser } = useProject()
  const [listUsers, setListUsers] = useState<User[]>([...users])
  const [listChoosenUsers, setListChoosenUsers] = useState<User[]>([])
  const methods = useForm<ProjectForm>({
    mode: 'onChange',
    resolver: zodResolver(projectFormSchema),
    shouldUnregister: false
    // defaultValues: defaultFormProjectData
  })

  const resetState = () => {
    setCurrentStep(0)
    setListChoosenUsers([])
    // setFormProjectData(defaultFormProjectData)
    setMetadata([])
    setListUsers([...users])
    setListChoosenUsers([])
    methods.reset(defaultFormProjectData)
  }

  const handlePrevStep = useCallback(() => {
    if (currentStep === 0) {
      onClose && onClose()
      return
    }
    setCurrentStep((prev) => prev - 1)
  }, [currentStep])

  const handleAddRow = () => {
    const newRow = {
      code: '',
      name: '',
      startTime: null,
      endTime: null,
      numberFiles: 0,
      numberFilePages: 0
    }

    setMetadata([...metadata, newRow])
  }

  const handleDeleteRow = (index: number) => {
    const newMetadata = metadata.filter((_, i) => i !== index)
    setMetadata(newMetadata)
  }

  const handleClickMoveData = useCallback(
    (id: number) => {
      const moveUser = listUsers.find((user) => user.id === id)
      if (!moveUser) return

      const newChoosenUsers = [...listChoosenUsers, moveUser]
      setListChoosenUsers(newChoosenUsers)
      setListUsers(listUsers.filter((user) => user.id !== id))
    },
    [listChoosenUsers, listUsers]
  )

  const handleClickRemoveData = useCallback(
    (id: number) => {
      const removeUser = listChoosenUsers.find((user) => user.id === id)
      if (!removeUser) return

      const newListUsers = [...listUsers, removeUser]
      setListUsers(newListUsers)
      setListChoosenUsers(listChoosenUsers.filter((user) => user.id !== id))
    },
    [listChoosenUsers, listUsers]
  )

  const handleEditCell = (
    rowIndex: number,
    column: string,
    value: string | number
  ) => {
    const clone = cloneDeep(metadata)
    const newMetadata = assign(clone, {
      [rowIndex]: {
        ...get(metadata, rowIndex),
        [column]: value
      }
    })
    setMetadata(newMetadata)
  }

  useEffect(() => {
    try {
      fetchUser()
    } catch (error) {
      console.log('Unexpected Error')
    }
  }, [])

  useEffect(() => {
    setListUsers([...users])
  }, [users])

  const columns: ColumnDef<any>[] = [
    {
      id: 'action',
      header: '',
      cell: ({ row }) => {
        return (
          <Trash
            size={16}
            className="cursor-pointer"
            onClick={() => handleDeleteRow(row.index)}
          />
        )
      },
      size: 32
    },
    {
      accessorKey: 'code',
      header: 'Mã',
      cell: ({ row }) => (
        <EditableCell
          value={metadata[row.index].code}
          row={row.index}
          column="code"
          updateMyData={handleEditCell}
        />
      ),
      size: 80
    },
    {
      accessorKey: 'name',
      header: 'Tên',
      cell: ({ row }) => (
        <EditableCell
          value={metadata[row.index].name}
          row={row.index}
          column="name"
          updateMyData={handleEditCell}
        />
      )
    },
    {
      accessorKey: 'startTime',
      header: 'Thời gian bắt đầu',
      cell: ({ row }) => (
        <EditableCellDatePicker
          value={metadata[row.index].startTime as Date | null}
          row={row.index}
          column="startTime"
          updateMyData={handleEditCell}
        />
      )
    },
    {
      accessorKey: 'endTime',
      header: 'Thời gian kết thúc',
      cell: ({ row }) => (
        <EditableCellDatePicker
          value={metadata[row.index].endTime as Date | null}
          row={row.index}
          column="endTime"
          updateMyData={handleEditCell}
        />
      )
    },
    {
      accessorKey: 'numberFiles',
      header: 'SL tài liệu',
      cell: ({ row }) => (
        <EditableCell
          value={metadata[row.index].numberFiles.toString()}
          row={row.index}
          column="numberFiles"
          updateMyData={handleEditCell}
        />
      )
    },
    {
      accessorKey: 'numberFilePages',
      header: 'SL trang',
      cell: ({ row }) => (
        <EditableCell
          value={metadata[row.index].numberFilePages.toString()}
          row={row.index}
          column="numberFilePages"
          updateMyData={handleEditCell}
        />
      )
    }
  ]

  const steps = useMemo(
    () => [
      {
        step: 0,
        label: '1. Thông tin chung',
        content: <ProjectInfoStep />
      },
      {
        step: 1,
        label: '2. Cấu hình dự án',
        content: <ProjectConfigStep />
        // <div>
        //   <ProjectTable
        //     data={Object.values(metadata)}
        //     columns={columns}
        //   ></ProjectTable>
        //   <Button
        //     loading={loading}
        //     backgroundColor="#5A69CC"
        //     textColor="white"
        //     className="mx-auto mt-4"
        //     onClick={handleAddRow}
        //   >
        //     Thêm
        //   </Button>
        // </div>
      },
      {
        step: 2,
        label: '3. Nhân sự',
        content: (
          <ParallelList
            firstLabel="Danh sách tài khoản"
            secondLabel={`Đã chọn: ${listChoosenUsers.length} tài khoản`}
            initData={listUsers}
            addedData={listChoosenUsers}
            clickMoveData={handleClickMoveData}
            clickRemoveData={handleClickRemoveData}
          />
        )
      }
    ],
    [handleClickMoveData, handleClickRemoveData, listChoosenUsers, listUsers]
  )

  const stepLabels = steps.map((step) => step.label)
  const handleCheckStepForm = async () => {
    // Triggers only the validation schema for stepOne
    const currentStepSchema =
      currentStep === 0 ? 'projectInfoSchema' : 'projectConfigSchema'
    const isValid = await methods.trigger(currentStepSchema, {
      shouldFocus: true
    })
    if (isValid) {
      setCurrentStep((prev) => prev + 1)
    }
  }

  const handleSubmitForm = async (data: any) => {
    if (!onClick) return
    const body = {
      ...get(data, 'projectConfigSchema', {}),
      ...get(data, 'projectInfoSchema', {}),
      metadata,
      users: listChoosenUsers.map((user) => user.id)
    }
    const result = await onClick(body)
    if (result) {
      resetState()
    }
  }

  const renderActionButton = () => {
    switch (currentStep) {
      case 0:
      case 1:
        return (
          <Button
            loading={loading}
            backgroundColor="#5A69CC"
            textColor="white"
            onClick={handleCheckStepForm}
          >
            Tiếp theo
            <ArrowRight className="ml-2" size={16} />
          </Button>
        )
      case 2:
        return (
          <Button
            loading={loading}
            backgroundColor="#5A69CC"
            textColor="white"
            onClick={methods.handleSubmit(handleSubmitForm)}
          >
            Hoàn thành
            <ArrowRight className="ml-2" size={16} />
          </Button>
        )
    }
  }

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="flex flex-col justify-between bg-white absolute w-[800px] h-[570px] p-4 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 !z-40">
          <div className="border-gray-20 border-b mb-4 pb-4">
            <div className="flex justify-between items-center mb-4">
              <div className="text-xl text-gray-100">Tạo dự án mới</div>
              <div
                onClick={!loading ? onClose : undefined}
                className="cursor-pointer"
              >
                <X size={20} color="#969699" />
              </div>
            </div>

            <div className="mt-2">
              <CommonStepper
                steps={stepLabels}
                currentStepIndex={currentStep}
              />
            </div>
          </div>

          {/* step content */}
          <div className="h-full overflow-y-auto flex flex-col">
            <FormProvider {...methods}>
              {steps[currentStep].content}
            </FormProvider>
          </div>

          <div className="flex flex-wrap gap-2 justify-between pt-4 border-gray-20 border-t mt-4 text-black">
            <Button disabled={loading} outlined onClick={handlePrevStep}>
              {currentStep === 0 ? 'Thoát' : 'Quay lại'}
            </Button>

            {renderActionButton()}
          </div>
        </div>
      </div>
    )
  )
}
