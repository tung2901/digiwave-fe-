import { FormFile, FormFileData } from './form'
import { Project } from './project'
import { User } from './user'

export type StoreUnit = {
  id?: number
  name: string
  path: string
  status: string
  mimeType: string
  uniqueName: string
  size: number
  isCover: boolean
  isIndex: boolean
  metadata: any
  inputDataError: string
  scanError: any
  receivedInputDataTime: string

  isVirtual: boolean
  isFolder: boolean
  isCloned: boolean
  isRoot: boolean
  formFile: FormFile
  formFileData: FormFileData
  parent: StoreUnit
  children: StoreUnit[]
  origin: StoreUnit
  cloneTo: StoreUnit
  project: Project
  verificationData: any
  assignFormFiles: FormFile[]

  //Track user
  uploader: User
  userInput: User
  userVerification: User
  cloneBy: User

  //Role
  scanners: User[]
  scanCheckers: User[]
  inputters: User[]
  inputCheckers: User[]
  scanCheckerInfo: any
  inputCheckerInfo: any

  ocrData: any

  createdAt: string
  updatedAt: string

  // For UI
  // hasChildren?: boolean
  isChildrenFetched?: boolean
  isActionsAllowed?: boolean
}

export enum AssignType {
  SCANNERS = 'SCANNERS',
  INPUTTERS = 'INPUTTERS'
}
