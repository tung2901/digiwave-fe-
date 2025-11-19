import { create } from 'zustand'

type ModalState = {
  isShowing?: boolean
  title?: string | React.ReactNode
  content?: string | React.ReactNode
  onClose?: () => void
  downloadingItem?: any
}

type ResultState = {
  isShowingResult?: boolean
  resultContent?: string | React.ReactNode
  resultTitle?: string | React.ReactNode
  resultError?: string | React.ReactNode
}

type State = ModalState & ResultState

type Actions = {
  show: (props: ModalState) => void
  close: () => void
  setStoreUnit: (unitId: string | number, body: any) => void
  reset: () => void
  //result
  showResult: (props: ResultState) => void
  closeResult: () => void
}

const defaultModalValues: ModalState = {
  isShowing: false,
  title: 'Confirm Dialog',
  content: '',
  onClose: () => {},
  downloadingItem: {}
}

const defaultResultValues: ResultState = {
  //result
  isShowingResult: false,
  resultContent: '',
  resultTitle: '',
  resultError: undefined
}

const defaultValues: State = {
  ...defaultModalValues,
  ...defaultResultValues
}

export const useDownloadModalStore = create<State & Actions>((set, get) => ({
  ...defaultValues,
  showResult: (props) => {
    set({
      ...props,
      isShowingResult: true
    })
  },
  closeResult: () => {
    set({
      ...defaultResultValues,
      isShowingResult: false
    })
  },
  reset: () => {
    set(defaultValues)
  },
  show: (props) => {
    if (get().isShowing) return
    set({
      ...defaultModalValues,
      ...props,
      isShowing: true
    })
  },
  close: () => {
    set({
      ...defaultModalValues,
      isShowing: false
    })
  },
  setStoreUnit: (unitId, body) => {
    set((state) => ({
      downloadingItem: {
        ...state.downloadingItem,
        [unitId]: body
      }
    }))
  }
}))
