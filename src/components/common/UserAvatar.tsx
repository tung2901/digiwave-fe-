import { UserCircle2 } from 'lucide-react'
import React, { useEffect } from 'react'
import Image from 'next/image'
import { isURL } from 'validator'
import { BACKEND_BASE_URL } from '@/const/url'

type Props = {
  url?: string
  size?: number
}

export const UserAvatar = ({ url, size = 64 }: Props) => {
  const imageUrl = `${BACKEND_BASE_URL}${url}`

  return url ? (
    <div
      className="rounded-full overflow-hidden"
      style={{
        width: size,
        height: size
      }}
    >
      <Image src={imageUrl} alt="avatar" width={size} height={size} />
    </div>
  ) : (
    <UserCircle2 size={size} color="#E1E2E5" />
  )
}
