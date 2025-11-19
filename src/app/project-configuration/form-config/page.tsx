"use client";
import React, { useMemo } from "react";
import MenuLayout from "@/components/layout/MenuLayout";
import { CommonTable } from "@/components/common/CommonTable";
import { LottieAnim } from "@/components/common/LottieAnim";
import { PageContent } from "@/components/layout/PageContent";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import {
  DownloadIcon,
  FileDown,
  HardDriveUploadIcon,
  Plus,
  Search,
} from "lucide-react";
import { Drawer } from "@/components/common/Drawer";
import { AuthenticatedGuard } from "@/components/hoc/AuthenticatedGuard";
import { RoleGuard } from "@/components/hoc/RoleGuard";
import { ROLE_CODE } from "@/types/applicationRole";
import { useFormFile } from "@/hooks/project-configuration/useFormFile";
import { SelectTypeFormModal } from "@/components/form-config/SelectTypeFormModal";
import { TypeFormModal } from "@/components/form-config/TypeFormModal";
import { CreateNewFormDrawer } from "@/components/form-config/drawer/CreateNewFormDrawer";
import { ProjectProvider } from "@/components/hoc/ProjectProvider";
import { ReactSpreadsheetImport } from "react-spreadsheet-import";
import { useImportFormFile } from "@/hooks/project-configuration/useImportFormFile";
import Link from "next/link";
import { IMPORT_FORM_FILE_URL } from "@/const/system";

export default function FormConfig() {
  const {
    systemFormFiles,
    currentForm,
    formFields,
    formFiles,
    loading,
    columns,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    searchKey,
    setPage,
    setDocsPerPage,
    drawer,
    setDrawer,
    handleConfirmTypeForm,
    showTypeFormModal,
    showSelectTypeFormModal,
    handleExportExcel,
    handleToggleSeclectModal,
    handleToggleTypeFormModal,
    handleToggleSelectTypeFormModal,
    handleSubmit,
    handleEdit,
    handleDelete,
    setSearchKey,
    setCurrentForm,
  } = useFormFile();

  const {
    importModal,
    setImportModal,
    importFormFileFields,
    importFormFileTranslations,
    handleImportFormFile,
    validFormConfig,
  } = useImportFormFile();

  const drawerContent = useMemo(
    () => (
      <CreateNewFormDrawer
        formFields={formFields}
        formFile={currentForm}
        validFormConfig={validFormConfig}
        isSystem={false}
        onSubmit={handleSubmit}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    ),
    [currentForm, formFields, validFormConfig]
  );

  // const drawerContent = (
  //   <CreateNewFormDrawer
  //     formFields={formFields}
  //     validFormConfig={validFormConfig}
  //     formFile={currentForm}
  //     onSubmit={handleSubmit}
  //     onEdit={handleEdit}
  //     onDelete={handleDelete}
  //   />
  // )

  const filters = useMemo(
    () => (
      <div className="w-[360px]">
        <TextField
          className="min-w-[300px]"
          variant="filled"
          placeholder="Tìm kiếm theo từ khoá"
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
      </div>
    ),
    [searchKey, setSearchKey]
  );

  const content = useMemo(
    () => (
      <>
        <div className="w-full h-full p-8">
          {loading ? (
            <div className="w-full pt-10 flex flex-col justify-center items-center">
              <LottieAnim width={256} height={256} />
              <div className="text-xl -mt-10">Đang tải dữ liệu</div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6">
                {filters}
                <div className="flex items-center gap-x-2">
                  <button
                    className="btn bg-blue-50 drawer-button hover:bg-blue-60 rounded-none"
                    onClick={handleExportExcel}
                  >
                    <FileDown width={20} height={20} color="#fff" />
                    <span className="text-sm text-gray-0 font-medium">
                      Xuất Excel
                    </span>
                  </button>
                  <Link href={IMPORT_FORM_FILE_URL} locale={false}>
                    <button className="btn bg-blue-50 drawer-button hover:bg-blue-60 rounded-none">
                      <div className="flex items-center gap-x-2">
                        <DownloadIcon size={16} color="#fff" />
                        <span className="text-sm text-gray-0 font-medium">
                          Tải mẫu Excel
                        </span>
                      </div>
                    </button>
                  </Link>
                  <button
                    className="btn bg-blue-50 drawer-button hover:bg-blue-60 rounded-none"
                    onClick={() => setImportModal(true)}
                  >
                    <HardDriveUploadIcon size={16} color="#fff" />
                    <span className="text-sm text-gray-0 font-medium">
                      Import Excel
                    </span>
                  </button>
                  <button
                    className="btn bg-blue-50 drawer-button hover:bg-blue-60 rounded-none"
                    onClick={handleToggleSelectTypeFormModal}
                  >
                    <Plus width={20} height={20} color="#fff" />
                    <span className="text-sm text-gray-0 font-medium">
                      Tạo biểu mẫu
                    </span>
                  </button>
                </div>
              </div>
              <CommonTable
                data={formFiles}
                columns={columns}
                page={page}
                totalPage={totalPage}
                totalDocs={totalDocs}
                docsPerPage={docsPerPage}
                onPageChange={setPage}
                onPageSizeChange={setDocsPerPage}
                manualPagination={false}
                customClassname="!max-h-[calc(100%-48px-24px)] h-max"
              />
            </>
          )}
        </div>
        <SelectTypeFormModal
          loading={false}
          type={""}
          typeLabel={""}
          show={showSelectTypeFormModal}
          onClose={handleToggleSelectTypeFormModal}
          onConfirm={async (isNewForm: boolean) => {
            handleToggleSeclectModal(isNewForm);
          }}
        />
        <TypeFormModal
          loading={false}
          type={""}
          typeLabel={""}
          show={showTypeFormModal}
          onClose={handleToggleTypeFormModal}
          onConfirm={handleConfirmTypeForm}
          data={systemFormFiles}
          currentForms={formFiles}
        />
        <ReactSpreadsheetImport
          isOpen={importModal}
          onClose={() => setImportModal(false)}
          onSubmit={handleImportFormFile}
          fields={importFormFileFields}
          translations={importFormFileTranslations}
          allowInvalidSubmit={false}
          // maxRecords={MAX_USER_IMPORT_RECORDS}
          // maxFileSize={MAX_USER_IMPORT_FILE_SIZE}
          isNavigationEnabled
        />
      </>
    ),
    [
      columns,
      docsPerPage,
      filters,
      formFiles,
      formFields,
      handleConfirmTypeForm,
      handleToggleSeclectModal,
      handleToggleSelectTypeFormModal,
      handleToggleTypeFormModal,
      loading,
      page,
      setDocsPerPage,
      setPage,
      showSelectTypeFormModal,
      showTypeFormModal,
      totalDocs,
      totalPage,
    ]
  );

  const handleToggleDrawer = () => {
    setCurrentForm(undefined);
    setDrawer(!drawer);
  };

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.PROJECT_FORM}>
        <ProjectProvider>
          <Drawer
            drawerOpen={drawer}
            toggleDrawer={handleToggleDrawer}
            drawerContent={drawerContent}
            customClassName="!overflow-hidden"
          >
            <MenuLayout>
              {/* <div onClick={setDrawer}>Drawer</div> */}
              <PageContent title={"Cấu hình biểu mẫu dự án"}>
                {content}
              </PageContent>
            </MenuLayout>
          </Drawer>
        </ProjectProvider>
      </RoleGuard>
    </AuthenticatedGuard>
  );
}
