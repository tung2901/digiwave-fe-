'use client'
import React from 'react'
import MenuLayout from '@/components/layout/MenuLayout'

import { CommonTable } from '@/components/common/CommonTable'
import { LottieAnim } from '@/components/common/LottieAnim'
import { PageContent } from '@/components/layout/PageContent'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import { Plus, Search } from 'lucide-react'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import { useCategoryConfig } from '@/hooks/project-configuration/useCategoryConfig'
import { TypeCategoryModal } from '@/components/category-config/TypeCategoryModal'
import { CreateNewCategoryModal } from '@/components/category-config/CreateNewCategoryModal'
import { SelectTypeCategoryModal } from '@/components/category-config/SelectTypeCategoryModal'
import { set } from 'lodash'
import { ProjectProvider } from '@/components/hoc/ProjectProvider'

export default function CategoryConfig() {
  const {
    category,
    categories,
    loading,
    columns,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setPage,
    setDocsPerPage,
    handleConfirmTypeCategory,
    isEditing,
    showTypeCategoryModal,
    showSelectTypeCategoryModal,
    showCreateNewCategoryModal,
    setShowCreateNewCategoryModal,
    setShowSelectTypeCategoryModal,
    setShowTypeCategoryModal,
    handleSelectTypeCategory,
    handleConfirmCreateNewCategory,
    handleConfirmUpdateCategory,
    handleDeleteCategory,
    currentSystemCategories,
    systemCategories,
    searchKey,
    setSearchKey
  } = useCategoryConfig()

  const filters = (
    <div className="w-[360px]">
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
              <button
                className="btn bg-blue-50 drawer-button hover:bg-blue-60 rounded-none"
                onClick={() => setShowSelectTypeCategoryModal(true)}
              >
                <Plus width={20} height={20} color="#fff" />
                <span className="text-sm text-gray-0 font-medium">
                  Thêm mới
                </span>
              </button>
            </div>
            <CommonTable
              data={categories}
              columns={columns}
              page={page}
              totalPage={totalPage}
              totalDocs={totalDocs}
              docsPerPage={docsPerPage}
              onPageChange={setPage}
              onPageSizeChange={setDocsPerPage}
              manualPagination={false}
              customClassname='!max-h-[calc(100%-64px)] h-max'
            />
          </>
        )}
      </div>
      <SelectTypeCategoryModal
        loading={false}
        type={''}
        typeLabel={''}
        show={showSelectTypeCategoryModal}
        onClose={() => setShowSelectTypeCategoryModal(false)}
        onConfirm={async (isNewCategory: boolean) => {
          handleSelectTypeCategory(isNewCategory)
        }}
      />
      <TypeCategoryModal
        loading={false}
        type={''}
        typeLabel={''}
        show={showTypeCategoryModal}
        defaultCategories={currentSystemCategories}
        onClose={() => setShowTypeCategoryModal(false)}
        onConfirm={handleConfirmTypeCategory}
        data={systemCategories}
      />
      <CreateNewCategoryModal
        loading={false}
        type={''}
        typeLabel={''}
        show={showCreateNewCategoryModal}
        onClose={() => setShowCreateNewCategoryModal(false)}
        onConfirm={
          isEditing
            ? handleConfirmUpdateCategory
            : handleConfirmCreateNewCategory
        }
        onDelete={handleDeleteCategory}
        data={systemCategories}
        isEditing={isEditing}
        category={category}
      />
    </>
  )

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.PROJECT_CATEGORY}>
        <ProjectProvider>
          <MenuLayout>
            {/* <div onClick={setDrawer}>Drawer</div> */}
            <PageContent title={'Danh mục thuộc dự án'}>{content}</PageContent>
          </MenuLayout>
        </ProjectProvider>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}
