import { SelectChangeEvent } from '@mui/material/Select'
import { UploadImage } from '../../common/UploadImage'
import { Divider } from '@mui/material'
import { Input } from '../../common/Input'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { accountGeneralSchema } from '@/validation/account'
import { useEffect } from 'react'
import { useCreateUserStore } from '@/store/system-admin/createUserStore'
import { useSnackBarStore } from '@/store/snackBarStore'

type AccountForm = {
  username: string
  fullName: string
  email: string
  phoneNumber: string
}

export const AddNewAccount = () => {
  const [
    setNextCallback,
    accountGeneral,
    setAccountGeneral,
    file,
    setFile,
    nextStep
  ] = useCreateUserStore((state) => [
    state.setNextCallback,
    state.accountGeneral,
    state.setAccountGeneral,
    state.file,
    state.setFile,
    state.nextStep
  ])
  const [showError] = useSnackBarStore((state) => [state.error])

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<AccountForm>({
    mode: 'onSubmit',
    resolver: zodResolver(accountGeneralSchema)
  })

  const handleSuccess = (data: any) => {
    setAccountGeneral(data)
    nextStep()
  }
  const handleFail = () => {
    showError('Lỗi', 'Xin vui lòng kiểm tra lại thông tin!')
  }

  const handleNext = handleSubmit(handleSuccess, handleFail)

  useEffect(() => {
    setNextCallback(handleNext)
  }, [])

  return (
    <div className="w-full">
      <div className="flex justify-between items-stretch mt-2">
        <div className="grow basis-1 p-6">
          <UploadImage onChange={setFile} selectedFile={file} />
        </div>
        <div className="grow basis-1 p-6 flex flex-col gap-y-6">
          <div className="flex flex-col gap-2">
            <div className="flex gap-1">
              <div className="font-medium text-sm text-black">
                Tên tài khoản
              </div>
              <div className="text-red-500">*</div>
            </div>
            <Controller
              name="username"
              control={control}
              defaultValue={accountGeneral?.username}
              render={({ field: { value, onChange } }) => (
                <Input
                  type="text"
                  value={value}
                  onChange={onChange}
                  placeholder="Nhập tên đăng nhập"
                  customClassNames="w-full"
                  customInputClassNames="text-sm"
                  error={errors.username?.message}
                  clearable
                />
              )}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex gap-1">
              <div className="font-medium text-sm text-black">Họ tên</div>
              {/* <div className="text-red-500">*</div> */}
            </div>
            <Controller
              name="fullName"
              control={control}
              defaultValue={accountGeneral?.fullName}
              render={({ field: { value, onChange } }) => (
                <Input
                  type="text"
                  value={value}
                  onChange={onChange}
                  placeholder="Nhập họ và tên"
                  customClassNames="w-full"
                  customInputClassNames="text-sm"
                  error={errors.fullName?.message}
                  clearable
                />
              )}
            />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex gap-1">
              <div className="font-medium text-sm text-black">Email</div>
              {/* <div className="text-red-500">*</div> */}
            </div>
            <Controller
              name="email"
              control={control}
              defaultValue={accountGeneral?.email}
              render={({ field: { value, onChange } }) => (
                <Input
                  type="text"
                  value={value}
                  onChange={onChange}
                  placeholder="Nhập Email"
                  customClassNames="w-full"
                  customInputClassNames="text-sm"
                  error={errors.email?.message}
                  clearable
                />
              )}
            />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex gap-1">
              <div className="font-medium text-sm text-black">
                Số điện thoại
              </div>
              {/* <div className="text-red-500">*</div> */}
            </div>
            <Controller
              name="phoneNumber"
              control={control}
              defaultValue={accountGeneral?.phoneNumber}
              render={({ field: { value, onChange } }) => (
                <Input
                  type="text"
                  value={value}
                  onChange={onChange}
                  placeholder="Nhập số điện thoại"
                  customClassNames="w-full"
                  customInputClassNames="text-sm"
                  error={errors.phoneNumber?.message}
                  clearable
                />
              )}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
