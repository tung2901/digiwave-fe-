"use client";
import { Button } from "@/components/common/Button";
import { CommonTable } from "@/components/common/CommonTable";
import { InputField } from "@/components/common/InputField";
import { LoadingAnim } from "@/components/common/LoadingAnim";
import { ReceivedFileModal } from "@/components/data-input-management/ReceivedFileModal";
import MenuLayout from "@/components/layout/MenuLayout";
import { PageContent } from "@/components/layout/PageContent";
import { InputAdornment } from "@mui/material";
import { ClipboardPaste, RotateCw, Search } from "lucide-react";
import { useVerificationInputData } from "@/hooks/verification/input-data/useVerificationInputData";
import React from "react";
import { ReviewVerificationInputData } from "@/components/verification/ReviewVerificationInputData";
import { FileStatusSelect } from "@/components/scan/FileStatusSelect";
import { AuthenticatedGuard } from "@/components/hoc/AuthenticatedGuard";
import { RoleGuard } from "@/components/hoc/RoleGuard";
import { ROLE_CODE } from "@/types/applicationRole";
import { useProjectStore } from "@/store/projectStore";
import { get } from "lodash";

export default function InputFilePage() {
  const {
    loading,
    columns,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    inputDataFiles,
    currentInputDataFile,
    setPage,
    setDocsPerPage,
    searchKey,
    setSearchKey,
    showReceivedFileModal,
    showReviewListFormModal,
    handleToggleReceivedFileModal,
    formReceivedData,
    handleOnChange,
    handleReceiveFile,
    handleCloseReviewListFormModal,
    handleToggleSelectFormModal,
    fetchInputDataFiles,
    handleVerify,
    handleToggleReviewListFormModal,
  } = useVerificationInputData();

  const currentProject = useProjectStore((state) => state.currentProject);

  const projectConfig = get(currentProject, "configurations", []).find(
    (config) => config.code === "NUMBER_RECEIVED_FILES_VERIFICATION_INPUT_DATA"
  );

  const maxFilesReceive = parseInt(get(projectConfig, "value", "10"));

  const handleRowDoubleClick = (row: any) => {
    const original = get(row, "original");
    if (!original) return;
    handleToggleReviewListFormModal(original.id);
  };

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.VERIFICATION_INFORMATION}>
        <MenuLayout>
          <PageContent
            customClassName="p-8 overflow-hidden"
            title={"Duyệt tài liệu nhập liệu"}
          >
            <div className="flex justify-between items-center gap-x-60">
              <div className="flex gap-x-2 w-[50%]">
                {/* <FileStatusSelect onChange={() => {}} value={"test"} /> */}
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
                  onClick={handleToggleReceivedFileModal}
                >
                  <ClipboardPaste size={16} className="mr-1.5" /> Nhận tài liệu
                </Button>
                <Button
                  backgroundColor="white"
                  className="border"
                  onClick={fetchInputDataFiles}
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
                  data={inputDataFiles}
                  columns={columns}
                  page={page}
                  totalPage={totalPage}
                  totalDocs={totalDocs}
                  docsPerPage={docsPerPage}
                  onPageChange={setPage}
                  onPageSizeChange={setDocsPerPage}
                  onRowDoubleClick={handleRowDoubleClick}
                  customClassname="h-max"
                />
              )}
            </div>
            <ReceivedFileModal
              typeLabel={""}
              show={showReceivedFileModal}
              loading={loading}
              formReceivedData={formReceivedData}
              maxFilesReceive={maxFilesReceive}
              onClose={handleToggleReceivedFileModal}
              onConfirmReceived={handleReceiveFile}
              handleOnChange={handleOnChange}
            />
            <ReviewVerificationInputData
              key={currentInputDataFile?.id || "empty"}
              show={showReviewListFormModal}
              file={currentInputDataFile}
              onClose={handleCloseReviewListFormModal}
              onVerify={handleVerify}
              onRefresh={fetchInputDataFiles}
            />
          </PageContent>
        </MenuLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  );
}
