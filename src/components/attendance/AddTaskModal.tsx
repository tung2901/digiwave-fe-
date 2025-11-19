import { Edit2, Plus, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Button } from "../common/Button";
import { Divider } from "../common/Divider";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "../common/Input";
import { AttendanceTask } from "@/types/attendance";
import { taskSchema } from "@/validation/attendance";
import { useSnackBarStore } from "@/store/snackBarStore";
import { get } from "lodash";

type Props = {
  show: boolean;
  onClose?: () => void;
  onEdit?: (data: Partial<AttendanceTask>) => Promise<void>;
  onAdd?: (data: Partial<AttendanceTask>) => Promise<void>;
  task?: AttendanceTask;
  isEdit?: boolean;
};

const defaultValue = {
  name: "",
  requirement: "",
  unit: "",
};

export const AddTaskModal = ({
  show,
  onClose,
  onAdd,
  onEdit,
  task,
  isEdit,
}: Props) => {
  const [formAddData, setFormAddData] =
    useState<Partial<AttendanceTask>>(defaultValue);
  const [loading, setLoading] = useState(false);
  const [showError] = useSnackBarStore((state) => [state.error]);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<AttendanceTask>({
    mode: "onSubmit",
    resolver: zodResolver(taskSchema),
  });

  const handleClose = () => {
    onClose?.();
    setFormAddData(defaultValue);
    reset(defaultValue);
  };

  const handleAdd = async (formAddData: any) => {
    setLoading(true);
    try {
      await onAdd?.(formAddData);
      reset(defaultValue);
    } catch (error) {
      console.error(error);
      showError("Lỗi", "Có lỗi xảy ra khi thêm công việc");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (formEditData: any) => {
    setLoading(true);
    try {
      await onEdit?.(formEditData);
      reset(defaultValue);
    } catch (error) {
      console.error(error);
      showError("Lỗi", "Có lỗi xảy ra khi sửa công việc");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (show && isEdit && task) {
      reset(task);
    } else if (show && !isEdit) {
      reset(defaultValue);
    }
  }, [show, isEdit, reset, task]);

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto flex flex-col bg-white w-[408px] rounded-none p-0">
          <div className="flex items-center justify-between py-4 px-6 w-full">
            <div className="text-lg font-semibold">
              {isEdit ? "Sửa" : "Thêm mới"}
            </div>
            <button onClick={handleClose} disabled={loading}>
              <X size={20} />
            </button>
          </div>
          <Divider />

          <div className="mb-4">
            <form className="px-6 py-4 flex flex-col gap-y-4">
              <div className="flex flex-col gap-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">
                    Tên công việc
                  </div>
                  <div className="text-red-500">*</div>
                </div>
                <Controller
                  name="name"
                  control={control}
                  render={({ field: { value, onChange, disabled } }) => (
                    <Input
                      type="text"
                      value={value}
                      onChange={onChange}
                      placeholder="Nhập dữ liệu"
                      customClassNames="w-full"
                      customInputClassNames="text-sm"
                      error={errors.name?.message}
                      hiddenValidate={disabled}
                      clearable
                    />
                  )}
                />
                {/* onChange={(value: string) => handleChangeBody('code', value)} */}
              </div>
              <div className="flex flex-col gap-2 my-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">
                    Định mức / 8h
                  </div>
                  <div className="text-red-500">*</div>
                </div>
                <Controller
                  name="requirement"
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Input
                      type="number"
                      value={value}
                      placeholder="Nhập dữ liệu"
                      onChange={onChange}
                      customClassNames="w-full"
                      customInputClassNames="text-sm"
                      error={errors.requirement?.message}
                    />
                  )}
                />
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex gap-1">
                  <div className="font-medium text-sm text-black">Đơn vị</div>
                  <div className="text-red-500">*</div>
                </div>
                <Controller
                  name="unit"
                  control={control}
                  render={({ field: { value, onChange, disabled } }) => (
                    <Input
                      type="text"
                      value={value}
                      onChange={onChange}
                      placeholder="Nhập dữ liệu"
                      customClassNames="w-full"
                      customInputClassNames="text-sm"
                      error={errors.unit?.message}
                      hiddenValidate={disabled}
                      clearable
                    />
                  )}
                />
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
              Huỷ
            </Button>
            <Button
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
              onClick={handleSubmit(isEdit ? handleEdit : handleAdd)}
              loading={loading}
            >
              <div className="flex items-center gap-x-1.5">
                {isEdit ? (
                  <Edit2 size={16} color="#fff" />
                ) : (
                  <Plus size={16} color="#fff" />
                )}
                <span className="text-sm text-gray-0 font-medium">
                  {isEdit ? "Chỉnh sửa" : "Thêm mới"}
                </span>
              </div>
            </Button>
          </div>
        </div>
      </div>
    )
  );
};
