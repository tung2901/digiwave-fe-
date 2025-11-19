import { ApplicationRole } from './applicationRole'
import { Project } from './project'

export type ApplicationGroup = {
  id: number
  code: string
  name: string
  isActive: boolean
  project: Project
  roles: ApplicationRole[]
  createdAt: String
  updatedAt: string
  tag: string
}

export type ApplicationGroupsResponse = {
  data: ApplicationGroup[]
  meta: Meta
}
