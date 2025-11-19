import LoadingPage from "@/app/loading";
import { APP_URL } from "@/const/appUrl";
import { PROJECT_ID_KEY } from "@/const/project";
import { useProject } from "@/hooks/project/useProject";
import { useProjectStore } from "@/store/projectStore";
import { useSnackBarStore } from "@/store/snackBarStore";
import { localStorageHelper } from "@/util/local-storage";
import { useRouter } from "next/navigation";
import React, {
  PropsWithChildren,
  useCallback,
  useEffect,
  useState,
} from "react";

export const ProjectProvider = ({ children }: PropsWithChildren) => {
  const router = useRouter();
  const showError = useSnackBarStore((state) => state.error);
  const { fetchProject } = useProject();
  const [loading, setLoading] = useState(true);

  const handleFetchProject = useCallback(
    async (projectId: number) => {
      setLoading(true);
      try {
        const res = await fetchProject(projectId);
      } catch (error) {
        console.error(error);
        showError("Lỗi", "Không thể tải dữ liệu dự án!");
        router.push(APP_URL.PROJECT);
      } finally {
        setLoading(false);
      }
    },
    [fetchProject, router, showError]
  );

  useEffect(() => {
    const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY);
    if (!projectId) {
      showError("Lỗi", "Không tìm thấy dự án!");
      router.push(APP_URL.PROJECT);
      return;
    }
    if (projectId) {
      handleFetchProject(projectId);
      return;
    }
  }, []);

  return loading ? <LoadingPage /> : children;
};
