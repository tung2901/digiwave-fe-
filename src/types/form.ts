import { FORM_FIELD_TYPE } from '@/const/formField'
import { Project } from './project'
import { FileType } from './file'

export type GetFormFile = {
  id: number
  code: string
  name: string
  inputType: string
  configures: FormFileConfigure[]
}

export type FormFile = {
  // id: number | undefined because use this type for create form file
  id?: number
  code: string
  name: string
  inputType: string
  configures?: FormFileConfigure[]
  projects?: Project[]
  isSystem?: boolean
  isCover?: boolean
  isIndex?: boolean
  dataSource?: number
}

export type FormFileData = {
  id: number
  file: FileType
  form: FormFile
  formConfigureDatas: FormConfigureData[]
}

export type FormConfigureData = {
  id: number
  configure: FormFileConfigure
  value: string
}

export type GetFormFilesResponse = {
  data: GetFormFile[]
  meta: Meta
}

export type FormField = {
  id: number
  name: string
  dataType: FORM_FIELD_TYPE
}

export type FormFileConfigure = {
  // id: number | undefined because use this type for create form file
  id?: number
  title: string
  isRequire: boolean
  field: FormField
  dataSource?: number
  defaultValue?: any
  order: number
}

export type GetFormFieldsResponse = {
  data: FormField[]
  meta: Meta
}

export type CreateFormFileBody = {
  name: string
  code: string
  inputType: string
  configures: Partial<FormFileConfigure>[]
}

export type CreateFormFileData = {
  fileId: number
  formId: number
  datas: Partial<{ id: number; configure: number; value: string }>[]
}

export type UpdateFormFileData = {
  fileId: number
  formId: number
  datas: Partial<{ id: number; configure: number; value: string }>[]
}

export type ConfigData = {
  configure: number
  value: string
}

export type SaveDraftBody = {
  fileId: number
  formId: number
  datas: ConfigData[]
}

export type FormConfigureDataType = {
  id: number
  value: string
  configure: FormFileConfigure
  createdAt: string
  updatedAt: string
}

export type FormFileDataType = {
  id: number
  file: FileType
  form: FormFile
  formConfigureDatas: FormConfigureDataType[]
  createdAt: string
  updatedAt: string
}

export type GetFormFileDataResponse = {
  data: FormFileDataType[]
  meta: Meta
}
