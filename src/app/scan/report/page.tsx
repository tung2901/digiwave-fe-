'use client'
import MenuLayout from '@/components/layout/MenuLayout'
import { Drawer } from '@/components/common/Drawer'
import { useScanStore } from '@/store/scan/scanStore'
import { UploadFileDrawer } from '@/components/scan/UploadFileDrawer'
import { PageContent } from '@/components/layout/PageContent'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment'
import { ScanReportContent } from '@/components/report/ScanReportContent'

export default function ScanReport() {
  const [drawer, setDrawer] = useScanStore((state) => [
    state.drawer,
    state.setDrawer
  ])
  const content = (
    <div className="w-full h-full overflow-y-auto">
      <ScanReportContent />
    </div>
  )
  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.SCAN_REPORT}>
        <MenuLayout>
          <LocalizationProvider dateAdapter={AdapterMoment}>
            <PageContent customClassName='p-8' title={'Báo cáo scan tài liệu'}>{content}</PageContent>
          </LocalizationProvider>
        </MenuLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}
