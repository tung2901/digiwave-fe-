import { Button } from '@/components/common/Button'
import { CommonTable } from '@/components/common/CommonTable'
import { Divider } from '@/components/common/Divider'
import { NoDataDialog } from '@/components/common/NoData'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StoreUnit } from '@/types/storeUnit'
import { convertCommonErrorMessage, handleError } from '@/util/error'
import { get } from 'lodash'
import { X } from 'lucide-react'
import React, { useMemo } from 'react'
import { FilePDFIconSvg } from './FilePDFSvg'
import { truncateString } from '@/lib/utils'
import { CommonTooltip } from '../ui/tooltip'

type Props = {
  show?: boolean
  successUnits: StoreUnit[]
  fileErrors: {
    [key: number]: {
      unit: StoreUnit
      error: any
    }
  }
  onClose?: () => void
}
export const FilesActionResultModal = ({
  show = false,
  onClose,
  successUnits,
  fileErrors
}: Props) => {
  const errors = useMemo(() => {
    if (!fileErrors) return []
    return Object.values(fileErrors)
  }, [fileErrors]) as {
    unit: StoreUnit
    error: any
  }[]

  const renderSuccessContent = () => {
    if (!successUnits || successUnits.length === 0) {
      return <NoDataDialog />
    } else
      return (
        <>
          <div className="mb-4 text-sm">
            Đã thực hiện thành công {successUnits.length} tài liệu sau:
          </div>
          <Divider />
          <div className="mt-4 flex flex-col gap-y-3 overflow-y-auto">
            {successUnits.map((file, index) => (
              <div className="flex gap-x-3 w-full" key={file.id}>
                <div className="min-w-4">{index + 1}.</div>
                <div className="grow">
                  <div className="flex gap-x-3 items-start">
                    <div className="pt-0.5">
                      <FilePDFIconSvg
                        color="#7D7D80"
                        size={16}
                      ></FilePDFIconSvg>
                    </div>
                    <div className="text-start font-medium text-sm">
                      {file.name}
                    </div>
                  </div>
                  <div className="text-sm text-start text-gray-70 mt-1">
                    <CommonTooltip content={file.path}>
                      {truncateString(file.path, 48, 24, 24)}
                    </CommonTooltip>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )
  }

  const renderErrorContent = () => {
    if (!errors || errors.length === 0) {
      return <NoDataDialog title="Không có tài liệu chuyển thành công" />
    } else
      return errors.map((error, index) => {
        const file = get(error, 'unit') as StoreUnit
        if (!file) return
        return (
          <div className="grid grid-cols-4 gap-3" key={index}>
            <div className="col-span-3 flex gap-x-3">
              <div className="min-w-4">{index + 1}.</div>
              <div className="grow ">
                <div className="flex gap-x-3 items-start">
                  <div className="pt-0.5">
                    <FilePDFIconSvg color="#7D7D80" size={16}></FilePDFIconSvg>
                  </div>
                  <div className="text-start font-medium text-sm">
                    {file.name}
                  </div>
                </div>
                <div className="text-sm text-start text-gray-70 mt-1">
                  <CommonTooltip content={file.path}>
                    {truncateString(file.path, 48, 24, 24)}
                  </CommonTooltip>
                </div>
              </div>
            </div>
            <div className="col-span-1">
              <div className="text-red-500 text-sm text-start">
                {convertCommonErrorMessage(error.error)}
              </div>
            </div>
          </div>
        )
      })
  }

  return (
    show && (
      <div className="fixed left-0 top-0 z-[100] flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto w-[60%] gap-y-5 rounded-xl bg-white text-center max-h-[80%]">
          <div className="flex p-4">
            <div className="text-lg font-semibold grow text-start">
              Kết quả hành động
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
          <div className="p-4 h-[calc(77vh-61px-42px)]">
            <Tabs defaultValue="clone-error" className="h-full">
              <TabsList>
                <TabsTrigger value="clone-success">Thành công</TabsTrigger>
                <TabsTrigger value="clone-error">Thất bại</TabsTrigger>
              </TabsList>
              <TabsContent
                value="clone-success"
                className="h-[calc(100%-40px)] overflow-y-auto"
              >
                <div className="p-4 h-full">{renderSuccessContent()}</div>
              </TabsContent>
              <TabsContent
                value="clone-error"
                className="h-[calc(100%-40px)] overflow-y-auto"
              >
                <div className="p-4 h-full">
                  {errors.length > 0 ? (
                    <>
                      <div className="text-center text-sm mb-1">
                        {errors.length} tài liệu dưới đây gặp lỗi trong quá
                        trình thực hiện hành động.
                      </div>
                      <div className="text-center text-sm mb-4">
                        Vui lòng kiểm tra lại!
                      </div>
                      <Divider />
                      <div className="mt-4 h-[calc(100%-60px)] overflow-auto">
                        {renderErrorContent()}
                      </div>
                    </>
                  ) : (
                    <div className="text-center text-lg mb-4">
                      Không có lỗi nào xảy ra trong quá trình thực hiện hành
                      động.
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
          <div className="flex justify-center gap-x-5 mb-6">
            <Button onClick={onClose} outlined className="border-gray-300">
              Đã hiểu
            </Button>
          </div>
        </div>
      </div>
    )
  )
}
