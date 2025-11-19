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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

function AssignInformationCheckPage() {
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
  } = useAssign(DEFAULT_SYSTEM_ROLES.INFORMATION_CHECK)

  const {
    loading: specialLoading,
    users: specialUsers,
    columns: specialColumns,
    searchKey: specialSearchKey,
    page: specialPage,
    totalPage: specialTotalPage,
    totalDocs: specialTotalDocs,
    docsPerPage: specialDocsPerPage,
    setSearchKey: setSpecialSearchKey,
    setPage: setSpecialPage,
    setDocsPerPage: setSpecialDocsPerPage,
    updateModal: specialUpdateModal,
    setUpdateModal: setSpecialUpdateModal,
    fetchUsers: fetchSpecialUsers
  } = useAssign(DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK)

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

  const specialFilters = (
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
        value={specialSearchKey}
        onChange={(e) => {
          setSpecialSearchKey(e.target.value)
        }}
      />
    </div>
  )

  const content = (
    <div className="w-full h-full">
      <UpdateUserDialog
        show={updateModal}
        onClose={() => setUpdateModal(false)}
        onUpdate={async () => fetchUsers()}
        assignType={DEFAULT_SYSTEM_ROLES.INFORMATION_CHECK}
      />
      {loading ? (
        <div className="w-full pt-10 flex flex-col justify-center items-center">
          <LottieAnim width={256} height={256} />
          <div className="text-xl -mt-10">Đang tải dữ liệu</div>
        </div>
      ) : (
        <div>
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
          />
        </div>
      )}
    </div>
  )

  const specialContent = (
    <div className="w-full h-full">
      <UpdateUserDialog
        show={specialUpdateModal}
        onClose={() => setSpecialUpdateModal(false)}
        onUpdate={async () => fetchSpecialUsers()}
        assignType={DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK}
      />
      {specialLoading ? (
        <div className="w-full pt-10 flex flex-col justify-center items-center">
          <LottieAnim width={256} height={256} />
          <div className="text-xl -mt-10">Đang tải dữ liệu</div>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-6">
            {specialFilters}
            <Button
              className="bg-blue-50"
              onClick={() => setSpecialUpdateModal(true)}
            >
              <div className="flex items-center gap-x-2">
                <Plus size={16} color="#fff" />
                <span className="text-sm text-gray-0 font-medium">
                  Thêm mới
                </span>
              </div>
            </Button>
          </div>
          <CommonTable
            data={specialUsers}
            columns={specialColumns}
            page={specialPage}
            totalPage={specialTotalPage}
            totalDocs={specialTotalDocs}
            docsPerPage={specialDocsPerPage}
            onPageChange={setSpecialPage}
            onPageSizeChange={setSpecialDocsPerPage}
            enableIndexColumn
            manualPagination={false}
          />
        </div>
      )}
    </div>
  )

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.PROJECT_ASSIGN_INFORMATION}>
        <MenuLayout>
          <PageContent title={'Phân công nhân sự kiểm duyệt nhập liệu'}>
            <Tabs defaultValue="input" className="p-8">
              <TabsList className="mb-4 mx-auto">
                <TabsTrigger value="input">Kiểm duyệt nhập liệu</TabsTrigger>
                <TabsTrigger value="special-input">
                  Kiểm duyệt nhập liệu đặc biệt
                </TabsTrigger>
              </TabsList>
              <TabsContent value="input">{content}</TabsContent>
              <TabsContent value="special-input">{specialContent}</TabsContent>
            </Tabs>
          </PageContent>
        </MenuLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}

export default AssignInformationCheckPage
