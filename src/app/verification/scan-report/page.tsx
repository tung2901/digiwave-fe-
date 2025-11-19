"use client";
import MenuLayout from "@/components/layout/MenuLayout";
import { Drawer } from "@/components/common/Drawer";
import { useScanStore } from "@/store/scan/scanStore";
import { UploadFileDrawer } from "@/components/scan/UploadFileDrawer";
import { PageContent } from "@/components/layout/PageContent";
import { StatisticCard } from "@/components/report/StatisticCard";
import { AuthenticatedGuard } from "@/components/hoc/AuthenticatedGuard";
import { RoleGuard } from "@/components/hoc/RoleGuard";
import { ROLE_CODE } from "@/types/applicationRole";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { useMemo } from "react";
import { FileAction } from "@/types/file";
import { get } from "lodash";
import moment from "moment";
import { StatisticVerification } from "@/components/verification/report/StatisticVerification";
import { useScanVerificationReport } from "@/hooks/verification/report/useScanVerificationReport";
import { ScanVerificationReportContent } from "@/components/report/ScanVerificationReportContent";

export default function ScanVerificationReport() {
  const [drawer, setDrawer] = useScanStore((state) => [
    state.drawer,
    state.setDrawer,
  ]);

  const content = useMemo(
    () => (
      <div className="w-full !max-h-full h-max overflow-y-auto">
        <ScanVerificationReportContent />
      </div>
    ),
    []
  );
  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.VERIFICATION_SCAN_REPORT}>
        <MenuLayout>
          <Drawer
            drawerOpen={drawer}
            toggleDrawer={() => setDrawer(false)}
            drawerContent={<UploadFileDrawer></UploadFileDrawer>}
            isPersist
          >
            <LocalizationProvider dateAdapter={AdapterMoment}>
              <PageContent customClassName='p-8' title={"Báo cáo kiểm duyệt scan"}>
                {content}
              </PageContent>
            </LocalizationProvider>
          </Drawer>
        </MenuLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  );
}
