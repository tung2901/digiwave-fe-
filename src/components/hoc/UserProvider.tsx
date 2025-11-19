import LoadingPage from '@/app/loading'
import { getMyUserInfo } from '@/request/user'
import { useUserStore } from '@/store/user/userStore'
import qs from 'qs'
import React, { PropsWithChildren, useEffect, useState } from 'react'

export const UserProvider = ({ children }: PropsWithChildren) => {
  const [loading, setLoading] = useState(false)
  const setUserInfo = useUserStore((state) => state.setUserInfo)

  const handleUpdateUserInfo = async () => {
    try {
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
      if (res) {
        setUserInfo(res)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  // useEffect(() => {
  //   handleUpdateUserInfo()
  // }, [])

  return loading ? <LoadingPage /> : children
}
