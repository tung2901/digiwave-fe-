'use client'

import { Breadcrumb } from '@/components/common/Breadcrumb'
import { Divider } from '@/components/common/Divider'
import { FileTree } from '@/components/common/FileTree'
import { LottieAnim } from '@/components/common/LottieAnim'
import { NoData } from '@/components/common/NoData'
import Paginator from '@/components/common/Paginator'
import { ReviewFileModal } from '@/components/data-input-management/ReviewFileModal'
import { SelectFormFileModal } from '@/components/data-input-management/SelectFormFileModal'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { ProjectProvider } from '@/components/hoc/ProjectProvider'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { UserProvider } from '@/components/hoc/UserProvider'
import MenuLayout from '@/components/layout/MenuLayout'
import { PageContent } from '@/components/layout/PageContent'
import { FileGridItem } from '@/components/scan/FileGridItem'
import { FileListItem } from '@/components/scan/FileListItem'
import { useSpecialInput } from '@/hooks/data-input-management/special-input/useSpecialInput'
import { useScanStore } from '@/store/scan/scanStore'
import { ROLE_CODE } from '@/types/applicationRole'
import classNames from 'classnames'
import { LayoutGridIcon, LayoutListIcon } from 'lucide-react'
import React, { useMemo } from 'react'

const SpecialInputPage = () => {
  const {
    tree,
    currentFolder,
    availablePaths,
    loadingNodes,
    files,
    filePage,
    totalFilePage,
    setFilePage,
    loadingProject,
    loading,
    loadingFiles,
    openNodes,
    setOpenNode,
    isGrid,
    isAdmin,
    setIsGrid,
    currentPathBreadcrumbs,
    modalState,
    formFiles,
    currentFile,
    selectedFormFile,
    handleChangeVerificationInputDataFile,
    handleRefresh,
    handleCloseReviewFileModal,
    handleToggleSeclectFormFile,
    handleConfirmSelectFormFile,
    handleErrorReviewFileModal,
    handleSaveAddReviewFileModal,
    handleErrorReport,
    handleFolderClick,
    handleDoubleClick,
    setSelectedFormFile
  } = useSpecialInput()

  const buildGridContent = useMemo(
    () => (
      <div className="gap-4 flex flex-wrap">
        {files &&
          files.map((file, index) => (
            <FileGridItem
              key={index}
              file={file}
              onDoubleClick={(file) => handleDoubleClick(file)}
              showCheckbox={false}
              showActions={false}
            ></FileGridItem>
          ))}
      </div>
    ),
    [files, handleDoubleClick]
  )

  const buildTableContent = useMemo(
    () => (
      <div className="flex flex-col gap-y-4">
        {files &&
          files.map((file, index) => (
            <FileListItem
              key={index}
              file={file}
              onDoubleClick={handleDoubleClick}
              showCheckbox={false}
              showActions={false}
            ></FileListItem>
          ))}
      </div>
    ),
    [files]
  )

  const buildContent = () => {
    if (loading || loadingFiles) {
      return (
        <div className="w-full pt-10 flex flex-col justify-center items-center">
          <LottieAnim width={256} height={256} />
          <div className="text-xl -mt-10">Đang tải dữ liệu</div>
        </div>
      )
    } else if (!currentFolder?.isActionsAllowed) {
      return (
        <div>
          <NoData title="Không có quyền sửa đổi hoặc thao tác"></NoData>
        </div>
      )
    } else if (!files || files.length === 0) {
      return (
        <div>
          <NoData title="Thư mục trống"></NoData>
        </div>
      )
    } else {
      return isGrid ? buildGridContent : buildTableContent
    }
  }

  return (
    <AuthenticatedGuard>
      <UserProvider>
        <RoleGuard roleCode={ROLE_CODE.SPECIAL_INPUT_INFORMATION}>
          <ProjectProvider>
            <MenuLayout>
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
              />
              <SelectFormFileModal
                show={modalState.selectFormFile}
                onClose={handleToggleSeclectFormFile}
                formFiles={formFiles}
                selectedFormFile={selectedFormFile}
                loading={false}
                onConfirm={setSelectedFormFile}
              />
              <PageContent title={'Nhập liệu đặc biệt'}>
                <div className="grid grid-cols-4 grow h-full">
                  <div className="flex flex-col h-full overflow-y-scroll">
                    <div className="p-3 h-[40px] flex items-center gap-2">
                      <img src="/images/tree.png" alt="" className="w-4 h-4" />
                      <div className="text-sm font-medium">Sơ đồ cây</div>
                    </div>
                    <Divider></Divider>
                    {loadingProject ? (
                      <div className="w-full pt-10 flex flex-col justify-center items-center">
                        <LottieAnim width={128} height={128} />
                        <div className="text-md -mt-2">Đang tải dữ liệu</div>
                      </div>
                    ) : (
                      <FileTree
                        folder={tree}
                        onItemClick={handleFolderClick}
                        loadingNodes={loadingNodes}
                        currentFolder={currentFolder}
                        isAdmin={isAdmin}
                        openNodes={openNodes}
                        onOpenNodesChange={setOpenNode}
                      />
                    )}
                  </div>

                  <div className="col-start-2 col-end-5 border-l border-gray-20 h-full flex flex-col overflow-x-visible">
                    <div className="h-[40px] flex items-stretch justify-between">
                      <div className="flex items-center grow px-4">
                        <Breadcrumb
                          crumbs={currentPathBreadcrumbs}
                        ></Breadcrumb>
                      </div>
                      <div className="flex border-l border-gray-20 divide-x">
                        <div
                          className={classNames(
                            isGrid && 'bg-blue-5 !text-blue-50',
                            'flex items-center justify-center hover:bg-blue-5 hover:text-blue-50 text-gray-60 px-4 cursor-pointer'
                          )}
                          onClick={() => setIsGrid(true)}
                        >
                          <LayoutGridIcon size={16} />
                        </div>
                        <div
                          className={classNames(
                            !isGrid && 'bg-blue-5 !text-blue-50',
                            'flex items-center justify-center hover:bg-blue-5 hover:text-blue-50 text-gray-60 px-4'
                          )}
                          onClick={() => setIsGrid(false)}
                        >
                          <LayoutListIcon size={16} />
                        </div>
                      </div>
                    </div>
                    <Divider></Divider>
                    <div className="grow p-4">{buildContent()}</div>
                    <div className="my-4">
                      <Paginator
                        currentPage={filePage}
                        totalPages={totalFilePage}
                        onPageChange={setFilePage}
                        showPreviousNext
                      />
                    </div>
                  </div>
                </div>
              </PageContent>
            </MenuLayout>
          </ProjectProvider>
        </RoleGuard>
      </UserProvider>
    </AuthenticatedGuard>
  )
}

export default SpecialInputPage
