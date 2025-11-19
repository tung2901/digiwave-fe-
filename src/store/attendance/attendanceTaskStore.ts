import { AttendanceTask } from '@/types/attendance'
import { create } from 'zustand'

type State = {
  tasks: AttendanceTask[]
  loading: boolean
}

type Actions = {
  setTasks: (tasks: AttendanceTask[]) => void
  setLoading: (loading: boolean) => void
}

const defaultValues: State = {
  tasks: [],
  loading: false
}

export const useAttendanceTaskStore = create<State & Actions>((set) => ({
  ...defaultValues,
  setTasks: (tasks) => set({ tasks }),
  setLoading: (loading) => set({ loading })
}))
