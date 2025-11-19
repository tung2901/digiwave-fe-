import { useProject } from '@/hooks/project/useProject'
import { getFileInputReport } from '@/request/data-input-management/input'
import { getFiles, getFileScanReport } from '@/request/file'
import {
  getInputVerificationReport,
  getScanVerificationReport
} from '@/request/verification-scan/verification'
import { useUserStore } from '@/store/user/userStore'
import { localStorageHelper } from '@/util/local-storage'
import moment from 'moment'
import { Moment } from 'moment'
import qs from 'qs'
import { useCallback, useEffect, useState } from 'react'

export const useInputVerificationReport = () => {
  const [filterStartDate, setFilterStartDate] = useState<Moment | null>()
  const [filterEndDate, setFilterEndDate] = useState<Moment | null>()
  const [userIdSelected, setUserIdSelected] = useState('')
  const [inputVerificationReport, setInputVerificationReport] = useState<any>()
  const [scanVerificationReport, setScanVerificationReport] = useState<any>()
  const { isAdmin, isGuest } = useProject()
  const currentUser = useUserStore((state) => state.user);

  const fetchInputVerificationReport = async () => {
    try {
      if (!isAdmin && !isGuest && !userIdSelected) return;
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
      const res = await getInputVerificationReport(query)
      if (res) {
        setInputVerificationReport(res)
      }
    } catch (error) {
      console.log('Unexpected Error')
    }
  }

  useEffect(() => {
    fetchInputVerificationReport()
  }, [userIdSelected, filterStartDate, filterEndDate])

  useEffect(() => {
    if (!isAdmin && !isGuest && currentUser) {
      setUserIdSelected(currentUser.id.toString())
    }
  }, [isAdmin, isGuest, currentUser])

  return {
    filterStartDate,
    filterEndDate,
    scanVerificationReport,
    inputVerificationReport,
    setUserIdSelected,
    setFilterStartDate,
    setFilterEndDate,
    isAdmin,
    isGuest
  }
}
