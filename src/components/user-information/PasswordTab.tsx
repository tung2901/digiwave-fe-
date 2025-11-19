'use client'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { AccountPasswordForm } from '@/types/user'
import { accountPasswordSchema } from '@/validation/account'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import React from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Card, CardContent, CardFooter } from '../ui/card'
import { Divider } from '../common/Divider'

type Props = {
  handleUpdatePassword: (data: any) => void
}
export const PasswordTab = ({ handleUpdatePassword }: Props) => {
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<AccountPasswordForm>({
    mode: 'onSubmit',
    resolver: zodResolver(accountPasswordSchema)
  })
  const router = useRouter()

  const handleBack = () => {
    router.back()
  }

  const renderActions = (
    <div className="flex justify-between w-full bg-white">
      <Button outlined onClick={handleBack}>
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
    <Card>
      <CardContent className="!p-6">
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
      </CardContent>
      <Divider />
      <CardFooter className="mt-6">{renderActions}</CardFooter>
    </Card>
  )
}
