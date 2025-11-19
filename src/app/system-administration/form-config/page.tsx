'use client'
import React, { useMemo } from 'react'
import MenuLayout from '@/components/layout/MenuLayout'
import { CommonTable } from '@/components/common/CommonTable'
import { LottieAnim } from '@/components/common/LottieAnim'
import { PageContent } from '@/components/layout/PageContent'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import { Plus, Search } from 'lucide-react'
import { Drawer } from '@/components/common/Drawer'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import { CreateNewFormDrawer } from '@/components/form-config/drawer/CreateNewFormDrawer'
import { useFormFile } from '@/hooks/system-administration/useFormFile'
import { MainPageLayout } from '@/components/layout/MainPageLayout'

export default function FormConfig() {
  const {
    currentForm,
    formFields,
    formFiles,
    loading,
    columns,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setPage,
    setDocsPerPage,
    drawer,
    setDrawer,
    handleAddForm,
    handleEdit,
    handleSubmit,
    handleDelete,
    searchKey,
    setSearchKey
  } = useFormFile()

  const drawerContent = useMemo(
    () => (
      <CreateNewFormDrawer
        formFields={formFields}
        formFile={currentForm}
        isSystem={true}
        onSubmit={handleSubmit}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />
    ),
    [currentForm, formFields]
  )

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
              underline: ''
            }
          }}
          value={searchKey}
          onChange={(e) => {
            setSearchKey(e.target.value)
          }}
        />
      </div>
    ),
    [searchKey, setSearchKey]
  )

  const content = useMemo(
    () => (
      <>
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
                <button
                  className="btn bg-blue-50 drawer-button hover:bg-blue-60 rounded-none"
                  onClick={handleAddForm}
                >
                  <Plus width={20} height={20} color="#fff" />
                  <span className="text-sm text-gray-0 font-medium">
                    Tạo biểu mẫu
                  </span>
                </button>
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
                customClassname='!max-h-[calc(100%-48px-24px)] h-max'
              />
            </>
          )}
        </div>
      </>
    ),
    [
      columns,
      docsPerPage,
      filters,
      formFiles,
      loading,
      page,
      setDocsPerPage,
      setPage,
      totalDocs,
      totalPage
    ]
  )

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.SYSTEM_FORM_MANAGEMENT}>
        <Drawer
          drawerOpen={drawer}
          toggleDrawer={() => setDrawer(false)}
          drawerContent={drawerContent}
        >
          <MainPageLayout title={'Cấu hình biểu mẫu chung'}>
            {/* <div onClick={setDrawer}>Drawer</div> */}
            {content}
          </MainPageLayout>
        </Drawer>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}
