import { getUsers } from "@/request/user";
import { useConfirmModalStore } from "@/store/confirmModalStore";
import { useLoadingStore } from "@/store/loadingStore";
import { useProjectStore } from "@/store/projectStore";
import { useSnackBarStore } from "@/store/snackBarStore";
import { User } from "@/types/user";
import { localStorageHelper } from "@/util/local-storage";
import { get } from "lodash";
import qs from "qs";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDebouncedCallback } from "use-debounce";

export const useUserSelect = (groups?: string[]) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchKey, setSearchKey] = useState("");

  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);
  const [docsPerPage, setDocsPerPage] = useState(10);
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide,
  ]);

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);
  const [currentProject] = useProjectStore((state) => [state.currentProject]);
  const [updateModal, setUpdateModal] = useState(false);

  const fetchUsers = useDebouncedCallback(async () => {
    setLoading(true);
    try {
      const filters = [
        {
          projects: get(currentProject, "id", 1),
        },
      ] as any;
      if (searchKey)
        filters.push({
          $or: [
            { username: { $contains: searchKey } },
            { email: { $contains: searchKey } },
            { phoneNumber: { $contains: searchKey } },
            { fullName: { $contains: searchKey } },
          ],
        });
      if (groups) {
        filters.push({
          groups: {
            code: {
              $endsWith: groups.map(
                (group) =>
                  `${get(currentProject, "name", "").toUpperCase()}_${group}`
              ),
            },
          },
        });
      }
      const query = qs.stringify({
        filters: {
          $and: filters,
        },
        populate: ["groups", "avatar", "projects", "groups.project"],
        limit: 1000,
        start: 0,
      });
      const res = await getUsers(query);
      setUsers(res);
      setTotalDocs(res.length);
    } catch (error) {
      showError("Lỗi", "Lỗi khi lấy danh sách user");
    } finally {
      setLoading(false);
    }
  }, 500);

  useEffect(() => {
    fetchUsers();
  }, [searchKey, fetchUsers, page, docsPerPage]);

  return {
    users,
    loading,
    searchKey,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setSearchKey,
    setPage,
    setDocsPerPage,
    updateModal,
    setUpdateModal,
    fetchUsers,
  };
};
