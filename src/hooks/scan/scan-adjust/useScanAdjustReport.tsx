import { ALL_OPTION, DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import { PROJECT_ID_KEY } from '@/const/project'
import { DEFAULT_SYSTEM_ROLES } from '@/const/system'
import { useProject } from '@/hooks/project/useProject'
import {
  getFileScanReport,
  getScanAdjustReport,
  getStoreUnitByPageSize,
  getStoreUnits,
  getUserReport
} from '@/request/storeUnit'
import { countUsers, getUsers } from '@/request/user'
import { useLoadingStore } from '@/store/loadingStore'
import { useProjectStore } from '@/store/projectStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useUserStore } from '@/store/user/userStore'
import { ScanAdjustReport, ScanFileReport } from '@/types/file'
import { StoreUnit } from '@/types/storeUnit'
import { User } from '@/types/user'
import { defaultRoleToGroupCode } from '@/util/file'
import { localStorageHelper } from '@/util/local-storage'
import { get, set } from 'lodash'
import moment from 'moment'
import { Moment } from 'moment'
import qs from 'qs'
import { useCallback, useEffect, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'

interface UserStats {
  userId?: number
  username?: string
  SCAN?: number
  PENDING_VERIFICATION_SCAN?: number
  VERIFICATION_SCAN?: number
  PENDING_VERIFICATION_INPUT_DATA?: number
  VERIFICATION_INPUT_DATA?: number
  TOTAL?: number
  // other properties...
}

export const useScanAdjustReport = () => {
  const [filterStartDate, setFilterStartDate] = useState<Moment | null>()
  const [filterEndDate, setFilterEndDate] = useState<Moment | null>()
  const [scanFileReport, setScanFileReport] = useState<ScanAdjustReport>()
  const [userIdSelected, setUserIdSelected] = useState('')
  const [loading, setLoading] = useState(false)
  //user table
  const [users, setUsers] = useState<User[]>([])
  const [userReportDatas, setUserReportDatas] = useState<any[]>([])
  const [totalUsers, setTotalUsers] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_DOCS_PER_PAGE)
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  //page size table
  const [files, setFiles] = useState<StoreUnit[]>()
  const [filesPageSize, setFilesPageSize] = useState(DEFAULT_DOCS_PER_PAGE)
  const [filesPage, setFilesPage] = useState(1)
  const [filesTotalPage, setFilesTotalPage] = useState(1)
  const [filesTotal, setFilesTotal] = useState(0)
  const [filterPageSize, setFilterPageSize] = useState(ALL_OPTION.value)

  const currentUser = useUserStore((state) => state.user)
  const currentProject = useProjectStore((state) => state.currentProject)

  const { isAdmin, isGuest } = useProject()
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])

  const fetchUsers = useDebouncedCallback(async (page = 1, pageSize = 10) => {
    setLoading(true)
    try {
      const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY) || 1
      const query = qs.stringify({
        filters: {
          projects: {
            id: {
              $eq: projectId
            }
          },
          groups: {
            code: {
              // $endsWithi: defaultRoleToGroupCode(assignType)
              $eqi: [
                currentProject?.name.toUpperCase(),
                defaultRoleToGroupCode(DEFAULT_SYSTEM_ROLES.SCAN_ADJUST)
              ].join('_')
            },
            project: {
              id: {
                $eq: projectId
              }
            }
          }
        },
        populate: ['groups', 'avatar', 'projects', 'groups.project'],
        start: (page - 1) * pageSize,
        limit: pageSize
        // pagination: {
        //   pageSize: pageSize,
        //   page: page
        // }
      })
      const res = await getUsers(query)
      setUsers(res)
    } catch (error) {
      showError('Lỗi', 'Lỗi khi lấy danh sách user')
    } finally {
      setLoading(false)
    }
  }, 500)

  const fetchFileScanReport = useCallback(async () => {
    try {
      const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY) || 1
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
      const res = await getScanAdjustReport(query)
      if (res) {
        setScanFileReport(res)
      }
    } catch (error) {
      console.log('Unexpected Error')
    }
  }, [userIdSelected, filterStartDate, filterEndDate])

  const mergeObjects = (data: UserStats): UserStats => {
    const result = {
      userId: data.userId || 0,
      username: data.username || 'unkown',
      SCAN: data.SCAN || 0,
      PENDING_VERIFICATION_SCAN: data.PENDING_VERIFICATION_SCAN || 0,
      VERIFICATION_SCAN: data.VERIFICATION_SCAN || 0,
      PENDING_VERIFICATION_INPUT_DATA:
        data.PENDING_VERIFICATION_INPUT_DATA || 0,
      VERIFICATION_INPUT_DATA: data.VERIFICATION_INPUT_DATA || 0
    }
    const TOTAL =
      result.SCAN +
      result.PENDING_VERIFICATION_SCAN +
      result.VERIFICATION_SCAN +
      result.PENDING_VERIFICATION_INPUT_DATA +
      result.VERIFICATION_INPUT_DATA

    return { ...result, TOTAL }
  }

  const fetchFileByPageSize = async (pageSize: string) => {
    try {
      showLoading('Đang tải dữ liệu')
      const projectId = localStorageHelper.getItem<number>('projectId') || 1
      const filters: any[] = [
        {
          project: {
            id: {
              $eq: projectId
            }
          }
        },
        {
          isFolder: {
            $eq: false
          }
        }
      ]
      if (
        userIdSelected &&
        Number(userIdSelected) &&
        Number(userIdSelected) > 0
      )
        filters.push({
          uploader: {
            id: Number(userIdSelected)
          }
        })

      const query = qs.stringify({
        filters: {
          $and: filters
        },
        pagination: {
          page: filesPage,
          pageSize: filesPageSize
        },
        sort: ['updatedAt:desc', 'createdAt:desc'],
        populate: ['uploader', 'project']
      })

      if (!pageSize || pageSize === ALL_OPTION.value) {
        const res = await getStoreUnits(query)
        if (res) {
          setFiles(res.data)
          setFilesTotal(res.meta.pagination.total)
          setFilesTotalPage(res.meta.pagination.pageCount)
        }
      } else {
        const res = await getStoreUnitByPageSize(pageSize, query)
        if (res) {
          setFiles(res.data)
          setFilesTotal(res.meta.pagination.total)
          setFilesTotalPage(res.meta.pagination.pageCount)
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      hideLoading()
    }
  }

  const fetchUserTableData = async () => {
    try {
      showLoading('Đang tải dữ liệu')
      const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY) || 1
      const query = qs.stringify({
        projectId,
        pagination: {
          page: page,
          pageSize: pageSize
        }
      })
      const res = await getUserReport(query)

      const resData = get(res, 'data', [])
      const totalUser = get(res, 'total', 0)

      const resMapped = resData.map((scannerInfo: any) => {
        const resObj = {
          userId: Number(get(scannerInfo, 'user.id')),
          username: get(scannerInfo, 'user.username'),
          ...get(scannerInfo, 'fileStatuses')
        }
        return mergeObjects(resObj)
      })

      setUserReportDatas(resMapped)
      setTotalUsers(totalUser)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      hideLoading()
    }
  }

  const totalPage = Math.ceil(totalUsers / pageSize)

  useEffect(() => {
    fetchFileScanReport()
  }, [userIdSelected, filterStartDate, filterEndDate, fetchFileScanReport])

  useEffect(() => {
    fetchUsers(page, pageSize)
  }, [page, pageSize])

  useEffect(() => {
    fetchFileByPageSize(filterPageSize)
  }, [filesPage, filesPageSize, filterPageSize, userIdSelected])

  useEffect(() => {
    fetchUserTableData()
  }, [users])

  useEffect(() => {
    if (!isAdmin && currentUser) {
      setUserIdSelected(currentUser.id.toString())
    }
    fetchFileScanReport()
    fetchUsers()
  }, [isAdmin, currentUser])

  return {
    filterStartDate,
    filterEndDate,
    files,
    scanFileReport,
    setUserIdSelected,
    setFilterStartDate,
    setFilterEndDate,
    userReportDatas,
    totalUsers,
    setPage,
    setPageSize,
    page,
    pageSize,
    totalPage,
    isAdmin,
    isGuest,
    filesPageSize,
    filesPage,
    filesTotalPage,
    filesTotal,
    setFilesPage,
    setFilesPageSize,
    filterPageSize,
    setFilterPageSize
  }
}
