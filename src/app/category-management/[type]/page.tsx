'use client'
import React, { useMemo } from 'react'
import MenuLayout from '@/components/layout/MenuLayout'
import { Drawer } from '@/components/common/Drawer'
import { PageContent } from '@/components/layout/PageContent'
import { useCategory } from '@/hooks/category-management/useCategory'
import { CategoryType } from '@/types/category'
import { Button } from '@/components/common/Button'
import { CommonTable } from '@/components/common/CommonTable'
import InputAdornment from '@mui/material/InputAdornment'
import { Search } from 'lucide-react'
import { InputField } from '@/components/common/InputField'
import { AddModal } from '@/components/category-management/AddModal'
import { LoadingAnim } from '@/components/common/LoadingAnim'
import { EditDrawer } from '@/components/category-management/EditDrawer'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import { MainPageLayout } from '@/components/layout/MainPageLayout'

export default function CategoryPage({ params }: { params: { type: string } }) {
  const { type } = params
  const {
    loading,
    drawer,
    setDrawer,
    typeLabel,
    searchKey,
    columns,
    category,
    categories,
    page,
    docsPerPage,
    totalDocs,
    totalPage,
    setSearchKey,
    setPage,
    setDocsPerPage,
    handleAddNew,
    searchCategories,
    showAddNewModal,
    setShowAddNewModal
  } = useCategory(type as CategoryType)

  const drawerContent = useMemo(
    () =>
      category && (
        <EditDrawer
          type={type}
          typeLabel={typeLabel ?? 'Danh mục'}
          onClose={() => setDrawer(false)}
          onUpdate={searchCategories}
          category={category}
        />
      ),
    [category, setDrawer, type, typeLabel]
  )

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.SYSTEM_CATEGORY_MANAGEMENT}>
        <Drawer
          drawerOpen={drawer}
          toggleDrawer={() => setDrawer(!drawer)}
          drawerContent={drawerContent}
        >
          <MainPageLayout
            title={typeLabel ?? 'Danh mục'}
            subtitle="Danh mục chung"
          >
            <div className="h-full w-full">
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
                    placeholder="Nhập từ khoá tìm kiếm"
                  />
                </div>
                <Button
                  backgroundColor="#5A69CC"
                  textColor="white"
                  onClick={() => setShowAddNewModal(true)}
                >
                  + Thêm mới
                </Button>
              </div>
              <div className="mt-6">
                {loading ? (
                  <LoadingAnim />
                ) : (
                  <CommonTable
                    data={categories}
                    columns={columns}
                    page={page}
                    totalPage={totalPage}
                    totalDocs={totalDocs}
                    docsPerPage={docsPerPage}
                    onPageChange={setPage}
                    onPageSizeChange={setDocsPerPage}
                    customClassname='!max-h-[calc(100%-41px)] h-max'
                  />
                )}
              </div>
            </div>
            <AddModal
              type={type}
              typeLabel={typeLabel ?? 'Danh mục'}
              show={showAddNewModal}
              onAdd={handleAddNew}
              onClose={() => setShowAddNewModal(false)}
              loading={loading}
            />
          </MainPageLayout>
        </Drawer>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}
