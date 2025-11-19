import { useProject } from '@/hooks/project/useProject'
import { getFileInputReport } from '@/request/storeUnit'
import { useUserStore } from '@/store/user/userStore'
import { StoreUnit } from '@/types/storeUnit'
import { localStorageHelper } from '@/util/local-storage'
import moment from 'moment'
import { Moment } from 'moment'
import qs from 'qs'
import { useCallback, useEffect, useState } from 'react'

export const useInputReport = () => {
  const [filterStartDate, setFilterStartDate] = useState<Moment | null>()
  const [filterEndDate, setFilterEndDate] = useState<Moment | null>()
  const [userIdSelected, setUserIdSelected] = useState('')
  const [inputFileReport, setfileInputReport] = useState<any>()
  const { isAdmin, isGuest } = useProject()
  const currentUser = useUserStore((state) => state.user)

  //show file
  const [showFile, setShowFile] = useState<StoreUnit>()
  const [showFileDialog, setShowFileDialog] = useState(false)

  const handleShowFile = (file: StoreUnit) => {
    setShowFile(file)
    setShowFileDialog(true)
  }

  const fetchFileInputReport = useCallback(async () => {
    try {
      if (!isAdmin && !isGuest && !userIdSelected) return
      const projectId = localStorageHelper.getItem<number>('projectId') || 1
      let data = {
        projectId
      } as any
      if (Number(userIdSelected) && Number(userIdSelected) > 0) {
        data = {
          ...data,
          userId: Number(userIdSelected)
        }
      }
      if (filterStartDate) {
        data = {
          ...data,
          startDate: moment(filterStartDate).toISOString()
        }
      }
      if (filterEndDate) {
        data = {
          ...data,
          endDate: moment(filterEndDate).toISOString()
        }
      }

      const query = qs.stringify(data, { addQueryPrefix: true })
      const res = await getFileInputReport(query)
      if (res) {
        setfileInputReport(res)
      }
    } catch (error) {
      console.log('Unexpected Error')
    }
  }, [userIdSelected, filterStartDate, filterEndDate])

  useEffect(() => {
    fetchFileInputReport()
  }, [userIdSelected, filterStartDate, filterEndDate])

  useEffect(() => {
    if (!isAdmin && !isGuest && currentUser) {
      setUserIdSelected(currentUser.id.toString())
    }
  }, [isAdmin, isGuest, currentUser])

  return {
    filterStartDate,
    filterEndDate,
    inputFileReport,
    setUserIdSelected,
    setFilterStartDate,
    setFilterEndDate,
    isAdmin,
    isGuest,
    showFile,
    showFileDialog,
    setShowFileDialog,
    handleShowFile
  }
}
