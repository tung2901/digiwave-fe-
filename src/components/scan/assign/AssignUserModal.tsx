import { ArrowRight, Check, Edit, X } from 'lucide-react'
import React, { useCallback, useEffect, useMemo } from 'react'
import { CommonStepper } from '../../common/CommonStepper'
import { Button } from '../../common/Button'
import { useConfirmModalStore } from '@/store/confirmModalStore'
import { RoleCard } from './RoleCard'
import { RadioGroup } from '@/components/ui/radio-group'
import { useAssign } from '@/hooks/scan/assign/useAssign'
import { Divider } from '@/components/common/Divider'
import { FileTree } from '@/components/common/FileTree'
import { Breadcrumb } from '@/components/common/Breadcrumb'
import { FolderSvg } from '../FolderSvg'
import classNames from 'classnames'
import { useSnackBarStore } from '@/store/snackBarStore'
import { StoreUnit } from '@/types/storeUnit'
import { get } from 'lodash'
import { assignRoleToTitle } from '@/util/user'
import { ChooseUserModal } from './ChooseUserModal'
import { User } from '@/types/user'
import { UserChip } from '@/components/ui/user-chip'
import { DEFAULT_SYSTEM_ROLES } from '@/const/system'
import { NoData } from '@/components/common/NoData'

type Props = {
  show: boolean
  onClose: () => void
  onRefresh: () => Promise<void>
}

type AssignUserModalStep = {
  index: number
  title: string
  content: React.ReactNode | JSX.Element | string
}

