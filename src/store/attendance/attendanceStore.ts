import { set } from 'lodash'
import {
  AttendanceRecord,
  AttendanceStaff,
  AttendanceStaffRecord,
  AttendanceTaskRecord
} from '@/types/attendance'
import { create } from 'zustand'
import moment from 'moment'

type State = {
  staffs: AttendanceStaff[]
  records: AttendanceRecord[]
  currentRecord?: AttendanceRecord
  currentDate: string
  currentStaff: AttendanceStaff | null
  currentStaffRecord: AttendanceStaffRecord | null
  currentTaskRecord: AttendanceTaskRecord | null
}

type Actions = {
  setStaffs: (staffs: AttendanceStaff[]) => void
  setCurrentRecord: (record?: AttendanceRecord) => void
  setCurrentDate: (date: string) => void
  setRecords: (records: AttendanceRecord[]) => void
  setCurrentStaffRecord: (record: AttendanceStaffRecord) => void
  setCurrentStaff: (staff: AttendanceStaff) => void
  setCurrentTaskRecord: (record: AttendanceTaskRecord) => void
  clearStates: () => void
}

const defaultValues: State = {
  staffs: [],
  records: [],
  currentDate: moment.utc().toISOString(),
  currentRecord: undefined,
  currentStaffRecord: null,
  currentStaff: null,
  currentTaskRecord: null
}

export const useAttendanceStore = create<State & Actions>((set, get) => ({
  ...defaultValues,
  setStaffs: (staffs) => set({ staffs }),
  setCurrentRecord: (record) => set({ currentRecord: record }),
  setCurrentDate: (date) => set({ currentDate: date }),
  setRecords: (records) => set({ records }),
  setCurrentStaffRecord: (record) => {
    set({ currentStaffRecord: record })
    const { records, currentRecord } = get()
    if (currentRecord) {
      const updatedRecords = records.map((rec) =>
        rec.id === currentRecord.id
          ? {
              ...rec,
              staffRecords: rec.staffRecords.map((staffRec) =>
                staffRec.id === record.id ? record : staffRec
              )
            }
          : rec
      )
      set({
        records: updatedRecords,
        currentRecord: {
          ...currentRecord,
          staffRecords:
            updatedRecords.find((rec) => rec.id === currentRecord.id)
              ?.staffRecords || currentRecord.staffRecords
        }
      })
    }
  },
  setCurrentStaff: (staff) => set({ currentStaff: staff }),
  setCurrentTaskRecord: (record) => set({ currentTaskRecord: record }),
  clearStates: () => set(defaultValues)
}))
