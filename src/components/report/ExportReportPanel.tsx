import React, { useEffect, useMemo, useState } from 'react'
import CommonPanel from '../common/CommonPanel'
import { useLoadingStore } from '@/store/loadingStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useProjectStore } from '@/store/projectStore'
import { exportInputReport, exportScanReport } from '@/request/storeUnit'
import { handleError } from '@/util/error'
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  Minus,
  Plus,
  X
} from 'lucide-react'
import { Divider } from '../common/Divider'
import { InputNumber } from '../common/InputNumber'
import { createArrayFrom1ToN } from '@/util/helper'
import { LEVEL_TYPE } from '@/types/level'
import { levelTypeToLabel } from '@/util/level'
import { Reorder } from 'framer-motion'
import { Button } from '../common/Button'
import { useFolderTree } from '@/hooks/folder-tree/useFolderTree'
import { DEFAULT_SYSTEM_ROLES, SYSTEM_MODULES } from '@/const/system'
import { StoreUnit } from '@/types/storeUnit'
import { FileTree } from '../common/FileTree'
import { useDownloadModalStore } from '@/store/downloadModalStore'

type Props = {
  show?: boolean
  onClose?: () => void
  isScanReport?: boolean
}

interface LevelItem {
  key: number
  label: string
  type: string
}

const LEVELS = [
  {
    label: 'Tên phòng ban',
    type: LEVEL_TYPE.DEPARTMENT
  },
  {
    label: 'Tên loại tài liệu',
    type: LEVEL_TYPE.DOCUMENT_TYPE
  },
  {
    label: 'Thời hạn bảo quản',
    type: LEVEL_TYPE.RETENTION_PERIOD
  },
  {
    label: 'Năm của tài liệu',
    type: LEVEL_TYPE.DOCUMENT_YEAR
  }
]

const FIRST_LEVELS = [
  {
    label: 'Tên dự án',
    type: LEVEL_TYPE.PROJECT_NAME
  }
]

const FIXED_LEVELS = [
  {
    label: 'Hộp tài liệu',
    type: LEVEL_TYPE.DOCUMENT_BOX
  },
  {
    label: 'Hồ sơ tài liệu',
    type: LEVEL_TYPE.DOCUMENT_FILE
  }
]

const MIN_LEVEL_NUM = parseInt(process.env.NEXT_PUBLIC_MIN_FOLDER_LEVEL || '7')
const MAX_LEVEL_NUM = parseInt(process.env.NEXT_PUBLIC_MAX_FOLDER_LEVEL || '20')

const initArray = createArrayFrom1ToN(MIN_LEVEL_NUM - 3).map((level) => {
  const type = LEVELS[level - 1]?.type || LEVEL_TYPE.OTHER
  return {
    key: level,
    type,
    label: levelTypeToLabel(type)
  }
})

