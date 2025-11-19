import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import jwt from 'jsonwebtoken'
import * as _ from 'lodash'
import { LoginBody, LoginResponse, User } from '@/types/user'
import { getMyUserInfo, login } from '@/request/user'
import qs from 'qs'
import {
  SYSTEM_ADMIN_CODE,
  SYSTEM_GUEST_CODE,
  SYSTEM_SCAN_ADJUST_CODE,
  SYSTEM_SUPER_ADMIN_CODE
} from '@/const/system'
import { useProjectStore } from '../projectStore'

// State và Actions
type State = {
  jwt: string | null
  user: User | null
}

type Actions = {
  clear: () => void
  isAuthenticated: () => boolean
  isSuperAdmin: () => boolean
  isProjectAdmin: (needSpecific?: boolean) => boolean
  isProjectGuest: () => boolean
  isProjectScanAdjust: () => boolean
  login: (body: LoginBody) => Promise<LoginResponse>
  logout: () => void
  setUserInfo: (user: User) => void
}

// Default value for state
const defaultStates: State = {
  jwt: null,
  user: null
}

// create store using zustands
export const useUserStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...defaultStates,
      clear: () => {
        set(defaultStates)
      },
      setUserInfo: (user: User) => {
        set({ user })
      },
      login: async (body: LoginBody) => {
        const response = await login(body)
        set({ jwt: response.jwt })
        set({ user: response.user })

        const query = qs.stringify({
          populate: [
            'gender',
            'position',
            'department',
            'projects',
            'groups',
            'groups.roles',
            'groups.project',
            'avatar'
          ]
        })
        const res = await getMyUserInfo(query)
        get().setUserInfo(res)
        return response
      },
      logout: () => {
        get().clear()
      },
      isAuthenticated: () => {
        return !!get().jwt
      },
      isSuperAdmin: () => {
        if (!get().user || !get().user?.groups) return false
        return !!get().user?.groups.some(
          (group) => group.code === SYSTEM_SUPER_ADMIN_CODE
        )
      },
      isProjectAdmin: (needSpecific = true) => {
        if (!needSpecific) {
          if (!get().user || !get().user?.groups) return false
          return !!get().user?.groups.some((group) =>
            group.code.includes(SYSTEM_ADMIN_CODE)
          )
        }
        const currentProject = useProjectStore.getState().currentProject
        if (!get().user || !get().user?.groups || !currentProject) return false
        return !!get().user?.groups.some(
          (group) =>
            group.code.includes(SYSTEM_ADMIN_CODE) &&
            group.project &&
            group.project.id === currentProject.id
        )
      },
      isProjectGuest: () => {
        const currentProject = useProjectStore.getState().currentProject
        if (!get().user || !get().user?.groups || !currentProject) return false
        return !!get().user?.groups.some(
          (group) =>
            group.code.includes(SYSTEM_GUEST_CODE) &&
            group.project &&
            group.project.id === currentProject.id
        )
      },
      // Check new roles:
      isProjectScanAdjust: () => {
        const currentProject = useProjectStore.getState().currentProject
        if (!get().user || !get().user?.groups || !currentProject) return false
        return !!get().user?.groups.some(
          (group) =>
            group.code.includes(SYSTEM_SCAN_ADJUST_CODE) &&
            group.project &&
            group.project.id === currentProject.id
        )
      }
    }),
    { name: 'userStore' }
  )
)
