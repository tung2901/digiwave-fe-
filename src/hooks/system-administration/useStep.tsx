import { useSnackBarStore } from "@/store/snackBarStore";
import { User } from "@/types/user";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";

export const useStep = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const showError = useSnackBarStore((state) => state.error);

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "code",
      header: "Mã",
      cell: (info: any) => info.getValue(),
    },
    {
      accessorKey: "name",
      header: "Tên",
      cell: (info: any) => info.getValue(),
    },
    {
      accessorKey: "description",
      header: "Mô tả",
      cell: (info: any) => info.getValue(),
    },
  ];

  useEffect(() => {}, []);

  return {
    loading,
    columns,
    users,
  };
};