export const AssignUserModal = ({ show, onClose, onRefresh }: Props) => {
  const {
    loading,
    currentStep,
    assignRoles,
    currentRole,
    currentRoleConfig,
    setCurrentStep,
    setCurrentRole,
    openNodes,
    setOpenNode,
    folders,
    currentFolder,
    selectedFolders,
    breadcrumbs,
    loadingNodes,
    handleFolderClick,
    fetchAndSetupTree,
    tree,
    clearState,
    handleSelectPivotFolder,
    currentSelectedFolderIndexes,
    firstPivot,
    secondPivot,
    deselectPivotFolders,
    selectAllPivotFolders,
    //assign user modal
    assignUserModal: showAssignUserModal,
    openAssignUserModal,
    projectUsers,
    listAddUsers,
    listRemoveUsers,
    listCheckers,
    otherUsers,
    backToMainModal,
    isAddUser,
    handleSaveUsers,
    handleSaveCheckers,
    handleConfirmAssign,
    reviewResult,
    checkerNum,
    isMultiple
  } = useAssign({ onClose, onRefresh })

  const showConfirm = useConfirmModalStore((state) => state.show)
  const [showError] = useSnackBarStore((state) => [state.error])

  const isChecker = useMemo(
    () =>
      currentRole === DEFAULT_SYSTEM_ROLES.SCAN_CHECK ||
      currentRole === DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK,
    [currentRole]
  )

  const selectRoleContent = (
    <div className="grid grid-cols-4 gap-x-4 h-full p-4">
      {assignRoles.map((role) => (
        <RadioGroup key={role.value}>
          <RoleCard
            isSelected={currentRole === role.value}
            title={role.title}
            description={role.description}
            value={role.value}
            icon={role.icon}
            className="h-full"
            onSelect={(value) => setCurrentRole(value)}
            notice={role.notice}
          />
        </RadioGroup>
      ))}
    </div>
  )

  const renderUsersByRole = useCallback(
    (folder?: StoreUnit) => {
      let users = [] as User[]
      let checkers = {} as { [key: number]: number[] }
      switch (currentRole) {
        default:
        case DEFAULT_SYSTEM_ROLES.SCAN:
          users = get(folder, 'scanners', [])
          break
        case DEFAULT_SYSTEM_ROLES.SCAN_CHECK:
          users = get(folder, 'scanCheckers', [])
          checkers = get(folder, 'scanCheckerInfo', {})
          break
        case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION:
          users = get(folder, 'inputters', [])
          break
        case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK:
          users = get(folder, 'inputCheckers', [])
          checkers = get(folder, 'inputCheckerInfo', {})
          break
      }

      if (!isChecker)
        return (
          <div className="flex flex-wrap basis-[240px] items-center gap-1">
            {users.map((user) => (
              <UserChip user={user} key={user.id} />
            ))}
          </div>
        )

      if (!checkers) return null

      const mappedCheckers = Object.keys(checkers).reduce((acc, key) => {
        const index = Number(key) // Convert key to number
        const ids = get(checkers, index, []) as number[]
        const existingUsers = users.filter((user) => ids.includes(user.id))
        if (existingUsers && existingUsers.length > 0) {
          acc[index] = existingUsers
        }
        return acc
      }, {} as { [key: number]: User[] })

      return (
        <div className="flex gap-x-2 basis-[240px] flex-wrap">
          {Array.from({ length: checkerNum }, (_, index) => {
            const folderCheckers = get(mappedCheckers, index + 1, [])
            return (
              <div key={index}>
                <div className="font-medium text-xs mb-0.5">
                  Kiểm duyệt lần {index + 1}
                </div>
                {folderCheckers.map((checker) => (
                  <UserChip user={checker} key={checker.id} />
                ))}
              </div>
            )
          })}
        </div>
      )
    },
    [checkerNum, currentRole, isChecker]
  )

  const renderUsersAfterFilter = (folder?: StoreUnit, index?: number) => {
    let users: User[] = []
    if (isChecker && index) users = get(folder, `checkers[${index}]`, [])
    else users = get(folder, 'assignedUsers', [])

    return (
      <div className="flex flex-wrap items-center gap-1">
        {users.map((user) => (
          <div
            key={user.id}
            className="rounded-badge bg-blue-50 text-white text-xs px-2 py-1"
          >
            {user.username}
          </div>
        ))}
      </div>
    )
  }

  const selectFolderContent = (
    <div className="grid grid-cols-12 divide-x h-full overflow-auto">
      {/* Left column */}
      <div className="col-span-4 h-full overflow-auto">
        <div className="p-3 h-[40px] flex items-center gap-2">
          <img src="/images/tree.png" alt="" className="w-4 h-4" />
          <div className="text-sm font-medium">Sơ đồ cây</div>
        </div>
        <Divider />
        <FileTree
          loadingNodes={loadingNodes}
          folder={tree}
          onItemClick={handleFolderClick}
          selectedTempPath={currentFolder}
          openNodes={openNodes}
          onOpenNodesChange={setOpenNode}
          showStatusColor={false}
          isAdmin
          isTempPath
        />
      </div>
      {/* Right column */}
      <div className="col-span-8 flex flex-col h-full relative overflow-auto">
        <div className="h-[40px] sticky top-0 w-full flex items-center justify-between px-4 border-b border-gray-20 z-[52] bg-white">
          <Breadcrumb crumbs={breadcrumbs}></Breadcrumb>
          <div className="flex items-center gap-3 h-[40px]">
            <div
              className="text-sm text-gray-70 cursor-pointer"
              onClick={deselectPivotFolders}
            >
              Bỏ chọn
            </div>
            <div
              className="text-sm text-gray-70 cursor-pointer"
              onClick={selectAllPivotFolders}
            >
              Chọn tất cả
            </div>
          </div>
        </div>
        {/* <Divider /> */}
        <div className="w-full overflow-y-auto z-[51] h-[calc(100%-40px)]">
          {!folders || folders.length === 0 ? (
            <NoData></NoData>
          ) : (
            folders.map((folder, index) => (
              <div
                key={folder.id}
                className={classNames(
                  currentSelectedFolderIndexes.includes(index) && 'bg-blue-5',
                  firstPivot === index || secondPivot === index
                    ? 'border-l-2 border-l-blue-50'
                    : 'border-l-2 border-l-transparent',
                  'flex items-center w-full p-2 min-h-[40px] gap-x-2 border-b border-b-gray-20 cursor-pointer'
                )}
                onClick={() => handleSelectPivotFolder(index)}
              >
                <div className="basis-[20px]">
                  <FolderSvg color="#5A69CC" size={20}></FolderSvg>
                </div>
                <div className="grow text-sm truncate">{folder.name}</div>

                {renderUsersByRole(folder)}
                <div className="basis-3.5">
                  {currentSelectedFolderIndexes.includes(index) && (
                    <div className="w-3.5 h-3.5 flex items-center justify-center bg-blue-50 rounded-full">
                      <Check size={12} color="white" strokeWidth={2.5} />
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )

  const selectScannerOrInputter = (
    <div className="flex min-w-[360px] w-full divide-x">
      {/* Left column */}
      <div className="text-sm grow basis-1">
        <div className="h-10 bg-gray-5 flex items-center justify-between p-2 border-b border-b-gray-20">
          <div className="font-medium">
            {currentRole === DEFAULT_SYSTEM_ROLES.SCAN
              ? 'Thêm nhân sự'
              : 'Phân công nhân sự'}
          </div>
          <div
            className="flex items-center gap-x-1 cursor-pointer"
            onClick={() =>
              openAssignUserModal(
                true,
                currentRole === DEFAULT_SYSTEM_ROLES.SCAN
              )
            }
          >
            <Edit size={16} color="#969699" />
            <div>Sửa</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1 p-2">
          {listAddUsers.map((user) => (
            <div
              key={user.id}
              className="rounded-badge bg-blue-50 text-white text-xs px-2 py-1"
            >
              {user.username}
            </div>
          ))}
        </div>
      </div>

      {/* Right column */}
      {currentRole === DEFAULT_SYSTEM_ROLES.SCAN && (
        <div className="text-sm grow basis-1">
          <div className="h-10 bg-gray-5 flex items-center justify-between p-2 border-b border-b-gray-20">
            <div className="font-medium">Bỏ nhân sự</div>
            <div
              className="flex items-center gap-x-1 cursor-pointer"
              onClick={() => openAssignUserModal(false)}
            >
              <Edit size={16} color="#969699" />
              <div>Sửa</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-2">
            {listRemoveUsers.map((user) => (
              <div
                key={user.id}
                className="rounded-badge bg-blue-50 text-white text-xs px-2 py-1"
              >
                {user.username}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )

  const selectChecker = (
    <div className="flex min-w-[360px] w-full divide-x">
      {Array.from({ length: checkerNum }, (_, index) => (
        <div className="text-sm grow basis-1" key={index}>
          <div className="h-10 bg-gray-5 flex items-center justify-between p-2 border-b border-b-gray-20">
            <div className="font-medium">Kiểm duyệt lần {index + 1}</div>
            <div
              className="flex items-center gap-x-1 cursor-pointer"
              onClick={() => openAssignUserModal(false, false, index + 1)}
            >
              <Edit size={16} color="#969699" />
              <div>Sửa</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-2">
            {get(listCheckers, index + 1, []).map((user) => (
              <div
                key={user.id}
                className="rounded-badge bg-blue-50 text-white text-xs px-2 py-1"
              >
                {user.username}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )

  const selectUserContent = (
    <div className="h-full w-full overflow-auto">
      <div className="border-b border-b-gray-20 min-h-10 flex items-start gap-x-2 py-3 px-4 text-red-600 text-xs font-medium">
        <div className="font-semibold min-w-fit underline">Lưu ý: </div>
        <div className="grow">{currentRoleConfig.tutorial}</div>
      </div>
      <div className="w-full flex divide-x h-[calc(100%-57px)] overflow-auto">
        <div className="min-w-[432px] h-full overflow-auto">
          <div className="h-10 grid grid-cols-3 bg-gray-5 items-center font-medium text-sm border-b border-b-gray-20 px-3">
            <div className="col-span-2">Thư mục đang chọn</div>
            <div className="col-span-1">Nhân sự hiện tại</div>
          </div>
          {selectedFolders.map((folder, index) => (
            <div
              className={classNames(
                'min-h-10 grid items-center text-sm px-3 py-2',
                isChecker ? 'grid-cols-2' : 'grid-cols-3',
                index !== folders.length - 1 && 'border-b border-b-gray-20'
              )}
              key={folder.id}
            >
              <div
                className={classNames(isChecker ? 'col-span-1' : 'col-span-2')}
              >
                {folder.name}
              </div>
              <div className="col-span-1">{renderUsersByRole(folder)}</div>
            </div>
          ))}
        </div>

        {isChecker ? selectChecker : selectScannerOrInputter}
      </div>
    </div>
  )

  const reviewScannerOrInputter = (
    <div className="h-full overflow-auto">
      <div className="grid grid-cols-10 text-sm font-medium overflow-auto">
        <div className="col-span-7">
          <div className="h-10 bg-gray-5 flex items-center px-4 text-sm font-medium">
            Thư mục đã chọn
          </div>
          <Divider />
        </div>
        <div className="col-span-3">
          <div className="h-10 bg-gray-5 flex items-center px-4 text-sm font-medium">
            Nhân sự hiện tại
          </div>
          <Divider />
        </div>
      </div>

      {reviewResult.map((folder, index) => (
        <div
          className={classNames(
            'grid grid-cols-10 w-full',
            index !== folders.length - 1 && 'border-b border-b-gray-20'
          )}
          key={folder.id}
        >
          <div className="col-span-7">
            <div className="flex items-center w-full px-4 py-2 min-h-[40px] gap-x-2">
              <div className="basis-[20px]">
                <FolderSvg color="#5A69CC" size={20}></FolderSvg>
              </div>
              <div className="grow text-sm truncate">{folder.name}</div>
            </div>
          </div>
          <div className="col-span-3">
            <div className="flex items-center w-full px-4 py-2 min-h-[40px] gap-x-2">
              {renderUsersAfterFilter(folder)}
            </div>
          </div>
        </div>
      ))}
    </div>
  )

  const reviewCheckerContent = (
    <div className="h-full overflow-auto">
      <div className="flex overflow-auto">
        <div className="min-w-[480px] grow">
          <div className="h-10 bg-gray-5 flex items-center px-4 border-b border-gray-20 text-sm font-medium">
            Thư mục đã chọn
          </div>
        </div>
        <div className="flex min-w-[360px]">
          {Array.from({ length: checkerNum }, (_, index) => (
            <div className="text-sm grow basis-1" key={index}>
              <div className="h-10 bg-gray-5 flex items-center justify-between p-2 border-b border-b-gray-20">
                <div className="font-medium">Kiểm duyệt lần {index + 1}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {reviewResult.map((folder) => (
        <div className="flex" key={folder.id}>
          <div className="min-w-[480px] grow">
            <div className="flex items-center w-full px-4 py-2 min-h-[40px] gap-x-2">
              <div className="basis-[20px]">
                <FolderSvg color="#5A69CC" size={20}></FolderSvg>
              </div>
              <div className="grow text-sm truncate">{folder.name}</div>
            </div>
          </div>
          <div className="flex min-w-[360px] items-center w-full px-4 py-2 min-h-[40px] gap-x-2">
            {Array.from({ length: checkerNum }, (_, index) => (
              <div className="text-sm grow basis-1" key={index}>
                {renderUsersAfterFilter(folder, index + 1)}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )

  const reviewContent = isChecker
    ? reviewCheckerContent
    : reviewScannerOrInputter

  const steps: AssignUserModalStep[] = [
    {
      index: 0,
      title: '1. Chọn vai trò',
      content: selectRoleContent
    },
    {
      index: 1,
      title: '2. Chọn thư mục',
      content: selectFolderContent
    },
    {
      index: 2,
      title: '3. Chọn nhân sự',
      content: selectUserContent
    },
    {
      index: 3,
      title: '4. Xác nhận',
      content: reviewContent
    }
  ]

  const stepLabels = steps.map((step) => step.title)

  const showConfirmClose = () => {
    showConfirm({
      title: 'Xác nhận',
      content: 'Bạn có muốn thoát không? Dữ liệu chưa được lưu sẽ bị mất.',
      cancelText: 'Huỷ',
      confirmText: 'Thoát',
      beforeConfirm: handleClose
    })
  }

  const handleClose = () => {
    onClose?.()
    clearState()
  }

  const handlePrevStep = useCallback(() => {
    if (currentStep === 0) {
      showConfirmClose()
      return
    }
    setCurrentStep((prev) => prev - 1)
  }, [currentStep, setCurrentStep])

  const handleNextStep = useCallback(async () => {
    //Check step 2
    if (currentStep === 1 && firstPivot === undefined) {
      showError('Lỗi', 'Vui lòng chọn ít nhất một thư mục')
      return
    }
    setCurrentStep((prev) => prev + 1)
  }, [setCurrentStep, currentStep, firstPivot, showError])

  const mainModalContent = (
    <div className="flex flex-col justify-between bg-white absolute min-w-[864px] max-w-[90%] max-h-[calc(100vh-250px)] top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 !z-40">
      <div className="border-gray-20 border-b p-4">
        <div className="flex justify-between items-center mb-4">
          <div className="text-xl text-gray-100">
            Phân công {currentRole ? assignRoleToTitle(currentRole) : ''}
          </div>
          <div
            onClick={!loading ? showConfirmClose : undefined}
            className="cursor-pointer"
          >
            <X size={20} color="#969699" />
          </div>
        </div>

        <div className="mt-2">
          <CommonStepper steps={stepLabels} currentStepIndex={currentStep} />
        </div>
      </div>

      {/* step content */}
      <div className="flex flex-col min-h-[calc(100%-143px-75px)] w-full  overflow-hidden">
        {steps[currentStep].content}
      </div>

      <div className="flex flex-wrap gap-2 justify-between p-4 border-gray-20 border-t">
        <Button disabled={loading} outlined onClick={handlePrevStep}>
          {currentStep === 0 ? 'Thoát' : 'Quay lại'}
        </Button>

        {currentStep === steps.length - 1 ? (
          <Button
            loading={loading}
            backgroundColor="#5A69CC"
            textColor="white"
            onClick={handleConfirmAssign}
          >
            Hoàn tất
          </Button>
        ) : (
          <Button
            loading={loading}
            backgroundColor="#5A69CC"
            textColor="white"
            onClick={handleNextStep}
          >
            Tiếp theo
            <ArrowRight size={16} />
          </Button>
        )}
      </div>
    </div>
  )

  useEffect(() => {
    if (show) fetchAndSetupTree()
  }, [show])

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        {showAssignUserModal ? (
          <ChooseUserModal
            onBack={backToMainModal}
            onConfirm={isChecker ? handleSaveCheckers : handleSaveUsers}
            loading={loading}
            initUsers={otherUsers}
            initAddedUsers={isAddUser ? listAddUsers : listRemoveUsers}
            isAddUser={isAddUser}
            isMultiple={isMultiple}
          />
        ) : (
          mainModalContent
        )}
      </div>
    )
  )
}
