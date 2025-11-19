import { fdAxios } from "@/config/axios.config";
import { API_URL } from "@/const/url";
import { GetFormFileDataResponse } from "@/types/form";

export const getFormFileData = async (query?: string) => {
  const response = await fdAxios.get<GetFormFileDataResponse>(
    `${API_URL.FORM_FILE_DATAS}${query ? "?" + query : ""}`
  );
  return response.data;
};

export const deleteFormFileData = async (id: number) => {
  const response = await fdAxios.delete(`${API_URL.FORM_FILE_DATAS}/${id}`);
  return response.data;
};
