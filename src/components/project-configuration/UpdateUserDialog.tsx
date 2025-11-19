import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import React, { useCallback, useEffect, useState } from 'react'
import { Button } from '../common/Button'
import { ParallelList } from '../project/ParallelList'
import { User } from '@/types/user'
import qs from 'qs'
import { getUsers } from '@/request/user'
import { useSnackBarStore } from '@/store/snackBarStore'
import { localStorageHelper } from '@/util/local-storage'
import { LottieAnim } from '../common/LottieAnim'
import { FileStatus } from '@/types/file'
import { ApplicationGroup } from '@/types/applicationGroup'
import { endsWith, get } from 'lodash'
import { defaultRoleToGroupCode } from '@/util/file'
import {
  getGroupAdmins,
  updateApplicationGroup
} from '@/request/system-admin/groupAdmin'
import { DEFAULT_SYSTEM_ROLES } from '@/const/system'
import { useProjectStore } from '@/store/projectStore'

type Props = {
  show: boolean
  onClose: () => void
  onUpdate: () => Promise<void>
  assignType: DEFAULT_SYSTEM_ROLES
}

export const UpdateUserDialog = ({
  show,
  onClose,
  onUpdate,
  assignType
}: Props) => {
  const [loading, setLoading] = useState(false)
  const [listChoosenUsers, setListChoosenUsers] = useState<User[]>([])
  const [listUsers, setListUsers] = useState<User[]>([])
  const [systemGroup, setSystemGroup] = useState<ApplicationGroup>()
  const [currentProject] = useProjectStore((state) => [state.currentProject])

  const [showError, showSucces] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const handleClickMoveData = (id: number) => {
    const moveUser = listUsers.find((user) => user.id === id)
    if (!moveUser) return

    const newChoosenUsers = [...listChoosenUsers, moveUser]
    setListChoosenUsers(newChoosenUsers)
    setListUsers(listUsers.filter((user) => user.id !== id))
  }

  const handleClickRemoveData = (id: number) => {
    const removeUser = listChoosenUsers.find((user) => user.id === id)
    if (!removeUser) return

    const newListUsers = [...listUsers, removeUser]
    setListUsers(newListUsers)
    setListChoosenUsers(listChoosenUsers.filter((user) => user.id !== id))
  }

  const fetchUsers = useCallback(
    async (projectId: number, group: ApplicationGroup) => {
      setLoading(true)
      try {
        const filters = []
        filters.push({
          blocked: {
            $eq: false
          },
          projects: {
            id: {
              $eq: projectId
            }
          }
        })
        const query = qs.stringify({
          filters: {
            $and: filters
          },
          limit: 1000,
          start: 0,
          populate: ['groups', 'groups.project', 'avatar']
        })
        const res = await getUsers(query)

        const scanMembers = res.filter((user: User) =>
          user.groups.some(
            (group: ApplicationGroup) =>
              group.code ===
                [
                  currentProject?.name.toUpperCase(),
                  defaultRoleToGroupCode(assignType)
                ].join('_') &&
              group.project &&
              get(group, 'project.id', -1) === projectId
          )
        )
        const otherMembers = res.filter(
          (user: User) =>
            !user.groups.some(
              (group: ApplicationGroup) =>
                group.code ===
                  [
                    currentProject?.name.toUpperCase(),
                    defaultRoleToGroupCode(assignType)
                  ].join('_') &&
                group.project &&
                get(group, 'project.id', -1) === projectId
            )
        )
        setListChoosenUsers(scanMembers)
        setListUsers(otherMembers)
      } catch (error) {
        console.error(error)
        showError('Lỗi', 'Lỗi khi lấy danh sách user')
      } finally {
        setLoading(false)
      }
    },
    [assignType, showError]
  )

  const getAssignGroup = useCallback(
    async (projectId: number) => {
      try {
        setLoading(true)
        const query = qs.stringify({
          filters: {
            code: {
              // $endsWithi: defaultRoleToGroupCode(assignType),
              $eqi: [
                currentProject?.name.toUpperCase(),
                defaultRoleToGroupCode(assignType)
              ].join('_')
            },
            project: {
              id: {
                $eq: projectId
              }
            }
          }
        })
        const res = await getGroupAdmins(query)
        return res.data[0]
      } catch (error) {
        console.error(error)
        showError('Lỗi', 'Có lỗi xảy ra khi lấy danh sách tài khoản')
      } finally {
        setLoading(false)
      }
    },
    [assignType, showError]
  )

  const fetchData = useCallback(async () => {
    const projectId = localStorageHelper.getItem<number>('projectId') || 1
    const group = await getAssignGroup(projectId)
    if (!group) return
    setSystemGroup(group)
    await fetchUsers(projectId, group)
  }, [fetchUsers, getAssignGroup])

  const handleUpdate = async () => {
    setLoading(true)
    try {
      if (!systemGroup) return
      const userIds = listChoosenUsers.map((user) => user.id)

      await updateApplicationGroup(systemGroup.id, { users: userIds })
      await onUpdate?.()
      showSucces('Thành công', 'Cập nhật dự án thành công')
      onClose?.()
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Có lỗi xảy ra khi cập nhật dự án')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [show])

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="flex flex-col justify-between bg-white absolute w-[800px] h-[600px] text-center top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 !z-40">
          <div className="border-gray-20 border-b px-6 py-4">
            <div className="flex justify-between items-center">
              <div className="text-xl text-gray-100">Thêm nhân sự mới</div>
              <div
                onClick={!loading ? onClose : undefined}
                className="cursor-pointer"
              >
                <X size={20} color="#969699" />
              </div>
            </div>
          </div>

          <div className="h-[calc(100%-63px-75px)] px-6 py-4 overflow-hidden">
            {loading ? (
              <div className="w-full pt-10 flex flex-col justify-center items-center">
                <LottieAnim width={256} height={256} />
                <div className="text-xl -mt-10">Đang tải dữ liệu</div>
              </div>
            ) : (
              <ParallelList
                firstLabel="Danh sách tài khoản"
                secondLabel={`Đã chọn: ${listChoosenUsers.length} tài khoản`}
                initData={listUsers}
                addedData={listChoosenUsers}
                clickMoveData={handleClickMoveData}
                clickRemoveData={handleClickRemoveData}
              />
            )}
          </div>

          <div className="flex flex-wrap gap-2 justify-between border-gray-20 border-t px-6 py-4">
            <Button disabled={loading} outlined onClick={onClose}>
              <div className="flex gap-x-2 items-center">
                <ArrowLeft size={16} />
                Quay lại
              </div>
            </Button>

            <Button
              loading={loading}
              backgroundColor="#5A69CC"
              textColor="white"
              onClick={handleUpdate}
            >
              <div className="flex gap-x-2 items-center">
                Cập nhật
                <ArrowRight size={16} />
              </div>
            </Button>
          </div>
        </div>
      </div>
    )
  )
}
