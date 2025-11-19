import { CircleDashedIcon } from 'lucide-react'
import React, { useState } from 'react'
import Image from 'next/image'

type Props = {
  steps: string[]
  currentStepIndex: number
  setCurrentStepIndex?: (index: number) => void
}

export const CommonStepper = ({
  steps,
  currentStepIndex,
  setCurrentStepIndex
}: Props) => {
  const renderIcon = (currentIndex: number, step: number) => {
    if (currentIndex === step)
      return (
        <Image
          src="/icons/in-progress.svg"
          alt={'in-progress'}
          width={20}
          height={20}
        />
      )
    else if (currentIndex > step)
      return (
        <Image
          src="/icons/check-circle.svg"
          alt={'completed'}
          width={20}
          height={20}
        />
      )
    else return <CircleDashedIcon size={20} color="#7D7D80" />
  }

  const renderLine = (currentIndex: number, step: number) => {
    if (currentIndex >= step) return 'w-full bg-blue-50 h-1'
    else return 'w-full bg-gray-200 h-1'
  }

  return (
    <div className="flex items-start w-full flex-wrap text-start">
      {steps.map((step, index) => {
        return (
          <div
            key={index}
            className="flex flex-col grow basis-1 cursor-pointer"
            onClick={() => setCurrentStepIndex?.(index)}
          >
            <div className={renderLine(currentStepIndex, index)}></div>
            <div className="mt-3">{renderIcon(currentStepIndex, index)}</div>
            <div className="mt-2 text-sm font-normal">{step}</div>
          </div>
        )
      })}
    </div>
  )
}
