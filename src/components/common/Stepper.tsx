import { ArrowLeft, ArrowRight } from 'lucide-react'
import React from 'react'
import { Divider } from './Divider'

type Props = {
  step: {
    index: number
    component: React.FC<any>
    data?: any
    nextText: string
    handleBack?: () => void
    handleNext: () => void
  }
  onClose: () => void
}

export const Stepper = ({ step, onClose }: Props) => {
  const StepContent = step.component

  return (
    <div>
      <StepContent />
    </div>
  )
}
