"use client";
import MenuLayout from "@/components/layout/MenuLayout";
import { Drawer } from "@/components/common/Drawer";
import { useScanStore } from "@/store/scan/scanStore";
import { UploadFileDrawer } from "@/components/scan/UploadFileDrawer";
import { PageContent } from "@/components/layout/PageContent";
import {
  CircleCheckBig,
  FileScan,
  FolderInput,
  ScanText,
  X,
} from "lucide-react";
import { StatisticCard } from "@/components/report/StatisticCard";
import { AuthenticatedGuard } from "@/components/hoc/AuthenticatedGuard";
import { RoleGuard } from "@/components/hoc/RoleGuard";
import { ROLE_CODE } from "@/types/applicationRole";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { StatisticPersonalTab } from "@/components/scan/reports/StatisticPersonalTab";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { useMemo } from "react";
import { FileAction } from "@/types/file";
import { get } from "lodash";
import moment from "moment";
import { StatisticVerification } from "@/components/verification/report/StatisticVerification";
import { useInputVerificationReport } from "@/hooks/verification/report/useInputVerificationReport";
import { InputVerificationReportContent } from "@/components/report/InputVerificationReportContent";

export default function InputVerificationReport() {
  const [drawer, setDrawer] = useScanStore((state) => [
    state.drawer,
    state.setDrawer,
  ]);

  const content = useMemo(
    () => (
      <div className="w-full !max-h-full h-max overflow-y-auto">
        <InputVerificationReportContent />
      </div>
    ),
    []
  );
  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.VERIFICATION_INFORMATION_REPORT}>
        <MenuLayout>
          <Drawer
            drawerOpen={drawer}
            toggleDrawer={() => setDrawer(false)}
            drawerContent={<UploadFileDrawer></UploadFileDrawer>}
            isPersist
          >
            <LocalizationProvider dateAdapter={AdapterMoment}>
              <PageContent customClassName="p-8" title={"Báo cáo kiểm duyệt nhập liệu"}>
                {content}
              </PageContent>
            </LocalizationProvider>
          </Drawer>
        </MenuLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  );
}
