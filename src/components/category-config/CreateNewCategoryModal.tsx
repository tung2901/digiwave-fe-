import { useSnackBarStore } from "@/store/snackBarStore";
import { Divider } from "@mui/material";
import { Plus, Trash, X } from "lucide-react";
import React, { useState, useRef, useEffect, useMemo } from "react";
import { Button } from "../common/Button";
import { ColumnDef } from "@tanstack/react-table";
import { EditableCell } from "../project/EditableCell";
import { Category, CategoryMetadata } from "@/types/category";
import { assign, cloneDeep, get, set } from "lodash";
import { CategoryTable } from "./CategoryTable";
import { categoryEntrySchema } from "@/validation/category";
import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "../common/Input";
import { useConfirmModalStore } from "@/store/confirmModalStore";

type Props = {
  data: { id: number; name: string }[];
  loading: boolean;
  type: string;
  typeLabel: string;
  show: boolean;
  onClose?: () => void;
  onConfirm?: (data: any) => Promise<void>;
  onDelete?: () => Promise<void>;
  category?: Category;
  isEditing?: boolean;
};

export const CreateNewCategoryModal = ({
  show,
  onClose,
  onConfirm,
  onDelete,
  loading,
  category,
  isEditing,
}: Props) => {
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);
  const showConfirm = useConfirmModalStore((state) => state.show);

  const [rowdata, setRowdata] = useState<CategoryMetadata[]>([]);
  const [errors, setErrors] = useState({});
  const parentDefaultValues = {
    code: "",
    value: "",
  };

  const categoryTableRef = useRef<any>();
  const {
    control,
    handleSubmit,
    formState: { errors: parentErrors },
    reset,
  } = useForm<CategoryMetadata>({
    mode: "onSubmit",
    resolver: zodResolver(categoryEntrySchema),
    defaultValues: parentDefaultValues,
  });

  const handleClose = () => {
    onClose?.();
  };

  const showParentError = () => {
    showError("Lỗi", "Dữ liệu không hợp lệ");
  };

  const handleDelete = async () => {
    showConfirm({
      title: "Xác nhận xoá",
      content: "Bạn có chắc chắn muốn xoá danh mục này khỏi dự án?",
      beforeConfirm: async () => {
        await onDelete?.();
      },
    });
  };

  const handleConfirm = async (parentData: any) => {
    // if (categoryTableRef.current) {
    //   const tableData = categoryTableRef.current.getTableData()
    //   setMetadata(tableData)
    // }
    // set lại data cho rowdata
    // setMetadata(defaultFormCategoryData);
    // handleClose();
    // if (metadata) {
    //   await onConfirm?.(metadata)
    // }

    // if (rowdata.length > 0) {
    //   let isValid = true
    //   rowdata.forEach((row, index) => {
    //     try {
    //       categoryEntrySchema.parse(row)
    //     } catch (error) {
    //       if (error instanceof z.ZodError) {
    //         isValid = false
    //         console.error('Error: ', error.issues)
    //         showError('Lỗi', 'Dữ liệu không hợp lệ')
    //         setErrors((prev) => ({ ...prev, [index]: error.issues }))
    //       } else {
    //         console.error('Unexpected error: ', error)
    //       }
    //     }
    //   })
    //   if (!isValid) {
    //     showError('Lỗi', 'Dữ liệu không hợp lệ')
    //     return
    //   }
    // }
    const entries = rowdata.map((row) => ({
      code: row.code,
      name: row.value,
    }));
    const body = {
      name: parentData.value,
      code: parentData.code,
      data: entries,
    };
    if (isEditing) set(body, "id", category?.id);
    await onConfirm?.(body);
  };

  const handleDeleteRow = (index: number) => {
    setRowdata((prev) => {
      const newRowdata = prev.filter((_, i) => i !== index);
      return [...newRowdata];
    });
  };

  const handleEditCell = (
    rowIndex: number,
    column: string,
    value: string | number
  ) => {
    setRowdata((prev) => {
      const newData = cloneDeep(prev);
      assign(newData[rowIndex], { [column]: value });
      return newData;
    });
  };

  const handleAddRow = () => {
    const newRow: CategoryMetadata = {
      code: "",
      value: "",
    };
    setRowdata([...rowdata, newRow]);
  };

  const columns: ColumnDef<any>[] = useMemo(
    () => [
      {
        id: "action",
        header: "",
        cell: ({ row }) => {
          return (
            <Trash
              size={16}
              className="cursor-pointer"
              onClick={() => {
                handleDeleteRow(row.index);
              }}
            />
          );
        },
        size: 32,
      },
      {
        header: "STT",
        cell: ({ row }: any) => <span>{row.index + 1}</span>,
        size: 32,
      },
      {
        accessorKey: "code",
        header: "Mã",
        cell: ({ row }) => (
          <EditableCell
            value={get(row, "original.code", "")}
            row={row.index}
            column="code"
            updateMyData={handleEditCell}
            placeholder="Nhập mã"
            error={get(errors, `[${row.index}][0].message`, "")}
          />
        ),
      },
      {
        accessorKey: "value",
        header: "Giá trị",
        cell: ({ row }) => (
          <EditableCell
            value={get(row, "original.value", "")}
            row={row.index}
            column="value"
            placeholder="Nhập tên"
            updateMyData={handleEditCell}
            error={get(errors, `[${row.index}][1].message`, "")}
          />
        ),
      },
    ],
    [show, errors]
  );

  useEffect(() => {
    reset(parentDefaultValues);
    setRowdata([]);
    setErrors({});
    if (!category || !isEditing) {
      return;
    }
    const parentData = {
      code: category.code,
      value: category.name,
    };
    reset(parentData);
    setRowdata([]);
    if (category.entries.length > 0) {
      const data = category.entries.map((entry) => ({
        code: entry.code,
        value: entry.name,
      }));
      setRowdata(data);
    }
  }, [show, category?.id]);

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto flex flex-col bg-white w-[808px] rounded-none p-0">
          <div className="flex items-center justify-between py-4 px-6 w-full">
            <div className="text-lg font-semibold">
              {isEditing ? "Cập nhật danh mục" : "Tạo danh mục mới"}
            </div>
            <button onClick={handleClose} disabled={loading}>
              <X size={20} />
            </button>
          </div>
          <Divider />

          <div className="mb-4 h-[372px] overflow-y-auto">
            <form className="px-6 py-4 flex flex-col gap-y-4">
              <div className="flex flex-col gap-2 my-2 text-sm text-gray-80">
                <div className="w-full">
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div>
                      <div className="flex gap-1 mb-2">
                        <div className="font-medium text-black">Mã</div>
                        <div className="text-red-500">*</div>
                      </div>
                      <div>
                        <Controller
                          name="code"
                          control={control}
                          render={({ field: { value, onChange } }) => (
                            <Input
                              type="text"
                              value={value || ""}
                              onChange={onChange}
                              placeholder="Nhập mã"
                              customClassNames="w-full"
                              customInputClassNames="text-sm"
                              error={get(parentErrors, "code.message", "")}
                              clearable
                            />
                          )}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex gap-1 mb-2">
                        <div className="font-medium text-black">
                          Tên danh mục
                        </div>
                        <div className="text-red-500">*</div>
                      </div>
                      <div>
                        <Controller
                          name="value"
                          control={control}
                          render={({ field: { value, onChange } }) => (
                            <Input
                              type="text"
                              value={value || ""}
                              onChange={onChange}
                              placeholder="Nhập giá trị"
                              customClassNames="w-full"
                              customInputClassNames="text-sm"
                              error={get(parentErrors, "value.message", "")}
                              clearable
                            />
                          )}
                        />
                      </div>
                    </div>
                  </div>
                  <CategoryTable
                    ref={categoryTableRef}
                    data={rowdata}
                    columns={columns}
                  ></CategoryTable>
                  <Button
                    loading={loading}
                    textColor="#5A69CC"
                    className="mx-auto mt-4 border border-[#5A69CC]"
                    onClick={handleAddRow}
                  >
                    <Plus size={16} className="mr-2" />
                    Trường thông tin
                  </Button>
                </div>
              </div>
            </form>
          </div>
          <Divider />
          <div className="flex justify-between p-6">
            <Button
              onClick={handleClose}
              size="small"
              outlined
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
              disabled={loading}
            >
              Thoát
            </Button>
            <div className="flex gap-x-1.5">
              {isEditing && (
                <Button
                  backgroundColor="#D93E2D"
                  textColor="white"
                  onClick={handleDelete}
                >
                  Xoá
                </Button>
              )}
              <Button
                className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
                onClick={handleSubmit(handleConfirm, showParentError)}
                loading={loading}
              >
                <span className="text-sm text-gray-0 font-medium">
                  Xác nhận
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  );
};
