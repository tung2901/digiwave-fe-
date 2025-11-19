"use client";

import { Button } from "@/components/common/Button";
import { CommonTable } from "@/components/common/CommonTable";
import { InputField } from "@/components/common/InputField";
import { LoadingAnim } from "@/components/common/LoadingAnim";
import { ReceivedFileModal } from "@/components/data-input-management/ReceivedFileModal";
import { ReviewFileModal } from "@/components/data-input-management/ReviewFileModal";
import { SelectFormFileModal } from "@/components/data-input-management/SelectFormFileModal";
import { AuthenticatedGuard } from "@/components/hoc/AuthenticatedGuard";
import { RoleGuard } from "@/components/hoc/RoleGuard";
import MenuLayout from "@/components/layout/MenuLayout";
import { PageContent } from "@/components/layout/PageContent";
import { useInputFile } from "@/hooks/data-input-management/input-file/useInputFile";
import { ROLE_CODE } from "@/types/applicationRole";
import { InputAdornment } from "@mui/material";
import { ClipboardPaste, RotateCw, Search } from "lucide-react";
import React from "react";
import TextField from "@mui/material/TextField";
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
    setPage,
    setDocsPerPage,
    searchKey,
    modalState,
    setSearchKey,
    inputFiles,
    formFiles,
    currentFile,
    formReceivedData,
    selectedFormFile,
    handleOnChange,
    handleReceiveFile,
    handleChangeVerificationInputDataFile,
    handleRefresh,
    handleToggleReceiFileModal,
    handleCloseReviewFileModal,
    handleToggleSeclectFormFile,
    handleConfirmSelectFormFile,
    handleErrorReviewFileModal,
    handleSaveAddReviewFileModal,
    handleErrorReport,
    setSelectedFormFile,
    handleToggleReviewFileModal,
    getNextFile,
    handleShowNextFile,
    handleExtractOcrData,
  } = useInputFile();

  const currentProject = useProjectStore((state) => state.currentProject);

  const projectConfig = get(currentProject, "configurations", []).find(
    (config) => config.code === "NUMBER_RECEIVED_FILES_INPUT_DATA"
  );

  const maxFilesReceive = parseInt(get(projectConfig, "value", "10"));

  <div className="grid grid-cols-3 gap-4">
    <TextField
      variant="filled"
      placeholder="Tìm kiếm tên file"
      size="small"
      fullWidth
      hiddenLabel
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <Search />
          </InputAdornment>
        ),
        classes: {
          underline: "",
        },
      }}
      value={searchKey}
      onChange={(e) => {
        setSearchKey(e.target.value);
      }}
    />
  </div>;

  const handleRowDoubleClick = (row: any) => {
    const original = get(row, "original");
    if (!original) return;
    handleToggleReviewFileModal(original);
  };

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.INPUT_INFORMATION}>
        <MenuLayout>
          <PageContent
            customClassName="p-8 overflow-hidden"
            title={"Tài liệu nhập"}
          >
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
                  <ClipboardPaste size={16} className="mr-1.5" /> Nhận tài liệu
                </Button>
                <Button
                  backgroundColor="white"
                  className="border"
                  onClick={() => handleRefresh()}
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
                  data={inputFiles}
                  columns={columns}
                  page={page}
                  totalPage={totalPage}
                  totalDocs={totalDocs}
                  docsPerPage={docsPerPage}
                  onPageChange={setPage}
                  onPageSizeChange={setDocsPerPage}
                  onRowDoubleClick={handleRowDoubleClick}
                  manualPagination={false}
                  customClassname="h-max"
                />
              )}
            </div>
            <ReceivedFileModal
              typeLabel={""}
              show={modalState.receiveFile}
              loading={loading}
              maxFilesReceive={maxFilesReceive}
              onClose={handleToggleReceiFileModal}
              formReceivedData={formReceivedData}
              onConfirmReceived={handleReceiveFile}
              handleOnChange={handleOnChange}
            />
            <ReviewFileModal
              show={modalState.reviewFile}
              file={currentFile}
              onClose={handleCloseReviewFileModal}
              onError={handleErrorReviewFileModal}
              onSaveAdd={handleSaveAddReviewFileModal}
              onVerification={handleChangeVerificationInputDataFile}
              formFile={selectedFormFile}
              formFiles={formFiles}
              onSelectFormFile={handleToggleSeclectFormFile}
              onErrorReport={handleErrorReport}
              onFormFileBack={setSelectedFormFile}
              getNextFile={getNextFile}
              onRefreshInputFiles={handleRefresh}
              onShowNextFile={handleShowNextFile}
              extractOcrData={handleExtractOcrData}
            />
            <SelectFormFileModal
              show={modalState.selectFormFile}
              onClose={handleToggleSeclectFormFile}
              formFiles={formFiles}
              selectedFormFile={selectedFormFile}
              loading={false}
              onConfirm={setSelectedFormFile}
            />
          </PageContent>
        </MenuLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  );
}
