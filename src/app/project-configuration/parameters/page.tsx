'use client'
import React, { useState } from 'react'
import MenuLayout from '@/components/layout/MenuLayout'

import { CommonTable } from '@/components/common/CommonTable'
import { LottieAnim } from '@/components/common/LottieAnim'
import { PageContent } from '@/components/layout/PageContent'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import { Plus, Search, SquarePen } from 'lucide-react'
import { Drawer } from '@/components/common/Drawer'
import { UserAdminDrawerLayout } from '@/components/system-administration/drawer/UserAdminDrawerLayout'
import { useUserAdministration } from '@/hooks/system-administration/useUserAdministration'
import { useProject } from '@/hooks/project/useProject'
import { useProjectStore } from '@/store/projectStore'
import { get } from 'lodash'
import { ProjectConfiguration } from '@/types/project'
import { ColumnDef } from '@tanstack/react-table'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import { useProjectConfiguration } from '@/hooks/project/useProjectConfiguration'
import { EditConfigureModal } from '@/components/project/EditConfigureModal'
import { DEFAULT_PROJECT_CONFIGURATION } from '@/types/system'
import { ProjectProvider } from '@/components/hoc/ProjectProvider'

export default function GroupAdministration() {
  const {
    loading,
    page,
    totalPage,
    docsPerPage,
    setPage,
    setDocsPerPage,
    loading: configurationLoading,
    configurationModalState,
    handleToggleEditConfigurationModal,
    handleEditConfiguration,
    filteredConfiguration,
    searchKey,
    setSearchKey
  } = useProjectConfiguration()

  const [currentProject] = useProjectStore((state) => [state.currentProject])
  const [currentConfig, setCurrentConfig] = useState<ProjectConfiguration>()

  const { handleUpdateUser, handleDeleteUser } = useUserAdministration()

  const handleShowCreateModal = (config: ProjectConfiguration) => {
    setCurrentConfig(config)
    handleToggleEditConfigurationModal()
  }

  const drawerContent = (
    <UserAdminDrawerLayout
      handleUpdateUser={handleUpdateUser}
      handleDeleteUser={handleDeleteUser}
    />
  )

  const columns: ColumnDef<ProjectConfiguration>[] = [
    { header: 'STT', cell: ({ row }) => <span>{row.index + 1}</span> },
    {
      accessorKey: 'code',
      header: 'Mã',
      cell: (info: any) => info.getValue()
    },
    {
      accessorKey: 'name',
      header: 'Tên cài đặt',
      cell: (info: any) => info.getValue()
    },
    {
      accessorKey: 'value',
      header: 'Giá trị',
      cell: ({ row }) => {
        const value = row.original.value
        const type = row.original.type
        if (type === 'string') {
          return value.toString()
        } else if (type === 'number') {
          return parseInt(value)
        }
      }
    },
    {
      id: 'actions',
      header: '',
      size: 88,
      cell: ({ row }) => {
        if (row.original.code !== DEFAULT_PROJECT_CONFIGURATION.FOLDER_NAME)
          return (
            <div className="w-full items-center">
              <SquarePen
                size={16}
                onClick={() => handleShowCreateModal(row.original)}
              />
            </div>
          )
      }
    }
  ]

  const filters = (
    <div className="w-[360px]">
      <TextField
        variant="filled"
        placeholder="Tìm kiếm"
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
    <div className="w-full h-full p-8 overflow-y-auto">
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
              // onClick={handleShowModal}
            >
              <Plus width={20} height={20} color="#fff" />
              <span className="text-sm text-gray-0 font-medium">Thêm mới</span>
            </button> */}
          </div>
          <CommonTable
            data={filteredConfiguration}
            columns={columns}
            page={page}
            totalPage={totalPage}
            totalDocs={filteredConfiguration.length}
            docsPerPage={docsPerPage}
            onPageChange={setPage}
            onPageSizeChange={setDocsPerPage}
            customClassname='!max-h-[calc(100%-64px)] h-max'

          />
        </>
      )}
    </div>
  )

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.PROJECT_CONFIGURATION}>
        <ProjectProvider>
          <Drawer
            // drawerOpen={drawer}
            // toggleDrawer={() => setDrawer()}
            drawerContent={drawerContent}
          >
            <MenuLayout>
              {/* <div onClick={setDrawer}>Drawer</div> */}
              <PageContent title={'Cấu hình hệ thống'}>{content}</PageContent>
              <EditConfigureModal
                loading={configurationLoading}
                show={configurationModalState.edit}
                data={currentConfig}
                onClick={handleEditConfiguration}
                onClose={handleToggleEditConfigurationModal}
              ></EditConfigureModal>
            </MenuLayout>
          </Drawer>
        </ProjectProvider>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}
