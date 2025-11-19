import { Button } from '@/components/common/Button'
import { LottieAnim } from '@/components/common/LottieAnim'
import { ParallelList } from '@/components/project/ParallelList'
import { User } from '@/types/user'
import { useState } from 'react'

type Props = {
  onBack: () => void
  onConfirm: (choosenListUsers: User[]) => void
  loading: boolean
  initUsers: User[]
  initAddedUsers: User[]
  isAddUser: boolean
  isMultiple?: boolean
}

export const ChooseUserModal = ({
  onBack,
  onConfirm,
  initUsers,
  initAddedUsers,
  isAddUser,
  loading,
  isMultiple = true
}: Props) => {
  const [listChoosenUsers, setListChoosenUsers] =
    useState<User[]>(initAddedUsers)
  const [listUsers, setListUsers] = useState<User[]>(initUsers)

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

  const handleBack = () => {
    onBack?.()
  }

  const handleConfirm = () => {
    onConfirm?.(listChoosenUsers)
  }

  return (
    <div className="flex flex-col justify-between bg-white absolute min-w-[864px] max-w-[90%] max-h-[80%] top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 !z-40">
      <div className="border-gray-20 border-b p-4">
        <div className="flex justify-between items-center">
          <div className="text-xl text-gray-100">
            {isAddUser ? 'Thêm nhân sự' : 'Bỏ nhân sự'}
          </div>
        </div>
      </div>

      <div className="h-full overflow-y-auto flex flex-col grow">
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
            isMultiple={isMultiple}
          />
        )}
      </div>

      <div className="flex flex-wrap gap-2 justify-between p-4 border-gray-20 border-t">
        <Button outlined onClick={handleBack}>
          Huỷ
        </Button>

        <Button
          backgroundColor="#5A69CC"
          textColor="white"
          onClick={handleConfirm}
        >
          Lưu và quay lại
        </Button>
      </div>
    </div>
  )
}
