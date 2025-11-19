import { Moment } from 'moment'
import { Category } from './category'
import { GroupType } from './systemAdmin'
import { Project } from './project'
import { ApplicationGroup } from './applicationGroup'
import { StoreUnit } from './storeUnit'

export type User = {
  id: number
  username: string
  email: string
  provider: string
  confirmed: boolean
  blocked: boolean
  createdAt: String
  updatedAt: string

  gender: Category
  address: string
  province: string
  district: string
  ward: string
  department: Category
  dob: string
  city: string
  state: string
  position: Category

  avatar: any

  fullName: string
  phoneNumber: string
  groups: ApplicationGroup[]
  projects: Project[]

  storeUnits: StoreUnit[] // Những folder/ file mà user đã upload
  uploadFolders: StoreUnit[] // Những folder mà user có thể upload
}

export type LoginResponse = {
  jwt: string
  user: User
}

export type LoginBody = {
  identifier: string
  password: string
}

export type AccountDetailForm = {
  gender: number
  department: number
  position: number
  dob: Moment
  address: string
  province: string
  district: string
  ward: string
}

export type AccountGeneralForm = {
  username: string
  fullName: string
  email: string
  phoneNumber: string
}

export type AccountPasswordForm = {
  newPassword: string
  confirmPassword: string
}

export type AccountForm = AccountDetailForm & AccountGeneralForm
