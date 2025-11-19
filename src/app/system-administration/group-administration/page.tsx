'use client'
import React from 'react'
import MenuLayout from '@/components/layout/MenuLayout'

import { CommonTable } from '@/components/common/CommonTable'
import { LottieAnim } from '@/components/common/LottieAnim'
import { PageContent } from '@/components/layout/PageContent'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import { Plus, Search } from 'lucide-react'
import { Drawer } from '@/components/common/Drawer'
import { UserAdminDrawerLayout } from '@/components/system-administration/drawer/UserAdminDrawerLayout'
import { useGroupAdministration } from '@/hooks/system-administration/useGroupAdministration'
import { useUserAdministration } from '@/hooks/system-administration/useUserAdministration'
import { useProjectStore } from '@/store/projectStore'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import { MainPageLayout } from '@/components/layout/MainPageLayout'

export default function GroupAdministration() {
  const {
    groups,
    loading,
    handleShowModal,
    columns,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setPage,
    setDocsPerPage
  } = useGroupAdministration()

  const [currentProject] = useProjectStore((state) => [state.currentProject])

  const { handleUpdateUser, handleDeleteUser } = useUserAdministration()

  const drawerContent = (
    <UserAdminDrawerLayout
      handleUpdateUser={handleUpdateUser}
      handleDeleteUser={handleDeleteUser}
    />
  )

  const filters = (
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
            underline: ''
          }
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
            {/* <button
              className="btn bg-blue-50 drawer-button hover:bg-blue-60 rounded-none"
              onClick={handleShowModal}
            >
              <Plus width={20} height={20} color="#fff" />
              <span className="text-sm text-gray-0 font-medium">Thêm mới</span>
            </button> */}
          </div>
          <CommonTable
            data={groups}
            columns={columns}
            page={page}
            totalPage={totalPage}
            totalDocs={totalDocs}
            docsPerPage={docsPerPage}
            onPageChange={setPage}
            onPageSizeChange={setDocsPerPage}
            customClassname='!max-h-[calc(100%-40px-24px)] h-max'
          />
        </>
      )}
    </div>
  )

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.SYSTEM_ADMINISTRATION_GROUP}>
        <Drawer
          // drawerOpen={drawer}
          // toggleDrawer={() => setDrawer()}
          drawerContent={drawerContent}
        >
          <MainPageLayout title={'Quản trị nhóm'}>
            {/* <div onClick={setDrawer}>Drawer</div> */}
            {content}
          </MainPageLayout>
        </Drawer>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}
