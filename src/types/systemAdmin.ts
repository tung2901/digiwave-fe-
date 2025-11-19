export type GroupType = {
  id: number
  code: string
  name: string
  isActive: boolean
  project: number
  role: string
}

export type GroupTypeResponse = {
  data: GroupType[]
  meta: Meta
}

export type CreateUserStep = {
  label: string
  component: () => React.JSX.Element
  nextText?: string
  backText?: string
  handleBack?: () => void
  handleNext?: () => void
}
