import { Button } from '@/components/common/Button'
import { CommonTable } from '@/components/common/CommonTable'
import { Divider } from '@/components/common/Divider'
import { NoDataDialog } from '@/components/common/NoData'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { convertCommonErrorMessage, handleError } from '@/util/error'
import { ColumnDef } from '@tanstack/react-table'
import { get } from 'lodash'
import { X } from 'lucide-react'
import React from 'react'

type Props = {
  show?: boolean
  invalidData?: any[]
  validUsers?: any[]
  createUserErrors?: any[]
  onClose?: () => void
}
export const CreateUserResultModal = ({
  invalidData,
  validUsers,
  createUserErrors,
  show = false,
  onClose
}: Props) => {
  const successColumns: ColumnDef<any>[] = [
    {
      accessorKey: 'username',
      header: 'Tài khoản',
      cell: ({ row }: any) => get(row, 'original.username', '--')
    },
    {
      accessorKey: 'fullName',
      header: 'Họ tên',
      cell: ({ row }: any) => get(row, 'original.fullName', '--'),
      size: 200
    },
    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }: any) => get(row, 'original.email', '--')
    },
    {
      accessorKey: 'phoneNumber',
      header: 'Số điện thoại',
      cell: ({ row }: any) => get(row, 'original.phoneNumber', '--')
    }
  ]

  const importErrorColumns: ColumnDef<any>[] = [
    {
      accessorKey: 'UserName',
      header: 'Tên tài khoản',
      cell: (info: any) => info.getValue()
    },
    {
      accessorKey: 'Email',
      header: 'Email',
      cell: (info: any) => info.getValue()
    },
    {
      accessorKey: 'Error',
      header: 'Lỗi'
    }
  ]

  const createUserErrorColumns: ColumnDef<any>[] = [
    {
      accessorKey: 'UserName',
      header: 'Tên tài khoản',
      cell: ({ row }) => get(row, 'original.UserName', '--')
    },
    {
      accessorKey: 'Email',
      header: 'Email',
      cell: ({ row }) => get(row, 'original.Email', '--')
    },
    {
      id: 'Error',
      header: 'Lỗi',
      cell: ({ row }) => {
        const errorMessage = get(
          row,
          'original.error.message',
          'Lỗi không xác định'
        )
        return <div className="text-red-600">{errorMessage}</div>
      }
    }
  ]

  return (
    show && (
      <div className="fixed left-0 top-0 z-[100] flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto w-[50%] gap-y-5 rounded-xl bg-white text-center max-h-[80%]">
          <div className="flex p-4">
            <div className="text-lg grow text-center">
              Kết quả Import tài khoản từ Excel
            </div>
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2"
            >
              <X size={16} />
            </button>
          </div>
          <Divider />
          <div className="p-4">
            <Tabs defaultValue="create-success">
              <TabsList>
                <TabsTrigger value="create-success">
                  Tài khoản tạo thành công
                </TabsTrigger>
                <TabsTrigger value="create-error">
                  Lỗi tạo tài khoản
                </TabsTrigger>
                <TabsTrigger value="import-error">
                  Lỗi import dữ liệu
                </TabsTrigger>
              </TabsList>
              <TabsContent value="create-success" className="overflow-y-auto">
                {validUsers && validUsers.length > 0 ? (
                  <CommonTable
                    data={validUsers}
                    columns={successColumns}
                    manualPagination={false}
                    enableIndexColumn
                  />
                ) : (
                  <div className="py-8">
                    <NoDataDialog />
                  </div>
                )}
              </TabsContent>
              <TabsContent value="import-error" className="overflow-y-auto">
                {invalidData && invalidData.length > 0 ? (
                  <CommonTable
                    data={invalidData}
                    columns={importErrorColumns}
                    manualPagination={false}
                    enableIndexColumn
                  />
                ) : (
                  <div className="py-8">
                    <NoDataDialog />
                  </div>
                )}
              </TabsContent>
              <TabsContent value="create-error" className="overflow-y-auto">
                {createUserErrors && createUserErrors.length > 0 ? (
                  <CommonTable
                    data={createUserErrors}
                    columns={createUserErrorColumns}
                    manualPagination={false}
                    enableIndexColumn
                  />
                ) : (
                  <div className="py-8">
                    <NoDataDialog />
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
          <div className="flex justify-center gap-x-5 mb-6">
            <Button onClick={onClose} outlined className="border-gray-300">
              Đóng
            </Button>
          </div>
        </div>
      </div>
    )
  )
}
