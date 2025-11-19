import { User } from '@/types/user'
import { create } from 'zustand'

type State = {
  drawer: boolean
  drawerContent: React.ReactNode
  selectedUser: User | null
  file: File | null
}
type Actions = {
  toggleDrawer: () => void
  setDrawerContent: (content: React.ReactNode) => void
  setCurrentUser: (data: any) => void
  setFile: (file: File | null) => void
}
const defaultStates: State = {
  drawer: false,
  drawerContent: null,
  selectedUser: null,
  file: null
}
export const useUserAdminStore = create<State & Actions>()((set, get) => ({
  ...defaultStates,
  toggleDrawer: () => {
    set((state) => ({ drawer: !state.drawer }))
  },
  setDrawerContent: (content: React.ReactNode) => {
    set({ drawerContent: content })
  },
  setCurrentUser: (data: User) => {
    set({ selectedUser: data })
  },
  setFile: (file: File | null) => {
    set({ file })
  }
}))
