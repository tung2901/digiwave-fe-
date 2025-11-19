'use client'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { MainPageLayout } from '@/components/layout/MainPageLayout'
import { InfoTab } from '@/components/system-administration/drawer/InfoTab'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AccountInfoTab } from '@/components/user-information/AccountInfoTab'
import { PasswordTab } from '@/components/user-information/PasswordTab'
import { useUserInformation } from '@/hooks/user-information/useUserInformation'
import { useUserStore } from '@/store/user/userStore'
import { AccountForm } from '@/types/user'
import { CardContent } from '@mui/material'
import React from 'react'

const UserInformationPage = () => {
  const { handleUpdateUser, handleUpdatePassword } = useUserInformation()

  return (
    <AuthenticatedGuard>
      <MainPageLayout
        title={'Thông tin người dùng'}
        subtitle="Quản lý thông tin người dùng"
      >
        <Tabs defaultValue="account" className="w-[480px] mx-auto">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="account">Tài khoản</TabsTrigger>
            <TabsTrigger value="password">Mật khẩu</TabsTrigger>
          </TabsList>
          <TabsContent value="account" className="relative">
            <AccountInfoTab handleUpdateUser={handleUpdateUser} />
          </TabsContent>
          <TabsContent value="password">
            <PasswordTab handleUpdatePassword={handleUpdatePassword} />
          </TabsContent>
        </Tabs>
      </MainPageLayout>
    </AuthenticatedGuard>
  )
}

export default UserInformationPage
