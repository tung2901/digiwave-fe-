import { fdAxios } from "@/config/axios.config";
import { API_URL } from "@/const/url";
import {
  FileType,
  FileLog,
  GetFileLogResponse,
  GetFilesResponse,
  VerificationScanFileBody,
  ReceiveInputDataFileBody,
  ChangeVerificationInputDataFileBody,
  VerificationInputDataFileBody,
  ErrorReportInputDataFileBody,
  ChangeVerificationScanFileBody,
  ScanFileReport,
} from "@/types/file";
import { get } from "lodash";

export const uploadFile = async (
  formData: FormData,
  onUpdateProgress?: (progress: number) => void,
  isUploadFolder = false
) => {
  const response = await fdAxios.post(
    `${API_URL.FILES}/${isUploadFolder ? "upload-folder" : "upload"}`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress(progressEvent) {
        const progress = (progressEvent.loaded / progressEvent.total!) * 100;
        onUpdateProgress?.(progress);
      },
    }
  );
  return response.data;
};

export const reUploadFile = async (
  formData: FormData,
  onUpdateProgress?: (progress: number) => void
) => {
  const response = await fdAxios.post(`${API_URL.FILES}/re-upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress(progressEvent) {
      const progress = (progressEvent.loaded / progressEvent.total!) * 100;
      onUpdateProgress?.(progress);
    },
  });
  return response.data;
};

// export const getFiles = async (query?: string) => {
//   const response = await fdAxios.get<GetFilesResponse>(
//     `${API_URL.FILES}${query ? "?" + query : ""}`
//   );
//   return response.data;
// };
export const getFiles = async (query?: string) => {
  const response = await fdAxios.get<GetFilesResponse>(
    `${API_URL.STORE_UNITS}${query ? "?" + query : ""}`
  );
  return response.data;
};

export const getFileLogs = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.FILE_LOGS}${query ? "?" + query : ""}`
  );
  return response.data;
};

// export const downloadFile = async (fileId: number) => {
//   const response = await fdAxios.get(`${API_URL.FILES}/download/${fileId}`, {
//     responseType: "blob",
//   });
//   return response.data;
// };
export const downloadFile = async (fileId: number) => {
  const response = await fdAxios.get(
    `${API_URL.STORE_UNITS}/file/download/${fileId}`,
    {
      responseType: "blob",
    }
  );
  return response.data;
};

export const downloadFolder = async (folderId: number) => {
  const response = await fdAxios.get(
    `${API_URL.FILES}/download-folder/${folderId}`,
    {
      responseType: "blob",
    }
  );
  return response.data;
};

export const editFile = async (fileId: number, data?: any) => {
  const response = await fdAxios.put(`${API_URL.STORE_UNITS}/${fileId}`, {
    data: data,
  });
  return response.data;
};

export const deleteFile = async (fileId: number) => {
  const response = await fdAxios.put(`${API_URL.FILES}/${fileId}`, {
    data: {
      isDeleted: true,
    },
  });
  return response.data;
};

export const verificationScanFile = async (body: VerificationScanFileBody) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/file/verification-scan-file`,
    body
  );
  return response.data;
};

export const receiveInputDataFile = async (data: ReceiveInputDataFileBody) => {
  const response = await fdAxios.post(
    `${API_URL.FILES}/receive-input-data-file`,
    data
  );
  return response.data;
};

export const changeVerificationInputData = async (
  body: ChangeVerificationInputDataFileBody
) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/file/change-verification-input-data`,
    body
  );
  return response.data;
};

export const verificationInputDataFile = async (
  body: VerificationInputDataFileBody
) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/file/verification-input-data-file`,
    body
  );
  return response.data;
};

export const errorReportInputDataFile = async (
  body: ErrorReportInputDataFileBody
) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/file/error-report-input-data-file`,
    body
  );
  return response.data;
};

export const getFile = async (fileId: number, query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.STORE_UNITS}/${fileId}${query ? "?" + query : ""}`
  );
  return response.data;
};

export const changeVerificationScan = async (
  body: ChangeVerificationScanFileBody
) => {
  const response = await fdAxios.post(
    `${API_URL.FILES}/change-verification-scan`,
    body
  );
  return response.data;
};

export const getFileScanReport = async (query?: string) => {
  const response = await fdAxios.get<ScanFileReport>(
    `${API_URL.FILES}/get-scan-report${query}`
  );
  return response.data;
};

export const exportFileListExcel = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.FILES}/export-excel${query ? "?" + query : ""}`,
    {
      responseType: "blob",
    }
  );
  return response.data;
};

export const exportHistoryListExcel = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.FILE_LOGS}/export-excel${query ? "?" + query : ""}`,
    {
      responseType: "blob",
    }
  );
  return response.data;
};
