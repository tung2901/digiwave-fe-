'use client'

import MenuLayout from '@/components/layout/MenuLayout'
import { PageContent } from '@/components/layout/PageContent'
import React from 'react'
import { LottieAnim } from '@/components/common/LottieAnim'
import { CommonTable } from '@/components/common/CommonTable'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import { Plus, Search } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { UpdateUserDialog } from '@/components/project-configuration/UpdateUserDialog'
import { FileStatus } from '@/types/file'
import { useAssign } from '@/hooks/project-configuration/useAssign'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import { DEFAULT_SYSTEM_ROLES } from '@/const/system'

function AssignScanPage() {
  const {
    loading,
    users,
    columns,
    searchKey,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setSearchKey,
    setPage,
    setDocsPerPage,
    updateModal,
    setUpdateModal,
    fetchUsers
  } = useAssign(DEFAULT_SYSTEM_ROLES.SCAN_CHECK)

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
            <Button className="bg-blue-50" onClick={() => setUpdateModal(true)}>
              <div className="flex items-center gap-x-2">
                <Plus size={16} color="#fff" />
                <span className="text-sm text-gray-0 font-medium">
                  Thêm mới
                </span>
              </div>
            </Button>
          </div>
          <CommonTable
            data={users}
            columns={columns}
            page={page}
            totalPage={totalPage}
            totalDocs={totalDocs}
            docsPerPage={docsPerPage}
            onPageChange={setPage}
            onPageSizeChange={setDocsPerPage}
            enableIndexColumn
            manualPagination={false}
            customClassname='!max-h-[calc(100%-64px)] h-max'
          />
        </>
      )}
    </div>
  )
  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.PROJECT_ASSIGN_VERIFICATION_SCAN}>
        <MenuLayout>
          <UpdateUserDialog
            show={updateModal}
            onClose={() => setUpdateModal(false)}
            onUpdate={async () => fetchUsers()}
            assignType={DEFAULT_SYSTEM_ROLES.SCAN_CHECK}
          />
          <PageContent title={'Phân công nhân sự kiểm duyệt tài liệu scan'}>
            {content}
          </PageContent>
        </MenuLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}

export default AssignScanPage
