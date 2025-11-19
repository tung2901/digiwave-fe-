import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { LottieAnim } from './LottieAnim'
import { useSnackBarStore } from '@/store/snackBarStore'
import { FileStatus, FileType } from '@/types/file'
import { FileUp, X } from 'lucide-react'
import { PdfViewer } from './PdfViewer'
import { get } from 'lodash'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Card, CardContent } from '../ui/card'
import { ErrorChip, StatusChip } from './StatusChip'
import moment from 'moment'
import { NoDataDialog } from './NoData'
import { MenuItem } from './Dropdown'
import { downloadFile } from '@/request/storeUnit'
import { StoreUnit } from '@/types/storeUnit'
import { useUserStore } from '@/store/user/userStore'

type Props = {
  onClose: () => void
  onReUpload?: (files: FileList | null) => void
  show: boolean
  file?: StoreUnit
}

export const PDFViewerDialog = ({ show, file, onClose, onReUpload }: Props) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fileUrl, setFileUrl] = useState('')

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const [isSuperAdmin, isProjectAdmin, isProjectScanAdjust] = useUserStore(
    (state) => [
      state.isSuperAdmin,
      state.isProjectAdmin,
      state.isProjectScanAdjust
    ]
  )

  const handleLoadFile = useCallback(async () => {
    if (!file) {
      showError('Lỗi', 'Không thể tải file!')
      return
    }
    setLoading(true)
    try {
      const res = await downloadFile(file.id!)
      const uri = URL.createObjectURL(res)
      setFileUrl(uri)
    } catch (error) {
      showError('Lỗi', 'Không thể tải file!')
    } finally {
      setLoading(false)
    }
  }, [file, showError])

  const handleReUpload = (files: FileList | null) => {
    onReUpload && onReUpload(files)
    onClose()
  }

  const disableReupload = useMemo(() => {
    if (!isSuperAdmin() && !isProjectAdmin() && !isProjectScanAdjust())
      return true

    if (
      isProjectScanAdjust() &&
      (file?.status === FileStatus.VERIFICATION_SCAN ||
        file?.status === FileStatus.PENDING_VERIFICATION_SCAN)
    )
      return false

    if (
      file?.status !== FileStatus.SCAN &&
      file?.status !== FileStatus.PENDING_VERIFICATION_SCAN
    )
      return true
    return false
  }, [file?.status, isProjectAdmin, isProjectScanAdjust, isSuperAdmin])

  useEffect(() => {
    if (file) handleLoadFile()
  }, [file, handleLoadFile])

  const buildContent = (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center border-gray-20 border-b p-4">
        {/* <div className="text-lg text-gray-100">{file?.name ?? 'Xem file'}</div> */}
        <div className="text-lg text-gray-100">{get(file, 'path', '')}</div>
        <div
          onClick={!loading ? onClose : undefined}
          className="cursor-pointer"
        >
          <X size={20} color="#969699" />
        </div>
      </div>
      <div className="grid grid-cols-6 grow divide-x h-[calc(100%-61px)]">
        <div className="text-gray-100 col-span-4 overflow-y-auto">
          {fileUrl && <PdfViewer fileUrl={fileUrl} />}
        </div>
        <div className="col-span-2 p-4">
          <Tabs defaultValue="file-info">
            <TabsList>
              <TabsTrigger value="file-info">Thông tin file</TabsTrigger>
              <TabsTrigger value="error-info">Chi tiết lỗi</TabsTrigger>
            </TabsList>
            <TabsContent value="file-info">
              <Card>
                <CardContent className="text-left p-4">
                  <div>
                    <div className="font-semibold text-sm">Tên file:</div>
                    <div className="text-sm">{file?.name}</div>
                  </div>
                  {(isProjectAdmin() ||
                    isSuperAdmin() ||
                    isProjectScanAdjust()) && (
                    <div className="mt-4">
                      <div className="font-semibold text-sm">Trạng thái:</div>
                      <div className="flex mt-1 gap-x-1.5">
                        <StatusChip status={file?.status ?? FileStatus.SCAN} />
                        {file?.inputDataError && (
                          <ErrorChip status="Kiểm duyệt thất bại" />
                        )}
                      </div>
                    </div>
                  )}
                  <div className="mt-4">
                    <div className="font-semibold text-sm">Ngày upload:</div>
                    <div className="text-sm">
                      {moment(file?.createdAt).format('DD/MM/yyyy')}
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="font-semibold text-sm">Người upload:</div>
                    <div className="text-sm">
                      {get(file, 'uploader.username', '--')}
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="font-semibold text-sm">
                      Người nhập liệu:
                    </div>
                    <div className="text-sm">
                      {get(file, 'userInput.username', '--')}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="error-info">
              <Card>
                <CardContent className="text-left text-sm p-4">
                  <div className="font-semibold mb-2">Lý do:</div>
                  {file?.scanError ? (
                    <div className="flex flex-col gap-y-1.5">
                      {typeof file?.scanError === 'string'
                        ? get(JSON.parse(file.scanError), 'reasons', []).map(
                            (error: string) => <div key={error}>- {error}</div>
                          )
                        : get(file, 'scanError.reasons', []).map(
                            (error: string) => <div key={error}>- {error}</div>
                          )}
                      {get(file, 'scanError.description', '--') && (
                        <div>
                          <div className="font-semibold mb-2">Lý do khác:</div>
                          <div
                            dangerouslySetInnerHTML={{
                              __html:
                                typeof file?.scanError === 'string'
                                  ? JSON.parse(file?.scanError).description
                                  : get(file, 'scanError.description', '--')
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <NoDataDialog title="Không có chi tiết" />
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          {onReUpload && !disableReupload && (
            <div className="mt-4 flex items-center justify-center mx-auto">
              {/* <Button backgroundColor="#5A69CC" textColor="white"> */}
              <MenuItem
                label={'Tải lại file'}
                icon={<FileUp size={16} color="#7d7d80" />}
                isFileInput={true}
                isMultiple={true}
                onFileChange={(files) => handleReUpload(files)}
                acceptType={'.pdf'}
                className="border boder-gray-50 rounded"
              ></MenuItem>
              {/* </Button> */}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="bg-white absolute w-[90%] h-[88%] text-center top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 !z-40">
          {loading ? <LottieAnim /> : buildContent}
        </div>
      </div>
    )
  )
}
