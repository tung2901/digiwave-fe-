import { User } from '@/types/user'
import React from 'react'
import { UserAvatar } from '../common/UserAvatar'
import { get } from 'lodash'

type Props = {
  user: User
}

export const UserChip = ({ user }: Props) => {
  return (
    <div className="flex items-center gap-x-1 rounded-badge bg-blue-50 text-white text-xs px-2 py-1 w-fit">
      <UserAvatar url={get(user, 'avatar.url')} size={16} />
      <div className="text-xs">{user.username}</div>
    </div>
  )
}