export const ExportReportPanel = ({
  onClose,
  show = false,
  isScanReport = false
}: Props) => {
  const [levelNum, setLevelNum] = useState(MIN_LEVEL_NUM)

  const [levelsWithType, setLevelsWithType] = useState<LevelItem[]>(initArray)

  const { tree, loadingNodes, handleFetchPath } = useFolderTree(
    SYSTEM_MODULES.ADMIN_ADJUST,
    DEFAULT_SYSTEM_ROLES.ADMIN
  )

  const [showDownload, showDownloadResult, setDownloadStoreUnit] =
    useDownloadModalStore((state) => [
      state.show,
      state.showResult,
      state.setStoreUnit
    ])

  const handleSelectFolder = async (path: StoreUnit) => {
    await handleFetchPath(path.id!, true)
  }

  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])
  const currentProject = useProjectStore((state) => state.currentProject)

  const updateArrayLength = (newLength: number) => {
    setLevelNum(newLength)
    setLevelsWithType(
      createArrayFrom1ToN(levelNum - 3).map((level) => {
        const type = LEVELS[level - 1]?.type || LEVEL_TYPE.OTHER
        return {
          key: level,
          type,
          label: levelTypeToLabel(type)
        }
      })
    )
  }

  const handleAddLevel = () => {
    updateArrayLength(Math.min(levelNum + 1, MAX_LEVEL_NUM))
  }

  const handleMinusLevel = () => {
    updateArrayLength(Math.max(levelNum - 1, MIN_LEVEL_NUM))
  }

  const handleDownloadFile = (name: string, blob: any) => {
    const pdfUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = pdfUrl
    link.download = name // specify the filename
    link.click()
  }

  const handleExportReport = async () => {
    if (!currentProject) {
      showError('Lỗi', 'Không tìm thấy dự án')
      return
    }
    if (levelsWithType.length + FIXED_LEVELS.length + 1 < MIN_LEVEL_NUM) {
      showError(
        'Lỗi',
        `Số tầng thư mục phải lớn hơn hoặc bằng ${MIN_LEVEL_NUM}`
      )
      return
    }
    const mappedLevels = [
      ...FIRST_LEVELS.map((fixedLevel, index) => ({
        key: -1,
        type: fixedLevel.type,
        label: fixedLevel.label
      })),
      ...levelsWithType,
      ...FIXED_LEVELS.map((fixedLevel, index) => ({
        key: -1,
        type: fixedLevel.type,
        label: fixedLevel.label
      }))
    ].map((levelItem, index) => ({
      ...levelItem,
      level: index + 1,
      key: index + 1
    }))

    isScanReport
      ? await handleExportScanReport(mappedLevels)
      : await handleExportInputReport(mappedLevels)
  }

  const handleExportScanReport = async (levels: LevelItem[]) => {
    try {
      const body = {
        projectId: currentProject!.id,
        projectName: currentProject!.name,
        levelMap: levels
      }
      showDownload({
        title: 'Tải xuống'
      })
      const fileName = `Báo-cáo-scan-${Date.now()}.xlsx`
      const fileBody = {
        name: fileName,
        path: fileName
      }
      setDownloadStoreUnit(fileName, {
        ...fileBody,
        isDone: false
      })
      const res = await exportScanReport(body)
      handleDownloadFile(fileName, res)
      showSuccess('Tải về', 'Tải báo cáo scan thành công!')
      setDownloadStoreUnit(fileName, { ...fileBody, isDone: true })
    } catch (error) {
      console.error(error)
      showError('Lỗi', handleError(error))
    }
  }

  const handleExportInputReport = async (levels: LevelItem[]) => {
    try {
      const body = {
        projectId: currentProject!.id,
        projectName: currentProject!.name,
        levelMap: levels
      }
      showDownload({
        title: 'Tải xuống'
      })
      const fileName = `Báo-cáo-nhập-liệu-${Date.now()}.xlsx`
      const fileBody = {
        name: fileName,
        path: fileName
      }
      setDownloadStoreUnit(fileName, {
        ...fileBody,
        isDone: false
      })
      const res = await exportInputReport(body)
      handleDownloadFile(fileName, res)
      showSuccess('Tải về', 'Tải báo cáo nhập liệu thành công!')
      setDownloadStoreUnit(fileName, { ...fileBody, isDone: true })
    } catch (error) {
      console.error(error)
      showError('Lỗi', handleError(error))
    }
  }

  const handleClose = () => {
    onClose?.()
  }

  const pathExample = useMemo(() => {
    return (
      FIRST_LEVELS.map((level) => level.label).join(' / ') +
      ' / ' +
      levelsWithType.map((level) => level.label).join(' / ') +
      ' / ' +
      FIXED_LEVELS.map((level) => level.label).join(' / ')
    )
  }, [levelsWithType])

  useEffect(() => {
    updateArrayLength(levelNum)
  }, [levelNum])

  return (
    <CommonPanel show={show}>
      <div className="relative mx-auto w-[720px] rounded-xl bg-white text-center h-[800px] flex flex-col">
        <div className="flex items-center justify-between py-4 px-6 w-full">
          <div className="text-lg font-semibold">
            Xuất báo cáo {isScanReport ? 'Scan' : 'Nhập liệu'}
          </div>
          <button onClick={handleClose}>
            <X size={20} />
          </button>
        </div>
        <Divider />
        <div className="p-2 px-4">
          <div className="font-semibold">Đường dẫn mẫu</div>
          <div className="text-gray-70 text-sm mt-1">{pathExample}</div>
        </div>
        <Divider />
        <div className="grid grid-cols-2 divide-x h-10">
          <div className="text-start font-semibold flex items-center px-4 h-10">
            Cây thư mục hiện tại
          </div>
          <div className="text-start font-semibold flex items-center px-4 h-10">
            Sắp xếp tầng thư mục
          </div>
        </div>
        <Divider />
        <div className="grid grid-cols-2 divide-x overflow-y-auto !h-[calc(100%-60px-84px-40px-3px)]">
          <div className="overflow-y-auto">
            <FileTree
              folder={tree}
              onItemClick={handleSelectFolder}
              loadingNodes={loadingNodes}
              controlOpen={false}
              showStatusColor={false}
              isTempPath
            ></FileTree>
          </div>
          <div className="w-full h-full overflow-y-auto">
            <div className="py-2">
              <div className="flex items-center gap-x-2 justify-center">
                <div className="min-w-fit">Số tầng thư mục:</div>
                <div className="text-lg font-semibold">{levelNum}</div>
                <div className="flex items-center gap-x-1">
                  <div
                    className="bg-blue-50 p-1 rounded-full cursor-pointer"
                    onClick={handleAddLevel}
                  >
                    <Plus color="white" size={16} />
                  </div>
                  <div
                    className="bg-blue-50 p-1 rounded-full cursor-pointer"
                    onClick={handleMinusLevel}
                  >
                    <Minus color="white" size={16} />
                  </div>
                </div>
              </div>
              <div className="text-red-500 mt-1">
                (Tối thiểu {MIN_LEVEL_NUM} tầng)
              </div>
            </div>
            <Divider />
            <div className="flex justify-center gap-x-4 py-4 h-[calc(100%-72px-1px)] overflow-y-auto">
              <div className="min-w-fit">
                {createArrayFrom1ToN(levelNum).map((level) => (
                  <div key={level} className="flex items-center h-10 mb-2">
                    Tầng {level}
                  </div>
                ))}
              </div>
              <Reorder.Group
                values={levelsWithType}
                axis="y"
                onReorder={setLevelsWithType}
                as="div"
                className="min-w-fit"
              >
                <div className="min-w-fit">
                  {FIRST_LEVELS.map((levelItem) => (
                    <div
                      key={levelItem.type}
                      className="flex items-center h-10 mb-2 px-4 border border-[#e1e2e5] bg-gray-5"
                    >
                      <div>{levelTypeToLabel(levelItem.type)}</div>
                    </div>
                  ))}
                </div>
                {/* {orderItems.map((item) => renderConfigureItem(item))} */}
                {levelsWithType
                  .slice(0, levelNum - 3)
                  .map((levelItem, index) => {
                    {
                      return (
                        <Reorder.Item
                          as="div"
                          key={levelItem.key}
                          value={levelItem}
                          className="reorder-handle cursor-grab"
                        >
                          <div className="border border-[#e1e2e5] bg-gray-5 !h-10 flex items-center mb-2 px-4">
                            <div className="flex items-center gap-x-1">
                              <GripVertical
                                color="#98A2B3"
                                size={16}
                                className="reorder-handle cursor-grab"
                              />
                              <div>{levelTypeToLabel(levelItem.type)}</div>
                            </div>
                          </div>
                        </Reorder.Item>
                      )
                    }
                  })}
                <div className="min-w-fit">
                  {FIXED_LEVELS.map((levelItem) => (
                    <div
                      key={levelItem.type}
                      className="flex items-center h-10 mb-2 px-4 border border-[#e1e2e5] bg-gray-5"
                    >
                      <div>{levelTypeToLabel(levelItem.type)}</div>
                    </div>
                  ))}
                </div>
              </Reorder.Group>
            </div>
          </div>
        </div>
        <Divider />
        <div className="flex justify-between items-center p-4">
          <Button outlined onClick={onClose}>
            <div className="flex gap-x-2 items-center">Quay lại</div>
          </Button>
          <Button
            backgroundColor="#5A69CC"
            textColor="white"
            onClick={handleExportReport}
          >
            <div className="flex gap-x-2 items-center">Xuất báo cáo</div>
          </Button>
        </div>
      </div>
    </CommonPanel>
  )
}
