import { ArrowLeft, ArrowRight, Plus, X } from 'lucide-react'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Divider } from '../common/Divider'
import { AddNewAccount } from './step/AddNewAccount'
import { AddInfoDetail } from './step/AddInfoDetail'
import { Group } from './step/Group'
import { Review } from './step/Review'
import { Button } from '../common/Button'
import { CommonStepper } from '../common/CommonStepper'
import { useCreateUserStore } from '@/store/system-admin/createUserStore'
import { useLoadingStore } from '@/store/loadingStore'

type Props = {
  show: boolean
  title: string
  onClose: () => void
  onCreate: () => Promise<void>
}

export const CreateUserModal = ({ title, onClose, onCreate, show }: Props) => {
  const [currentStepIndex, nextCallback, setSteps, prevStep, setStep] =
    useCreateUserStore((state) => [
      state.currentStepIndex,
      state.nextCallback,
      state.setSteps,
      state.prevStep,
      state.setStep
    ])

  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])

  const handleNextStep = useCallback(async () => {
    showLoading()
    try {
      await !nextCallback?.()
    } catch (error) {
      console.error(error)
    } finally {
      hideLoading()
    }
  }, [hideLoading, nextCallback, showLoading])

  const handlePrevStep = useCallback(() => prevStep(), [prevStep])

  const handleClose = useCallback(() => {
    onClose()
  }, [onClose])

  const handleCreate = useCallback(async () => {
    await onCreate()
  }, [onCreate])

  const steps = useMemo(
    () => [
      {
        label: '1. Thông tin tài khoản',
        component: AddNewAccount,
        nextText: 'Tiếp theo',
        handleBack: handleClose,
        handleNext: handleNextStep
      },
      {
        label: '2. Thông tin chi tiết',
        component: AddInfoDetail,
        nextText: 'Tiếp theo',
        handleBack: handlePrevStep,
        handleNext: handleNextStep
      },
      // {
      //   label: '3. Phân nhóm',
      //   component: Group,
      //   handleBack: handlePrevStep,
      //   nextText: 'Tiếp theo',
      //   handleNext: handleNextStep
      // },
      {
        label: '3. Xác nhận thông tin',
        component: Review,
        handleBack: handlePrevStep,
        nextText: 'Tạo tài khoản',
        handleNext: handleCreate
      }
    ],
    [handleClose, handleCreate, handleNextStep, handlePrevStep]
  )

  useEffect(() => {
    if (show) setSteps(steps)
  }, [show])

  const stepLabels = steps.map((step) => step.label)
  const currentStep = steps[currentStepIndex]
  const StepContent = currentStep.component

  return (
    show && (
      <div className="fixed left-0 top-0 z-10 flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto flex flex-col bg-white w-[80%] rounded-none">
          <div className="p-6">
            <div className="flex items-center justify-between w-full">
              <div className="text-[#0C111D] text-xl font-medium">{title}</div>
              <button onClick={handleClose}>
                <X size={20} />
              </button>
            </div>
            <div className="mt-5">
              <CommonStepper
                steps={stepLabels}
                currentStepIndex={currentStepIndex}
                setCurrentStepIndex={setStep}
              />
            </div>
          </div>
          <Divider />
          <div>
            <StepContent />
          </div>
          <Divider />
          <div className="flex justify-between px-6 py-4">
            {currentStepIndex > 0 ? (
              <Button onClick={currentStep.handleBack} outlined>
                <div className="flex items-center gap-x-2">
                  <ArrowLeft size={16} />
                  Quay lại
                </div>
              </Button>
            ) : (
              <Button onClick={onClose} outlined>
                Thoát
              </Button>
            )}
            <Button
              className="bg-blue-50 px-3 py-2 text-white flex gap-1 items-center"
              onClick={currentStep.handleNext}
            >
              <div className="flex items-center gap-x-2">
                {currentStep.nextText} <ArrowRight size={16} />
              </div>
            </Button>
          </div>
        </div>
      </div>
    )
  )
}
