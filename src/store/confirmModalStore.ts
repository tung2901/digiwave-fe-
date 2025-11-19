import { create } from 'zustand'

type State = {
  isShowing?: boolean
  title?: string | React.ReactNode
  content?: string | React.ReactNode
  icon?: string
  confirmText?: string
  cancelText?: string
  beforeConfirm?: () => void
  beforeClose?: () => void
}

type Actions = {
  show: (props: State) => void
  close: () => void
}

const defaultValues: State = {
  isShowing: false,
  title: 'Confirm Dialog',
  content: 'Are you sure?',
  icon: '',
  confirmText: 'Xác Nhận',
  cancelText: 'Hủy',
  beforeConfirm: () => {},
  beforeClose: () => {}
}

export const useConfirmModalStore = create<State & Actions>((set) => ({
  ...defaultValues,
  show: (props) => {
    set({
      ...defaultValues,
      ...props,
      isShowing: true
    })
  },
  close: () => {
    set({
      ...defaultValues,
      isShowing: false
    })
  }
}))
