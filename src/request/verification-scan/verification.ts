import { fdAxios } from "@/config/axios.config";
import { API_URL } from "@/const/url";
import { ReceiveVerificationFileBody } from "@/types/file";

// export const receiveVerificationFile = async (
//   data: ReceiveVerificationFileBody
// ) => {
//   const response = await fdAxios.post(
//     `${API_URL.FILES}/receive-verification-file`,
//     data
//   );
//   return response.data;
// };
export const receiveVerificationFile = async (
  data: ReceiveVerificationFileBody
) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/file/receive-verification-file`,
    data
  );
  return response.data;
};

export const getScanVerificationReport = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.FILE_LOGS}/scan-verification-report${query}`
  );
  return response.data;
};
export const getInputVerificationReport = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.FILE_LOGS}/input-verification-report${query}`
  );
  return response.data;
};
