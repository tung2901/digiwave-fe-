import { fdAxios } from "@/config/axios.config";
import { API_URL } from "@/const/url";

export const updateProject = async (projectId: number, body: any) => {
  const response = await fdAxios.put(
    `${API_URL.PROJECT_CONFIGURATION}/${projectId}`,
    body
  );
  return response.data;
};
