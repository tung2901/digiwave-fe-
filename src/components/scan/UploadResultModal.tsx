import { Button } from '@/components/common/Button'
import { Divider } from '@/components/common/Divider'
import { NoDataDialog } from '@/components/common/NoData'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { get } from 'lodash'
import { X } from 'lucide-react'
import React, { useMemo, useState } from 'react'
import { FilePDFIconSvg } from './FilePDFSvg'
import { truncateString } from '@/lib/utils'
import { CommonTooltip } from '../ui/tooltip'
import { DEFAULT_FILE_PER_PAGE } from '@/const/file'
import Paginator from '../common/Paginator'

type Props = {
  show?: boolean
  errorFiles: any
  successFiles: any
  onClose?: () => void
}
export const UploadResultModal = ({
  show = false,
  onClose,
  errorFiles,
  successFiles
}: Props) => {
  const errors = Object.values(errorFiles)
  const successes = Object.values(successFiles)

  //Error pagination
  const [errorPage, setErrorPage] = useState(1)
  const [errorItemPerPage, setErrorItemPerPage] = useState(9)
  const totalErrorPages = useMemo(() => {
    return Math.ceil(errors.length / errorItemPerPage)
  }, [errorItemPerPage, errors.length])
  const slicedErrors = useMemo(() => {
    if (!errors || errors.length === 0) return []
    return errors.slice(
      (errorPage - 1) * errorItemPerPage,
      errorPage * errorItemPerPage
    )
  }, [errorPage, errorItemPerPage, errors])

  //Success pagination
  const [successPage, setSuccessPage] = useState(1)
  const [successItemPerPage, setSuccessItemPerPage] = useState(9)
  const totalSuccessPages = useMemo(() => {
    return Math.ceil(successes.length / successItemPerPage)
  }, [successItemPerPage, successes.length])
  const slicedSuccesses = useMemo(() => {
    if (!successes || successes.length === 0) return []
    return successes.slice(
      (successPage - 1) * successItemPerPage,
      successPage * successItemPerPage
    )
  }, [successPage, successItemPerPage, successes])

  const renderSuccessContent = () => {
    if (!successes || successes.length === 0) {
      return <NoDataDialog />
    } else
      return (
        <>
          <div className="mb-4 text-sm font-semibold">
            Đã thực hiện tải lên thành công {successes.length} tài liệu
          </div>
          <Divider />
          <div className="mt-4 flex flex-col gap-y-3 overflow-y-auto">
            {slicedSuccesses.map((file, index) => {
              return (
                <div className="flex gap-x-3 w-full" key={index}>
                  <div className="min-w-4">{index + 1}.</div>
                  <div className="grow">
                    <div className="flex gap-x-3 items-start">
                      <div className="pt-0.5">
                        <FilePDFIconSvg
                          color="green"
                          size={16}
                        ></FilePDFIconSvg>
                      </div>
                      <div className="text-start font-medium text-sm">
                        {get(file, 'name', 'Tài liệu')}
                      </div>
                    </div>
                    <div className="text-sm text-start text-gray-70 mt-1">
                      <CommonTooltip
                        content={get(file, 'webkitRelativePath', 'Đường dẫn')}
                      >
                        {get(file, 'webkitRelativePath')
                          ? truncateString(
                              get(file, 'webkitRelativePath', ''),
                              48,
                              24,
                              24
                            )
                          : 'Đường dẫn'}
                      </CommonTooltip>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )
  }

  const renderErrorContent = () => {
    if (!errors || errors.length === 0) {
      return <NoDataDialog title="Không có tài liệu chuyển thành công" />
    } else
      return slicedErrors.map((error, index) => {
        const file = get(error, 'file')
        const errorMsg = get(error, 'error')
        if (!file) return
        return (
          <div className="grid grid-cols-4 gap-3" key={index}>
            <div className="col-span-3 flex gap-x-3">
              <div className="min-w-4">{index + 1}.</div>
              <div className="grow ">
                <div className="flex gap-x-3 items-start">
                  <div className="pt-0.5">
                    <FilePDFIconSvg color="red" size={16}></FilePDFIconSvg>
                  </div>
                  <div className="text-start font-medium text-sm">
                    {get(file, 'name', 'Tài liệu')}
                  </div>
                </div>
                <div className="text-sm text-start text-gray-70 mt-1">
                  <CommonTooltip
                    content={get(file, 'webkitRelativePath', 'Đường dẫn')}
                  >
                    {get(file, 'webkitRelativePath')
                      ? truncateString(
                          get(file, 'webkitRelativePath', ''),
                          48,
                          24,
                          24
                        )
                      : 'Đường dẫn'}
                  </CommonTooltip>
                </div>
              </div>
            </div>
            <div className="col-span-1">
              <div className="text-red-500 text-sm text-start">{errorMsg}</div>
            </div>
          </div>
        )
      })
  }

  return (
    show && (
      <div className="fixed left-0 top-0 z-[100] flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto w-[60%] rounded-xl bg-white text-center min-h-fit max-h-80% flex flex-col">
          <div className="flex p-4">
            <div className="text-lg font-semibold grow text-start">
              Kết quả tải lên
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
          <div className="p-4 grow">
            <Tabs defaultValue="clone-error" className="h-full">
              <TabsList>
                <TabsTrigger value="clone-success">Thành công</TabsTrigger>
                <TabsTrigger value="clone-error">Thất bại</TabsTrigger>
              </TabsList>
              <TabsContent
                value="clone-success"
                className="h-[calc(100%-40px)] overflow-y-auto"
              >
                <div className="p-4 flex flex-col gap-y-2 grow">
                  {renderSuccessContent()}
                </div>
                <div className="mt-6">
                  <Paginator
                    currentPage={successPage}
                    totalPages={totalSuccessPages}
                    onPageChange={setSuccessPage}
                    showPreviousNext={true}
                  />
                </div>
              </TabsContent>
              <TabsContent
                value="clone-error"
                className="h-[calc(100%-40px)] overflow-y-auto"
              >
                <div className="p-2">
                  {errors.length > 0 ? (
                    <>
                      <div className="text-center text-sm mb-1 font-semibold">
                        {errors.length} tài liệu dưới đây gặp lỗi trong quá
                        trình tải lên
                      </div>
                      <div className="text-center text-sm mb-4">
                        Vui lòng kiểm tra lại!
                      </div>
                      <Divider />
                      <div className="mt-4 h-[calc(100%-60px)] flex flex-col gap-y-3 overflow-y-auto">
                        {renderErrorContent()}
                      </div>
                      <div className="mt-6">
                        <Paginator
                          currentPage={errorPage}
                          totalPages={totalErrorPages}
                          onPageChange={setErrorPage}
                          showPreviousNext={true}
                        />
                      </div>
                    </>
                  ) : (
                    <div className="text-center text-lg mb-4">
                      Không có lỗi nào xảy ra trong quá trình tải lên tài liệu
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
          <div className="flex justify-center gap-x-5 mb-6 border-t border-gray-20 pt-4">
            <Button
              onClick={onClose}
              outlined
              className="border-gray-300 rounded-md"
            >
              Đã hiểu
            </Button>
          </div>
        </div>
      </div>
    )
  )
}
