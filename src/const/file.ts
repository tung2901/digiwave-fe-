export const DOWNLOAD_FILE_TIMEOUT = 30 * 1000;
export const DOWNLOAD_FOLDER_TIMEOUT = 30 * 60 * 1000;

export const CLONE_FOLDER_TIMEOUT = 30 * 60 * 1000;
export const ADJUST_FOLDER_TIMEOUT = 30 * 60 * 1000;
export const COPY_OR_MOVE_FOLDER_TIMEOUT = 30 * 60 * 1000;
export const RENAME_FOLDER_TIMEOUT = 30 * 60 * 1000;
export const EXTRACT_OCR_DATA_TIMEOUT = 10 * 60 * 1000;

export const GET_REPORT_TIMEOUT = 30 * 60 * 1000;
export const EXPORT_REPORT_TIME = 30 * 60 * 1000;

export const ASSIGN_USER_TIMEOUT = 30 * 60 * 1000;

export enum DOWNLOAD_FILE_STATUS {
  SUCCESS = "success",
  ERROR = "error",
  LOADING = "loading",
}

export const DEFAULT_FILE_PER_PAGE = 24;
export const DEFAULT_FILE_PER_PAGE_LIST = 8;
