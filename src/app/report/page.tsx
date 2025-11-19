'use client'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import MenuLayout from '@/components/layout/MenuLayout'
import { PageContent } from '@/components/layout/PageContent'
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import React, { useState } from 'react'
import { InputReportContent } from '@/components/report/InputReportContent'
import { ScanVerificationReportContent } from '@/components/report/ScanVerificationReportContent'
import { InputVerificationReportContent } from '@/components/report/InputVerificationReportContent'
import { ScanReportContent } from '@/components/report/ScanReportContent'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/common/Button'
import { useLoadingStore } from '@/store/loadingStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { handleError } from '@/util/error'
import {
  exportDiaryReport,
  exportInputReport,
  exportScanReport
} from '@/request/storeUnit'
import { localStorageHelper } from '@/util/local-storage'
import { PROJECT_ID_KEY } from '@/const/project'
import { useProjectStore } from '@/store/projectStore'
import { ExportReportPanel } from '@/components/report/ExportReportPanel'

const Report = () => {
  const [exportReport, setExportReport] = useState(false)
  const [exportScanReport, setExportScanReport] = useState(false)

  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])
  const currentProject = useProjectStore((state) => state.currentProject)

  const handleExportScanReport = () => {
    setExportReport(true)
    setExportScanReport(true)
  }

  const handleExportInputReport = () => {
    setExportReport(true)
    setExportScanReport(false)
  }

  const handleDownloadFile = (name: string, blob: any) => {
    const pdfUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = pdfUrl
    link.download = name // specify the filename
    link.click()
  }

  const handleExportDiaryReport = async () => {
    if (!currentProject) {
      showError('Lỗi', 'Không tìm thấy dự án')
      return
    }
    showLoading(
      'Đang xuất báo cáo... Thời gian xử lý có thể mất vài phút (tối đa 30 phút), vui lòng không tắt trình duyệt'
    )
    try {
      const res = await exportDiaryReport(currentProject.id)
      handleDownloadFile('Nhật ký thi công.xlsx', res)
    } catch (error) {
      console.error(error)
      showError('Lỗi', handleError(error))
    } finally {
      hideLoading()
    }
  }

  const content = (
    <div className="w-full h-full p-8 overflow-y-auto">
      <Tabs defaultValue="SCAN">
        <TabsList>
          <TabsTrigger value="SCAN">Scan</TabsTrigger>
          <TabsTrigger value="INPUT_FILE">Nhập liệu</TabsTrigger>
          {/* <TabsTrigger value="SCAN_FILE_VERIFICATION">
            Kiểm duyệt Scan
          </TabsTrigger>
          <TabsTrigger value="INPUT_FILE_VERIFICATION">
            Kiểm duyệt Nhập liệu
          </TabsTrigger> */}
        </TabsList>
        <TabsContent value="SCAN">
          <ScanReportContent />
        </TabsContent>
        <TabsContent value="INPUT_FILE">
          <InputReportContent />
        </TabsContent>
        {/* <TabsContent value="SCAN_FILE_VERIFICATION">
          <ScanVerificationReportContent />
        </TabsContent>
        <TabsContent value="INPUT_FILE_VERIFICATION">
          <InputVerificationReportContent />
        </TabsContent> */}
      </Tabs>
    </div>
  )

  const actions = (
    <div className="flex items-center gap-x-3">
      <Button
        onClick={handleExportDiaryReport}
        backgroundColor="#5A69CC"
        textColor="white"
      >
        Nhật ký thi công
      </Button>
      <Button
        onClick={handleExportScanReport}
        backgroundColor="#5A69CC"
        textColor="white"
      >
        Báo cáo Scan tài liệu
      </Button>
      <Button
        onClick={handleExportInputReport}
        backgroundColor="#5A69CC"
        textColor="white"
      >
        Báo cáo nhập liệu
      </Button>
    </div>
  )
  return (
    <AuthenticatedGuard>
      <MenuLayout>
        <LocalizationProvider dateAdapter={AdapterMoment}>
          <ExportReportPanel
            show={exportReport}
            onClose={() => setExportReport(false)}
            isScanReport={exportScanReport}
          />
          <PageContent title="Báo cáo chung" actions={actions}>
            {content}
          </PageContent>
        </LocalizationProvider>
      </MenuLayout>
    </AuthenticatedGuard>
  )
}

export default Report
