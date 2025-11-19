import { DOWNLOAD_FILE_STATUS } from '@/const/file'
import { FileType, FileOrFolder, ScanFileReport } from '@/types/file'
import { Path, TempPath } from '@/types/folder'
import { StoreUnit } from '@/types/storeUnit'
import { findNodeById, replaceFolderNodeById } from '@/util/path'
import { cloneDeep } from 'lodash'
import { create } from 'zustand'

// State và Actions
type State = {
  tree?: StoreUnit
  files: StoreUnit[]
  page: number
  pageSize: number
  totalPage: number
  totalDocs: number
  urlDownLoadFile: string
  downdFileStatus: string
  scanFileReport: Partial<ScanFileReport>
  //Upload
  drawer: boolean
  isFolderUpload: boolean
  uploadFiles: File[]
  uploadTree?: TempPath
  currentFolder?: StoreUnit
  uploadProgresses?: {
    [key: string]: number
  }
  uploadErrors?: {
    [key: string]: any
  }
  uploadSuccesses?: {
    [key: string]: any
  }
  isUploading?: boolean
  estimatedDownloadTime?: number

  //Actions
  loadingNodes: any
  selectedPath?: StoreUnit
  selectedFile?: StoreUnit
  userRoleFolders?: StoreUnit[]

  uploadedCount?: number
  isDownloadingFolder?: boolean
}

type Actions = {
  clear: () => void
  setTree: (tree: StoreUnit) => void
  setFiles: (files: StoreUnit[]) => void
  setPage: (page: number) => void
  setPageSize: (pageSize: number) => void
  setTotalPage: (totalPage: number) => void
  setTotalDocs: (totalDocs: number) => void
  setTreeBranch: (branch: StoreUnit, parentId: number) => void
  updateTreeBranch: (branch: StoreUnit) => void

  setDrawer: (open: boolean) => void
  setIsFolderUpload: (isFolderUpload: boolean) => void
  setUploadTree: (tree: TempPath) => void
  setUploadFiles: (files: File[]) => void
  setCurrentFolder: (folder: StoreUnit) => void
  setSelectedPath: (path: StoreUnit) => void
  setSelectedFile: (file: StoreUnit) => void
  setIsUploading: (isUploading: boolean) => void
  setEstimatedDownloadTime: (time: number) => void
  setUrlDownloadFile: (urlDownLoadFile: string) => void
  setUploadError: (index: number, error: string, file: any) => void
  setUploadSuccess: (index: number, file: any) => void
  setUploadProgress: (index: number, progress: number) => void
  setLoadingNode: (id: number, loading: boolean) => void
  setDownloadFileStatus: (downdFileStatus: DOWNLOAD_FILE_STATUS) => void

  setUserRoleFolders: (folders: StoreUnit[]) => void
  getUserRoleFolderPaths: () => string[]
  setUploadedCount: (count: number) => void
  increaseUploadedCount: () => void

  setDownloadingFolder: (isDownloadingFolder: boolean) => void
}

// Default value for state
const defaultStates: State = {
  files: [],
  uploadFiles: [],
  drawer: false,
  isFolderUpload: false,
  isUploading: false,
  uploadProgresses: {},
  uploadErrors: {},
  uploadSuccesses: {},
  scanFileReport: {
    filePageSizes: {},
    fileStatuses: {}
  },

  isDownloadingFolder: false,

  page: 1,
  pageSize: 10,
  totalPage: 1,
  totalDocs: 0,
  urlDownLoadFile: '',
  downdFileStatus: DOWNLOAD_FILE_STATUS.LOADING,
  loadingNodes: {},
  userRoleFolders: [],

  uploadedCount: 0
}

// create store using zustands
export const useScanStore = create<State & Actions>((set, get) => ({
  ...defaultStates,
  setDownloadingFolder: (isDownloadingFolder: boolean) => {
    set({ isDownloadingFolder })
  },
  setUploadSuccess: (index: number, file: any) => {
    set((state) => ({
      uploadSuccesses: {
        ...state.uploadSuccesses,
        [index]: file
      }
    }))
  },
  setUploadedCount: (count: number) => {
    set({ uploadedCount: count })
  },
  increaseUploadedCount: () => {
    set((state) => {
      return { uploadedCount: state.uploadedCount! + 1 }
    })
  },
  updateTreeBranch: (branch: StoreUnit) => {
    if (!get().tree) return
    set((state) => {
      const tempTree = cloneDeep(state.tree)
      const updatedTree = replaceFolderNodeById(tempTree!, branch.id!, branch)
      if (updatedTree) {
        return { tree: updatedTree }
      }
      return { tree: state.tree }
    })
  },
  getUserRoleFolderPaths: () => {
    const userRoleFolders = get().userRoleFolders ?? []
    return userRoleFolders.map((folder) => folder.path)
  },
  setUserRoleFolders: (folders: StoreUnit[]) => {
    set({ userRoleFolders: folders })
  },
  setLoadingNode: (id: number, loading: boolean) => {
    set((state) => ({
      loadingNodes: { ...state.loadingNodes, [id]: loading }
    }))
  },
  setPage: (page: number) => {
    set({ page })
  },
  setPageSize: (pageSize: number) => {
    set({ pageSize })
  },
  setTotalPage: (totalPage: number) => {
    set({ totalPage })
  },
  setTotalDocs: (totalDocs: number) => {
    set({ totalDocs })
  },
  setFiles: (files: StoreUnit[]) => {
    set({ files })
  },
  setUploadError: (index: number, error: string, file: any) => {
    set((state) => ({
      uploadErrors: {
        ...state.uploadErrors,
        [index]: {
          file,
          error
        }
      }
    }))
  },
  setEstimatedDownloadTime: (time: number) => {
    set({ estimatedDownloadTime: time })
  },
  setCurrentFolder: (folder: StoreUnit) => {
    set({ currentFolder: folder })
  },
  setSelectedFile: (file: StoreUnit) => {
    set({ selectedFile: file })
  },
  setUploadProgress: (index: number, progress: number) => {
    set((state) => ({
      uploadProgresses: { ...state.uploadProgresses, [index]: progress }
    }))
  },
  setIsUploading: (isUploading: boolean) => {
    set({ isUploading })
  },
  setTreeBranch: (branch: StoreUnit, parentId: number) => {
    const tree = get().tree
    if (!tree) return
    const parent = findNodeById(tree, parentId)
    if (!parent) return
    parent.children = parent.children || []
    parent.children.push(branch)
    set({ tree })
  },
  clear: () => {
    set({
      uploadFiles: [],
      drawer: false,
      isFolderUpload: false,
      isUploading: false,
      uploadProgresses: {},
      uploadErrors: {},
      uploadSuccesses: {},

      page: 1,
      pageSize: 10,
      totalPage: 1,
      totalDocs: 0
    })
  },
  setTree: (tree: StoreUnit) => {
    set({ tree })
  },
  setDrawer: (open: boolean) => {
    set({ drawer: open })
  },
  setIsFolderUpload: (isFolderUpload: boolean) => {
    set({ isFolderUpload })
  },
  setUploadTree: (tree: TempPath) => {
    set({ uploadTree: tree })
  },
  setUploadFiles: (files: File[]) => {
    set({ uploadFiles: files })
  },
  setSelectedPath: (path: StoreUnit) => {
    set({ selectedPath: path })
  },
  setUrlDownloadFile: (urlDownLoadFile: string) => {
    set({
      urlDownLoadFile
    })
  },
  setDownloadFileStatus: (downdFileStatus: DOWNLOAD_FILE_STATUS) => {
    set({
      downdFileStatus
    })
  }
}))
