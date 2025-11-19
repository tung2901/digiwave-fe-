import { User } from '@/types/user'
import React from 'react'
import { UserAvatar } from '../common/UserAvatar'
import { get } from 'lodash'
import { CircleMinus, CirclePlus } from 'lucide-react'

type Props = {
  user: User
  isAdd: boolean
  onHandleClick: (id: number) => void
  enableAction?: boolean
}

export const UserItem = ({
  user,
  isAdd = true,
  onHandleClick,
  enableAction = true
}: Props) => {
  return (
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-x-3 py-2">
        <UserAvatar url={get(user, 'avatar.url')} size={30} />
        <div className="text-sm">{user.username}</div>
      </div>
      {isAdd && enableAction && (
        <CirclePlus
          size={16}
          className="cursor-pointer"
          onClick={() => onHandleClick(user.id)}
          color="#5A69CC"
        />
      )}
      {!isAdd && (
        <CircleMinus
          size={16}
          className="cursor-pointer"
          onClick={() => onHandleClick(user.id)}
          color="#969699"
        />
      )}
    </div>
  )
}
