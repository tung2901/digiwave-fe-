'use client'
import React from 'react'
import MenuLayout from '@/components/layout/MenuLayout'

import { CommonTable } from '@/components/common/CommonTable'
import { LottieAnim } from '@/components/common/LottieAnim'
import { PageContent } from '@/components/layout/PageContent'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import { DownloadIcon, HardDriveUploadIcon, Plus, Search } from 'lucide-react'
import { Drawer } from '@/components/common/Drawer'
import { useUserAdministration } from '@/hooks/system-administration/useUserAdministration'
import { UserAdminDrawerLayout } from '@/components/system-administration/drawer/UserAdminDrawerLayout'
import { Autocomplete } from '@mui/material'
import { Button } from '@/components/common/Button'
import { CreateUserModal } from '@/components/system-administration/CreateUserModal'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import { useCreateUserStore } from '@/store/system-admin/createUserStore'
import { MainPageLayout } from '@/components/layout/MainPageLayout'
import { useImportUser } from '@/hooks/system-administration/useImportUser'
import { ReactSpreadsheetImport } from 'react-spreadsheet-import'
import {
  MAX_USER_IMPORT_FILE_SIZE,
  MAX_USER_IMPORT_RECORDS
} from '@/const/user'
import { CreateUserResultModal } from '@/components/system-administration/user-administration/CreateUserResultModal'
import { IMPORT_USER_EXAMPLE_URL } from '@/const/system'
import Link from 'next/link'

export default function UserAdministration() {
  const {
    users,
    loading,
    columns,
    drawer,
    setDrawer,
    page,
    setDocsPerPage,
    setPage,
    totalPage,
    totalDocs,
    docsPerPage,
    showCreateModal,
    setShowCreateModal,
    searchKey,
    setSearchKey,
    handleCreateUser,
    handleUpdateUser,
    handleDeleteUser,
    fetchUsers
  } = useUserAdministration()

  const [clearCreateModal] = useCreateUserStore((state) => [state.clear])
  const {
    importModal,
    setImportModal,
    importUserFields,
    importUserTranslations,
    handleImportUsers,
    createUserErrors,
    importResultModal,
    setImportResultModal,
    invalidData,
    validUsers
  } = useImportUser(async () => fetchUsers())

  const handleOpenCreateModal = () => {
    clearCreateModal()
    setShowCreateModal(true)
  }

  const drawerContent = (
    <UserAdminDrawerLayout
      handleUpdateUser={handleUpdateUser}
      handleDeleteUser={handleDeleteUser}
    />
  )

  const filters = (
    <div className="w-[360px]">
      <TextField
        variant="filled"
        placeholder="Tìm kiếm tài khoản"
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
            underline: ''
          }
        }}
        value={searchKey}
        onChange={(e) => {
          setSearchKey(e.target.value)
        }}
      />
    </div>
  )

  const content = (
    <div className="w-full h-full">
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
              <Link href={IMPORT_USER_EXAMPLE_URL} locale={false}>
                <Button className="bg-blue-50">
                  <div className="flex items-center gap-x-2">
                    <DownloadIcon size={16} color="#fff" />
                    <span className="text-sm text-gray-0 font-medium">
                      Tải mẫu Excel
                    </span>
                  </div>
                </Button>
              </Link>
              <Button
                className="bg-blue-50"
                onClick={() => setImportModal(true)}
              >
                <div className="flex items-center gap-x-2">
                  <HardDriveUploadIcon size={16} color="#fff" />
                  <span className="text-sm text-gray-0 font-medium">
                    Import Excel
                  </span>
                </div>
              </Button>
              <Button className="bg-blue-50" onClick={handleOpenCreateModal}>
                <div className="flex items-center gap-x-2">
                  <Plus size={16} color="#fff" />
                  <span className="text-sm text-gray-0 font-medium">
                    Thêm mới
                  </span>
                </div>
              </Button>
            </div>
          </div>
          <CommonTable
            data={users}
            columns={columns}
            page={page}
            docsPerPage={docsPerPage}
            totalPage={totalPage}
            totalDocs={totalDocs}
            onPageChange={(page) => setPage(page)}
            onPageSizeChange={(docsPerPage) => setDocsPerPage(docsPerPage)}
            customClassname='!max-h-[calc(100%-40px-24px)] h-max'
          />
        </>
      )}
    </div>
  )

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.SYSTEM_ADMINISTRATION_USER}>
        <ReactSpreadsheetImport
          isOpen={importModal}
          onClose={() => setImportModal(false)}
          onSubmit={handleImportUsers}
          fields={importUserFields}
          translations={importUserTranslations}
          allowInvalidSubmit={false}
          maxRecords={MAX_USER_IMPORT_RECORDS}
          maxFileSize={MAX_USER_IMPORT_FILE_SIZE}
          isNavigationEnabled
        />
        <CreateUserResultModal
          show={importResultModal}
          createUserErrors={createUserErrors}
          invalidData={invalidData}
          validUsers={validUsers}
          onClose={() => setImportResultModal(false)}
        />
        <Drawer
          drawerOpen={drawer}
          toggleDrawer={() => setDrawer()}
          drawerContent={drawerContent}
        >
          <MainPageLayout title={'Quản trị người dùng'}>
            <CreateUserModal
              show={showCreateModal}
              title={'Thêm mới người dùng'}
              onClose={() => setShowCreateModal(false)}
              onCreate={handleCreateUser}
            />
            {content}
          </MainPageLayout>
        </Drawer>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}
