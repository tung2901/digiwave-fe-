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
import { InputReportContent } from '@/components/report/InputReportContent'

export default function DataInputReport() {
  const [drawer, setDrawer] = useScanStore((state) => [
    state.drawer,
    state.setDrawer
  ])

  const content = (
    <div className="w-full !max-h-full h-max overflow-y-auto">
      <InputReportContent />
    </div>
  )
  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.INPUT_REPORT}>
        <MenuLayout>
          <Drawer
            drawerOpen={drawer}
            toggleDrawer={() => setDrawer(false)}
            drawerContent={<UploadFileDrawer></UploadFileDrawer>}
            isPersist
          >
            <LocalizationProvider dateAdapter={AdapterMoment}>
              <PageContent customClassName='p-8' title={'Báo cáo nhập liệu'}>{content}</PageContent>
            </LocalizationProvider>
          </Drawer>
        </MenuLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}
