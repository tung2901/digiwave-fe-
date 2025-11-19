import { Store } from '@react-pdf-viewer/core'
import { StoreUnit } from './storeUnit'

export type Path = {
  id: number
  name: string
  path: string
  createdAt: string
  updatedAt: string
  children: Path[]
  status?: string
}

// export type TempPath = {
//   name: string
//   path: string
//   children: TempPath[]
//   status?: string
//   isFolder?: boolean
//   hasChildren?: boolean
//   isChildrenFetched?: boolean
//   isActionsAllowed?: boolean
// }
export type TempPath = Partial<StoreUnit>

export enum FolderStatus {
  NORMAL = 'NORMAL',
  ERROR = 'ERROR',
  WARNING = 'WARNING',
  SUCCESS = 'SUCCESS'
}
