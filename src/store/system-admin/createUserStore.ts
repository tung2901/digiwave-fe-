import { AddInfoDetail } from '@/components/system-administration/step/AddInfoDetail'
import { AddNewAccount } from '@/components/system-administration/step/AddNewAccount'
import { Review } from '@/components/system-administration/step/Review'
import { ApplicationGroup } from '@/types/applicationGroup'
import { CreateUserStep, GroupType } from '@/types/systemAdmin'
import { AccountDetailForm, AccountGeneralForm } from '@/types/user'
import { max } from 'lodash'
import { Group } from 'lucide-react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// State và Actions
type State = {
  accountGeneral?: AccountGeneralForm
  accountDetail?: AccountDetailForm
  nextCallback?: () => Promise<void>
  currentStepIndex: number
  maxStepIndex: number
  steps: CreateUserStep[]
  file?: File | null
  groups?: ApplicationGroup[]
}

type Actions = {
  setAccountGeneral: (formData: AccountGeneralForm) => void
  setAccountDetail: (formData: AccountDetailForm) => void
  setNextCallback: (callback: () => Promise<void>) => void
  setSteps: (steps: CreateUserStep[]) => void
  nextStep: () => void
  prevStep: () => void
  setFile: (file: File | null) => void
  setGroups: (groups: ApplicationGroup[]) => void
  setStep: (step: number) => void
  clear: () => void
}

const defaultValues = {
  accountGeneral: undefined,
  accountDetail: undefined,
  currentStepIndex: 0,
  maxStepIndex: 0,
  steps: [],
  groups: [],
  file: null
}

// create store using zustands
export const useCreateUserStore = create<State & Actions>((set, get) => ({
  ...defaultValues,
  clear: () => {
    set(defaultValues)
  },
  setGroups: (groups: ApplicationGroup[]) => {
    set({
      groups
    })
  },
  setStep: (step: number) => {
    if (get().maxStepIndex > step) {
      set({
        currentStepIndex: step
      })
    }
  },
  setFile: (file: File | null) => {
    set({
      file
    })
  },
  setAccountGeneral: (formData: AccountGeneralForm) => {
    set({
      accountGeneral: formData
    })
  },
  setAccountDetail: (formData: AccountDetailForm) => {
    set({
      accountDetail: formData
    })
  },
  setNextCallback: (callback: () => Promise<void>) => {
    set({
      nextCallback: callback
    })
  },
  setSteps: (steps: CreateUserStep[]) => {
    set({
      steps
    })
  },
  nextStep: () => {
    if (get().currentStepIndex < get().steps.length - 1) {
      if (get().currentStepIndex + 1 > get().maxStepIndex)
        set((state) => ({
          maxStepIndex: state.currentStepIndex + 1
        }))
      set((state) => ({
        currentStepIndex: state.currentStepIndex + 1
      }))
    }
  },
  prevStep: () => {
    if (get().currentStepIndex > 0)
      set((state) => ({
        currentStepIndex: state.currentStepIndex - 1
      }))
  }
}))
