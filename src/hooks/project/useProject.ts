import { DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import { getProject, getProjects } from '@/request/project/project'
import { getUsers } from '@/request/user'
import { useProjectStore } from '@/store/projectStore'
import { useScanStore } from '@/store/scan/scanStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useUserStore } from '@/store/user/userStore'
import { User } from '@/types/user'
import { set, sortBy } from 'lodash'
import qs from 'qs'
import { useMemo, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import { getStoreUnit, getStoreUnits } from '@/request/storeUnit'
import { mapFolderChilren } from '@/util/store-unit'
import { localStorageHelper } from '@/util/local-storage'
import { PROJECT_ID_KEY } from '@/const/project'
import { defaultRoleToGroupCode } from '@/util/file'
import { DEFAULT_SYSTEM_ROLES } from '@/const/system'
import { assignRoleToField } from '@/util/user'

export const useProject = () => {
  const [loading, setLoading] = useState(false)
  const showError = useSnackBarStore((state) => state.error)
  const [currentUser, isSuperAdmin, isProjectAdmin, isProjectGuest] =
    useUserStore((state) => [
      state.user,
      state.isSuperAdmin,
      state.isProjectAdmin,
      state.isProjectGuest
    ])
  const [currentProject] = useProjectStore((state) => [state.currentProject])

  const isAdmin = useMemo(() => {
    if (isSuperAdmin()) return true
    return isProjectAdmin()
  }, [isProjectAdmin, isSuperAdmin])

  const isGuest = useMemo(() => {
    return isProjectGuest()
  }, [isProjectGuest])

  const [setCurrentProject, setProjects] = useProjectStore((state) => [
    state.setCurrentProject,
    state.setProjects
  ])
  const [
    tree,
    setTree,
    setFiles,
    setLoadingNode,
    userRoleFolderPaths,
    updateTreeBranch
  ] = useScanStore((state) => [
    state.tree,
    state.setTree,
    state.setFiles,
    state.setLoadingNode,
    state.getUserRoleFolderPaths,
    state.updateTreeBranch
  ])
  const [users, setUsers] = useState<User[]>([])
  const [searchKey, setSearchKey] = useState('')

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE)

  const fetchUser = async () => {
    setLoading(true)
    try {
      const query = qs.stringify({
        populate: ['avatar'],
        start: 0,
        limit: 1000
      })
      const res = await getUsers(query)
      if (res) {
        setUsers(res)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải dữ liệu dự án!')
    } finally {
      setLoading(false)
    }
  }

  const fetchProject = async (projectId: number) => {
    setLoading(true)
    try {
      const query = qs.stringify({
        populate: ['configurations', 'categories', 'formFiles', 'rootFolder']
      })
      const res = await getProject(projectId, query)
      if (res) {
        setCurrentProject(res.data)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải dữ liệu dự án!')
    } finally {
      setLoading(false)
    }
  }

  const fetchProjects = useDebouncedCallback(async () => {
    setLoading(true)
    try {
      const filters = []
      if (searchKey) {
        filters.push({
          $or: [
            { name: { $contains: searchKey } },
            { code: { $contains: searchKey } }
          ]
        })
      }
      if (!isSuperAdmin())
        filters.push({
          users: {
            id: {
              $eq: currentUser!.id
            }
          }
        })
      const query = {
        populate: ['configurations', 'rootFolder', 'rootFolder.children'],
        filters: {
          $and: filters
        },
        sort: ['createdAt:desc']
      }
      const res = await getProjects(qs.stringify(query))
      if (res) {
        setProjects(res.data)
        setTotalDocs(res.meta.pagination.total)
        setTotalPage(res.meta.pagination.pageCount)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải dữ liệu dự án!')
    } finally {
      setLoading(false)
    }
  }, 500)

  const fetchStoreUnit = async (id: number) => {
    const query = qs.stringify(
      {
        populate: {
          // children: {
          //   sort: ['name:asc'], // Sorting children by name
          //   populate: {
          //     children: {
          //       sort: ['name:asc'], // Sorting nested children by name
          //       populate: {
          //         children: true,
          //         uploader: true,
          //         userInput: true,
          //         parent: {
          //           populate: {
          //             assignFormFiles: {
          //               populate: {
          //                 configures: {
          //                   populate: {
          //                     field: true
          //                   }
          //                 }
          //               }
          //             }
          //           }
          //         },
          //         cloneTo: true,
          //         formFile: true,
          //         assignFormFiles: {
          //           populate: {
          //             configures: {
          //               populate: {
          //                 field: true
          //               }
          //             }
          //           }
          //         }
          //       }
          //     },
          //     uploader: true,
          //     userInput: true,
          //     cloneTo: true,
          //     parent: {
          //       populate: {
          //         assignFormFiles: {
          //           populate: {
          //             configures: {
          //               populate: {
          //                 field: true
          //               }
          //             }
          //           }
          //         }
          //       }
          //     },
          //     scanners: {
          //       populate: {
          //         avatar: true
          //       }
          //     },
          //     scanCheckers: {
          //       populate: {
          //         avatar: true
          //       }
          //     },
          //     inputters: {
          //       populate: {
          //         avatar: true
          //       }
          //     },
          //     inputCheckers: {
          //       populate: {
          //         avatar: true
          //       }
          //     },
          //     formFile: true,
          //     assignFormFiles: {
          //       populate: {
          //         configures: {
          //           populate: {
          //             field: true
          //           }
          //         }
          //       }
          //     },
          //     formFileData: true
          //   }
          // },
          parent: {
            populate: {
              assignFormFiles: {
                populate: {
                  configures: {
                    populate: {
                      field: true
                    }
                  }
                }
              }
            }
          },
          origin: true,
          cloneTo: true,
          uploader: true,
          userInput: true,
          scanners: {
            populate: {
              avatar: true
            }
          },
          scanCheckers: {
            populate: {
              avatar: true
            }
          },
          inputters: {
            populate: {
              avatar: true
            }
          },
          inputCheckers: {
            populate: {
              avatar: true
            }
          },
          formFile: true,
          assignFormFiles: {
            populate: {
              configures: {
                populate: {
                  field: true
                }
              }
            }
          }
        }
      },
      { encodeValuesOnly: true }
    )
    const res = await getStoreUnit(id, query)
    if (res) {
      return res.data
    }
  }

  const fetchStoreUnitsByScanner = async (
    projectId: number,
    scannerId: number
  ) => {
    const query = qs.stringify({
      populate: [
        'children',
        'parent',
        'parent.assignFormFiles',
        'scanners',
        'scanners.avatar',
        'origin',
        'cloneTo',
        'uploader',
        'children.children',
        'children.uploader',
        'children.parent',
        'assignFormFiles',
        'children.assignFormFiles'
      ],
      filters: {
        $or: [
          {
            scanners: {
              id: {
                $eq: scannerId
              }
            }
          },
          {
            uploader: {
              id: {
                $eq: scannerId
              }
            }
          }
        ],
        project: {
          id: {
            $eq: projectId
          }
        },
        isFolder: true
      },
      pagination: {
        pageSize: 1000,
        page: 1
      }
    })
    const res = await getStoreUnits(query)
    if (res) {
      return res.data
    }
  }

  const fetchStoreUnitByRole = async (role: string, userId: number) => {
    const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY)
    const query = qs.stringify({
      populate: [
        'children',
        'parent',
        'parent.assignFormFiles',
        'scanners',
        'scanners.avatar',
        'origin',
        'cloneTo',
        'uploader',
        'children.children',
        'children.uploader',
        'children.parent',
        'children.formFileData',
        'assignFormFiles',
        'formFileData'
      ],
      filters: {
        [`${assignRoleToField(role)}`]: {
          id: {
            $eq: userId
          }
        },
        project: {
          id: {
            $eq: projectId
          }
        },
        isFolder: true
      },
      pagination: {
        pageSize: 1000,
        page: 1
      }
    })
    const res = await getStoreUnits(query)
    if (res) {
      return res.data
    }
  }

  const handleFetchStoreUnit = async (
    id: number,
    needSetFiles = true,
    role?: string
  ) => {
    try {
      setLoadingNode(id, true)
      const storeUnit = await fetchStoreUnit(id)

      const mappedFolder = mapFolderChilren(
        storeUnit,
        userRoleFolderPaths(),
        currentUser!.id,
        isAdmin,
        role,
        isAdmin
      )
      if (needSetFiles) setFiles(mappedFolder.children)
      set(mappedFolder, 'isChildrenFetched', true)
      updateTreeBranch(mappedFolder)
      return mappedFolder
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải dữ liệu!')
    } finally {
      setLoadingNode(id, false)
    }
  }

  const fetchProjectScanners = async () => {
    const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY)
    setLoading(true)
    try {
      const filters = {
        blocked: {
          $eq: false
        },
        projects: {
          id: {
            $eq: projectId
          }
        },
        groups: {
          code: {
            // $endsWithi: defaultRoleToGroupCode(DEFAULT_SYSTEM_ROLES.SCAN),
            $containsi: [
              currentProject?.name.toUpperCase(),
              defaultRoleToGroupCode(DEFAULT_SYSTEM_ROLES.SCAN)
            ].join('_')
          },
          project: {
            id: {
              $eq: projectId
            }
          }
        }
      }
      const query = qs.stringify({
        filters,
        start: 0,
        limit: 1000,
        populate: [
          'department',
          'groups',
          'gender',
          'position',
          'avatar',
          'projects'
        ]
      })
      const res = await getUsers(query)
      if (res) return res
    } catch (error) {
      showError('Lỗi', 'Lỗi khi lấy danh sách user')
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    fetchProject,
    fetchStoreUnit,
    fetchUser,
    updateTreeBranch,
    users,
    searchKey,
    setSearchKey,
    fetchProjects,
    page,
    setPage,
    totalPage,
    setTotalPage,
    totalDocs,
    setTotalDocs,
    docsPerPage,
    setDocsPerPage,
    isAdmin,
    isGuest,
    fetchStoreUnitsByScanner,
    handleFetchStoreUnit,
    fetchProjectScanners,
    fetchStoreUnitByRole
  }
}
