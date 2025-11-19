import React, { useEffect, useMemo, useState } from 'react'
import { Divider } from '../common/Divider'
import { Button } from '../common/Button'
import { ArrowLeft, Search } from 'lucide-react'
import { InputAdornment, TextField } from '@mui/material'
import { FormFile, GetFormFile } from '@/types/form'
import { get, set, uniq } from 'lodash'
import { localStorageHelper } from '@/util/local-storage'
import { PROJECT_ID_KEY } from '@/const/project'
import qs from 'qs'
import { getFormFiles } from '@/request/project/form-config/form'
import { useSnackBarStore } from '@/store/snackBarStore'
import { StoreUnit } from '@/types/storeUnit'

type Props = {
  currentFolder?: StoreUnit
  show: boolean
  onClose: () => void
  onConfirm?: (selectedItem: number[]) => Promise<void>
}

export const AssignFolderFormFile = ({
  show,
  onClose,
  onConfirm,
  currentFolder
}: Props) => {
  const [formFiles, setFormFiles] = useState<FormFile[]>([])
  const [selectedItem, setSelectedItem] = useState<number[]>([])
  const [searchKey, setSearchKey] = useState('')
  const [loading, setLoading] = useState(false)
  const showError = useSnackBarStore((state) => state.error)

  const filters = (
    <div className="mb-8">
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

  const handleCheckboxChange = (id: number) => {
    if (selectedItem.includes(id)) {
      setSelectedItem((prev) => prev.filter((item) => item !== id))
    } else {
      setSelectedItem((prev) => [...prev, id])
    }
  }

  const handleClose = () => {
    onClose?.()
  }

  const handleConfirm = async () => {
    // if (!selectedItem) {
    //   showError('Lỗi', 'Vui lòng chọn biểu mẫu')
    //   setLoading(false)
    //   return
    // }
    await onConfirm?.(selectedItem)
    // setSelectedItem(null);
  }

  const handleFetchProjectFormFiles = async () => {
    setLoading(true)
    try {
      const projectId = localStorageHelper.getItem(PROJECT_ID_KEY) || 1
      const query = qs.stringify({
        filters: {
          projects: {
            id: projectId
          }
        },
        pagination: {
          pageSize: 1000
        },
        populate: ['configures', 'configures.field', 'projects']
      })
      const res = await getFormFiles(query)
      if (res) {
        setFormFiles(res.data)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const filteredFormFiles = useMemo(() => {
    if (!searchKey) return formFiles
    return formFiles.filter(
      (item) =>
        item.name.toLowerCase().includes(searchKey.toLowerCase()) ||
        item.code.toLowerCase().includes(searchKey.toLowerCase())
    )
  }, [formFiles, searchKey])

  const handleDeselect = () => {
    setSelectedItem([])
  }

  useEffect(() => {
    handleFetchProjectFormFiles()
  }, [])

  useEffect(() => {
    if (!currentFolder) return
    // const selected = formFiles.find((item) => item.id === currentFormFileId);
    setSelectedItem(get(currentFolder, "assignFormFiles", []).map(
      (item) => item.id
    ) as number[])
  }, [currentFolder])

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto flex flex-col bg-white w-[408px] rounded-none p-0">
          <div className="flex items-center justify-center py-4 px-6 w-full">
            <div className="text-lg font-semibold">Chọn biểu mẫu</div>
          </div>
          <Divider />
          <div className="mb-4 h-[300px] overflow-y-auto">
            <form className="px-6 py-4 flex flex-col gap-y-4">
              <div className="flex flex-col gap-2 my-2 text-sm text-gray-80">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium text-black">
                    Danh sách biểu mẫu
                  </div>
                  {selectedItem && (
                    <Button
                      className="cursor-pointer text-gray-70 text-sm"
                      onClick={handleDeselect}
                      outlined
                    >
                      Bỏ chọn
                    </Button>
                  )}
                </div>
                {filters}
                {filteredFormFiles.map((item) => (
                  <div
                    className="flex items-center border-b border-gray-20 pb-2"
                    key={item.id}
                  >
                    <input
                      type="checkbox"
                      checked={!!item.id && selectedItem.includes(item.id)}
                      onChange={() => handleCheckboxChange(get(item, 'id', 0))}
                    />
                    <div className="ml-2">{item.name}</div>
                  </div>
                ))}
              </div>
            </form>
          </div>
          <Divider />
          <div className="flex justify-between p-6">
            <Button
              onClick={handleClose}
              size="small"
              outlined
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none border-0 shadow-none !p-0"
              disabled={loading}
            >
              <ArrowLeft size={16} strokeWidth={3} className="mr-2" />
              Quay lại
            </Button>
            <Button
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
              onClick={handleConfirm}
              loading={loading}
            >
              <span className="text-sm text-gray-0 font-medium">Xác nhận</span>
            </Button>
          </div>
        </div>
      </div>
    )
  )
}
