import { Moment } from 'moment'
import { User } from './user'
import { ApplicationGroup } from './applicationGroup'
import { Category } from './category'
import { FormFile } from './form'
import { StoreUnit } from './storeUnit'

export type Project = {
  id: number
  name: string
  code: string
  division: string
  key: string
  numberCheckScan: number
  numberCheckInputData: number
  startTime: string
  endTime: string
  metadata: ProjectFilesMetadata[]
  users?: number[] | User[]
  configurations?: ProjectConfiguration[]
  createdAt: string
  updatedAt: string
  groups?: ApplicationGroup[]
  categories?: Category[]
  formFiles?: FormFile[]

  rootFolder: StoreUnit
  isAdministrativeProject?: boolean
}

export type ProjectForm = {
  projectInfoSchema: {
    name: string
    code: string
    division: string
    key: string
    startTime: Moment
    endTime: Moment
  }
  projectConfigSchema: {
    numberCheckScan: string
    numberCheckInputData: string
    maxNumberReceivedScanVerification: string
    maxNumberReceivedInputData: string
    maxNumberReceivedInputDataVerification: string
    numberHoursRecallInputFiles: string
    scanAmountOnContract: number | string
    inputFieldAmountOnContract: number | string
    isAdministrativeProject: boolean
  }
}

export type ProjectConfiguration = {
  id: number
  code: string
  name: string
  value: string
  type: string
  createdAt: string
  updatedAt: string
}

export type ProjectFilesMetadata = {
  code: string
  name: string
  startTime: string | null
  endTime: string | null
  numberFiles: number
  numberFilePages: number
}

export type GetProjectsResponse = {
  data: Project[]
  meta: Meta
}

export type GetProjectResponse = {
  data: Project
  meta?: Meta
}
