'use client'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { changeUserPassword } from '@/request/user'
import { useUserAdminStore } from '@/store/category-management/userAdminStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { AccountPasswordForm } from '@/types/user'
import { accountPasswordSchema } from '@/validation/account'
import { zodResolver } from '@hookform/resolvers/zod'
import React, { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

export const PasswordTab = () => {
  const [loading, setLoading] = useState(false)
  const [currentUser, toggleDrawer] = useUserAdminStore((state) => [
    state.selectedUser,
    state.toggleDrawer
  ])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<AccountPasswordForm>({
    mode: 'onSubmit',
    resolver: zodResolver(accountPasswordSchema)
  })

  const handleUpdatePassword = async (data: any) => {
    setLoading(true)
    try {
      if (!currentUser || !currentUser.id) {
        showError('Lỗi', 'Cập nhật không thành công')
        return
      }
      const res = await changeUserPassword(
        currentUser.id!,
        data.newPassword,
        data.confirmPassword
      )
      showSuccess('Thành công', 'Cập nhật thành công!')
      toggleDrawer()
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Cập nhật không thành công')
    } finally {
      setLoading(false)
    }
  }

  const renderActions = (
    <div className="flex justify-between mt-6 absolute bottom-0 w-full border-t border-gray-20 px-6 py-4 bg-white">
      <Button outlined onClick={toggleDrawer}>
        Thoát
      </Button>

      <div className="flex justify-end gap-2">
        <Button
          backgroundColor="#5A69CC"
          textColor="white"
          onClick={handleSubmit(handleUpdatePassword)}
        >
          Cập nhật
        </Button>
      </div>
    </div>
  )

  return (
    <div>
      {renderActions}
      <div className="p-6">
        <div className="flex flex-col gap-2 w-full">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">Mật khẩu mới</div>
            <div className="text-red-500">*</div>
          </div>
          <Controller
            name="newPassword"
            control={control}
            render={({ field: { value, onChange, disabled } }) => (
              <Input
                type="password"
                value={value}
                onChange={onChange}
                customClassNames="w-full"
                customInputClassNames="text-sm"
                error={errors.newPassword?.message}
              />
            )}
          />
        </div>
        <div className="flex flex-col gap-2 w-full mt-6">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">
              Nhập lại mật khẩu mới
            </div>
            <div className="text-red-500">*</div>
          </div>
          <Controller
            name="confirmPassword"
            control={control}
            render={({ field: { value, onChange, disabled } }) => (
              <Input
                type="password"
                value={value}
                onChange={onChange}
                customClassNames="w-full"
                customInputClassNames="text-sm"
                error={errors.confirmPassword?.message}
              />
            )}
          />
        </div>
      </div>
    </div>
  )
}
