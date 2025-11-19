import { User } from './user'

export type AttendanceTask = {
  id: number
  name: string
  requirement: string
  unit: string
  createdAt: string
  updatedAt: string
}

export type AttendanceStaff = {
  id: number
  fullName: string
  baseSalary: number | string
  projectSalary: number | string
  overtimeFactor: number | string
  sundayFactor: number | string
  linkedAccount: User
  isFulltime: boolean
  createdAt: string
  updatedAt: string
  data: any
  //For display
  isChecked?: boolean
}

export type AttendanceTaskRecord = {
  id: number
  task: AttendanceTask | null
  workingDuration: number | string
  taskType: string
  description: string
  completedAmount: number | string
  createdAt: string
  updatedAt: string
  staffRecord: AttendanceStaffRecord
}

export type AttendanceStaffRecord = {
  id: number
  staff: AttendanceStaff
  attendanceRecord: AttendanceRecord
  taskRecords: AttendanceTaskRecord[]
  createdAt: string
  updatedAt: string
}

export type AttendanceRecord = {
  id: number
  date: string
  staffRecords: AttendanceStaffRecord[]
  createdAt: string
  updatedAt: string
}

export enum AttendanceRecordStatus {
  DONE = 'DONE',
  PENDING = 'PENDING'
}

export enum AttendanceTaskType {
  CC = 'CC',
  CCOT = 'CCOT',
  NS = 'NS',
  NSOT = 'NSOT',
  CB = 'CB',
  CBOT = 'CBOT'
}

export type StaffSalary = {
  basicSalary: number
  basicOvertimeSalary: number
  basicWorkingDays: number
  basicOvertimeDays: number
  projectBasicSalary: number
  projectBasicOvertimeSalary: number
  projectPerformanceSalary: number
  projectPerformanceOvertimeSalary: number
  totalBasicSalary: number
  totalProjectSalary: number
  totalSalary: number
  basicSalaryRate: number
  projectSalaryRate: number
  totalAddCost: number
  totalMinusCost: number
  addCostContent: string
  minusCostContent: string
}

export type StaffSalaryRecord = {
  staff: AttendanceStaff
  salary: StaffSalary
}

export type StaffCostForm = {
  staff: AttendanceStaff | null
  amount: number | string
  description: string
  isAdd: boolean
  date: string
}

export type StaffCost = {
  id?: number
  staffRecord: AttendanceStaffRecord
  amount: number
  description: string
  type: string
  createdAt: string
  updatedAt: string
}

export enum StaffCostType {
  'Add' = 'ADD',
  'Minus' = 'MINUS'
}
