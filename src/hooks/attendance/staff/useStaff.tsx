import { DEFAULT_DOCS_PER_PAGE } from "@/const/default";
import { useSnackBarStore } from "@/store/snackBarStore";
import { ColumnDef } from "@tanstack/react-table";
import qs from "qs";
import { useEffect, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { useLoadingStore } from "@/store/loadingStore";
import { AttendanceStaff } from "@/types/attendance";
import { get } from "lodash";
import {
  createStaff,
  getStaffs,
  updateStaff,
} from "@/request/attendance/staff";
import { formatCurrency, formatNumber } from "@/util/helper";
import { Edit } from "lucide-react";

export const useStaff = () => {
  const [staffs, setStaffs] = useState<AttendanceStaff[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchKey, setSearchKey] = useState("");

  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE);

  const [addNewModal, setAddNewModal] = useState(false);
  const [currentStaff, setCurrentStaff] = useState<AttendanceStaff>();
  const [isEdit, setIsEdit] = useState(false);

  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide,
  ]);
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);

  const columns: ColumnDef<AttendanceStaff>[] = [
    {
      accessorKey: "fullName",
      header: "Công việc",
    },
    {
      accessorKey: "isFulltime",
      header: "DHT / Thời vụ",
      cell: (info: any) => {
        const isFulltime = get(info, "row.original.isFulltime", false);
        return isFulltime ? "DHT" : "Thời vụ";
      },
    },
    {
      accessorKey: "baseSalary",
      header: "Mức lương cơ bản 8h",
      cell: (info: any) => (
        <div>{formatCurrency(get(info, "row.original.baseSalary", 0))} VND</div>
      ),
    },
    {
      accessorKey: "projectSalary",
      header: "Mức lương dự án 8h",
      cell: (info: any) => (
        <div>
          {formatCurrency(get(info, "row.original.projectSalary", 0))} VND
        </div>
      ),
    },
    {
      accessorKey: "overtimeFactor",
      header: "Hệ số lương tăng ca",
      cell: (info: any) => (
        <div>{formatNumber(get(info, "row.original.overtimeFactor", 0))}</div>
      ),
    },
    {
      accessorKey: "sundayFactor",
      header: "Hệ số lương chủ nhật",
      cell: (info: any) => (
        <div>{formatNumber(get(info, "row.original.sundayFactor", 0))}</div>
      ),
    },
    {
      id: "actions",
      cell: (info: any) => (
        <div
          className="cursor-pointer"
          onClick={() => handleOnEdit(get(info, "row.original"))}
        >
          <Edit size={20} color="#5A69CC" />
        </div>
      ),
    },
  ];

  const searchStaffs = useDebouncedCallback(async () => {
    setLoading(true);
    try {
      const filters = [];
      if (searchKey) filters.push({ fullName: { $contains: searchKey } });
      const query = qs.stringify({
        filters: {
          $and: filters,
        },
        pagination: {
          page: page,
          pageSize: docsPerPage,
        },
        sort: ["updatedAt:desc", "createdAt:desc"],
        populate: ["linkedAccount"],
      });
      const res = await getStaffs(query);
      if (res) {
        setStaffs(res.data);
        setTotalDocs(res.meta.pagination.total);
        setTotalPage(res.meta.pagination.pageCount);
      }
    } catch (error) {
      console.error(error);
      showError("Lỗi", "Lỗi khi lấy danh sách nhân sự");
    } finally {
      setLoading(false);
    }
  }, 200);

  const handleAddNew = async (formAddData: Partial<AttendanceStaff>) => {
    const query = {
      data: formAddData,
    };
    const res = await createStaff(query);
    await searchStaffs();
    showSuccess("Thành công", "Thêm mới thành công");
    setAddNewModal(false);
  };

  const handleEdit = async (formEditData: Partial<AttendanceStaff>) => {
    if (!currentStaff) {
      showError("Lỗi", "Không tìm thấy nhân viên");
      return;
    }
    const query = {
      data: formEditData,
    };
    const res = await updateStaff(currentStaff.id, query);
    await searchStaffs();
    showSuccess("Thành công", "Sửa thông tin thành công");
    setAddNewModal(false);
  };

  const handleOnEdit = (staff: AttendanceStaff) => {
    setIsEdit(true);
    setCurrentStaff(staff);
    setAddNewModal(true);
  };

  const handleAddNewClick = () => {
    setIsEdit(false);
    setAddNewModal(true);
  };

  useEffect(() => {
    searchStaffs();
  }, [searchKey, searchStaffs, page, docsPerPage]);

  return {
    loading,
    columns,
    staffs,
    searchKey,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setSearchKey,
    setPage,
    setDocsPerPage,
    addNewModal,
    setAddNewModal,
    handleAddNewClick,
    handleAddNew,
    handleEdit,
    isEdit,
    currentStaff,
  };
};
