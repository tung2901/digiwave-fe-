import { Dropdown } from '@/components/common/Dropdown'
import { useScanStore } from '@/store/scan/scanStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { FileType, FileOrFolder } from '@/types/file'
import { fileStatusToColor, fileToColor, formatFileSize } from '@/util/file'
import { ColumnDef } from '@tanstack/react-table'
import { get } from 'lodash'
import { MoreVertical } from 'lucide-react'
import moment from 'moment'
import React, { useMemo } from 'react'
import { useState } from 'react'
import { useScanActions } from './useScanActions'
import { FilePDFIconSvg } from '@/components/scan/FilePDFSvg'
import { FolderSvg } from '@/components/scan/FolderSvg'
import Image from 'next/image'
import { folderStatusToColor } from '@/util/path'
import { StoreUnit } from '@/types/storeUnit'
import { IndeterminateCheckbox } from '@/components/common/CommonTable'

export const useScanTable = () => {
  const { fileOptions } = useScanActions()
  const [rowSelection, setRowSelection] = React.useState({})
  const [loading, setLoading] = useState(false)
  const [currentFolder, page, docsPerPage, totalPage, totalDocs, setFiles] =
    useScanStore((state) => [
      state.currentFolder,
      state.page,
      state.pageSize,
      state.totalPage,
      state.totalDocs,
      state.setFiles
    ])

  const showError = useSnackBarStore((state) => state.error)

  const columns: ColumnDef<StoreUnit>[] = useMemo(
    () => [
      {
        id: 'select',
        header: ({ table }: any) => (
          <IndeterminateCheckbox
            {...{
              checked: table.getIsAllRowsSelected(),
              indeterminate: table.getIsSomeRowsSelected(),
              onChange: table.getToggleAllRowsSelectedHandler()
            }}
          />
        ),
        cell: ({ row }: any) => {
          if (!row.original.isFolder)
            return (
              <IndeterminateCheckbox
                {...{
                  checked: row.getIsSelected(),
                  disabled: !row.getCanSelect(),
                  indeterminate: row.getIsSomeSelected(),
                  onChange: row.getToggleSelectedHandler()
                }}
              />
            )
        },
        size: 36
      },
      {
        id: 'status',
        header: '',
        cell: ({ row }: any) => {
          return !row.original.isFolder ? (
            <FilePDFIconSvg
              color={fileToColor(row.original)}
              size={24}
            ></FilePDFIconSvg>
          ) : (
            <FolderSvg
              color={folderStatusToColor(get(row, 'original.status', ''))}
              size={24}
            ></FolderSvg>
          )
        },
        size: 32
      },
      {
        accessorKey: 'name',
        header: 'Tên file',
        cell: (info: any) => (
          <span className="text-truncate">{info.getValue()}</span>
        ),
        size: 360
      },
      {
        accessorKey: 'size',
        header: 'Kích thước',
        cell: ({ row }) =>
          row.original.isFolder
            ? '--'
            : formatFileSize(get(row, 'original.size', 0))
      },
      {
        header: 'Bìa',
        cell: ({ row }) => {
          if (row.original.isFolder) return '--'
          else {
            const file = get(row, 'original', {}) as FileType
            const isCover = get(file, 'isCover', false)
            return (
              isCover && (
                <Image
                  src="/icons/check-circle.svg"
                  alt="warning"
                  height={16}
                  width={16}
                />
              )
            )
          }
        }
      },
      {
        accessorKey: 'createdAt',
        header: 'Ngày tạo',
        cell: ({ row }) => (
          <span>
            {moment(row.original.createdAt).format('DD/MM/yyyy hh:mm:ss')}
          </span>
        )
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) =>
          row.original.isActionsAllowed && (
            <div className="absolute right-2 -mt-3">
              <Dropdown data={fileOptions}>
                <div className="flex items-center p-1">
                  <MoreVertical size={16} color="#7D7D80" />
                </div>
              </Dropdown>
            </div>
          ),
        size: 24
      }
    ],
    [fileOptions, fileStatusToColor]
  )

  return {
    loading,
    columns,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setRowSelection,
    rowSelection
  }
}
