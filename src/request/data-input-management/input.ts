import { ReceiveInputFileBody } from "@/types/file";
import { fdAxios } from "@/config/axios.config";
import { API_URL } from "@/const/url";
import { ReceiveInputDataFileBody } from "@/types/file";

// export const receiveInputFile = async (data: ReceiveInputDataFileBody) => {
//   const response = await fdAxios.post(
//     `${API_URL.FILES}/receive-input-data-file`,
//     data
//   );
//   return response.data;
// };
export const receiveInputFile = async (data: ReceiveInputDataFileBody) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/file/receive-input-data-file`,
    data
  );
  return response.data;
};
export const getFileInputReport = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.FILES}/get-input-report${query}`
  );
  return response.data;
};
