"use client";
import { ReceivedFileModal } from "@/components/verification/ReceivedFileModal";
import { RequireRescanFileModal } from "@/components/verification/RequireRescanFileModal";
import { ReviewFileModal } from "@/components/verification/ReviewFileModal";
import { Button } from "@/components/common/Button";
import { CommonTable } from "@/components/common/CommonTable";
import { InputField } from "@/components/common/InputField";
import { LoadingAnim } from "@/components/common/LoadingAnim";
import MenuLayout from "@/components/layout/MenuLayout";
import { PageContent } from "@/components/layout/PageContent";
import { useVerificationScan } from "@/hooks/verification/scan/useVerificationScan";
import { InputAdornment } from "@mui/material";
import { ClipboardPaste, RotateCw, Search } from "lucide-react";
import React from "react";
import { AuthenticatedGuard } from "@/components/hoc/AuthenticatedGuard";
import { RoleGuard } from "@/components/hoc/RoleGuard";
import { ROLE_CODE } from "@/types/applicationRole";
import { useProjectStore } from "@/store/projectStore";
import { get } from "lodash";

export default function ScanFilePage() {
  const {
    loading,
    columns,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    scanVerificationScanFiles,
    currentFile,
    setPage,
    setDocsPerPage,
    searchKey,
    setSearchKey,
    modalState,
    handleToggleReceiFileModal,
    handleToggleReviewFileModal,
    handleToggleRequireScanModal,
    handleReceiveFile,
    formReceivedData,
    setFormReceivedData,
    handleRefresh,
    handleOnChange,
    handleCloseReviewFileModal,
    handleVerificationScanFile,
  } = useVerificationScan();

  const currentProject = useProjectStore((state) => state.currentProject);

  const projectConfig = get(currentProject, "configurations", []).find(
    (config) => config.code === "NUMBER_RECEIVED_FILES_SCAN_VERIFICATION"
  );
  const maxFilesReceive = parseInt(get(projectConfig, "value", "10"));

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.VERIFICATION_SCAN}>
        <MenuLayout>
          <PageContent title={"Duyệt tài liệu Scan "}>
            <div className="h-full w-full p-8 overflow-hidden">
              <div className="flex justify-between items-center">
                <div className="min-w-[300px]">
                  <InputField
                    value={searchKey}
                    onChange={setSearchKey}
                    startAdornment={
                      <InputAdornment position="start">
                        <Search />
                      </InputAdornment>
                    }
                    placeholder="Tìm kiếm tên file"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    backgroundColor="#5A69CC"
                    textColor="white"
                    onClick={handleToggleReceiFileModal}
                  >
                    <ClipboardPaste size={16} className="mr-1.5" /> Nhận tài
                    liệu
                  </Button>
                  <Button
                    backgroundColor="white"
                    className="border"
                    onClick={handleRefresh}
                  >
                    <RotateCw size={20} />
                  </Button>
                </div>
              </div>
              <div className="mt-6 h-[calc(100%-42px)] overflow-y-auto">
                {loading ? (
                  <LoadingAnim />
                ) : (
                  <CommonTable
                    data={scanVerificationScanFiles}
                    columns={columns}
                    page={page}
                    totalPage={totalPage}
                    totalDocs={totalDocs}
                    docsPerPage={docsPerPage}
                    onPageChange={setPage}
                    onPageSizeChange={setDocsPerPage}
                    customClassname="h-max"
                  />
                )}
              </div>
            </div>
            <ReceivedFileModal
              typeLabel={""}
              show={modalState.receiveFile}
              loading={loading}
              formReceivedData={formReceivedData}
              maxFilesReceive={maxFilesReceive}
              onClose={handleToggleReceiFileModal}
              onConfirmReceived={handleReceiveFile}
              handleOnChange={handleOnChange}
            />
            <ReviewFileModal
              show={modalState.reviewFile}
              file={currentFile}
              onClose={handleCloseReviewFileModal}
              onRequireRescan={handleToggleRequireScanModal}
              onConfirm={handleVerificationScanFile}
            />
            <RequireRescanFileModal
              type={""}
              typeLabel={""}
              show={modalState.requireRescan}
              loading={false}
              onClose={handleToggleRequireScanModal}
              onConfirm={handleVerificationScanFile}
            />
          </PageContent>
        </MenuLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  );
}
