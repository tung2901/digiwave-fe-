"use client";
import { CategorySelect } from "@/components/category-management/CategorySelect";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { UploadImage } from "@/components/common/UploadImage";
import { UserAvatar } from "@/components/common/UserAvatar";
import { useUserAdminStore } from "@/store/category-management/userAdminStore";
import { useSnackBarStore } from "@/store/snackBarStore";
import { CategoryType } from "@/types/category";
import { AccountForm } from "@/types/user";
import { updateAccountSchema } from "@/validation/account";
import { zodResolver } from "@hookform/resolvers/zod";
import TextField from "@mui/material/TextField";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { get } from "lodash";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import DatePicker from "react-date-picker";
import "react-date-picker/dist/DatePicker.css";
import "react-calendar/dist/Calendar.css";
import { CalendarDays } from "lucide-react";

type Props = {
  handleUpdateUser: (formData: any) => Promise<void>;
  handleDeleteUser?: () => Promise<void>;
  showDelete?: boolean;
};

export const InfoTab = ({
  handleUpdateUser,
  handleDeleteUser,
  showDelete = true,
}: Props) => {
  const [loading, setLoading] = useState(false);
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentUser, file, setCurrentUser, setFile, drawer, toggleDrawer] =
    useUserAdminStore((state) => [
      state.selectedUser,
      state.file,
      state.setCurrentUser,
      state.setFile,
      state.drawer,
      state.toggleDrawer,
    ]);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AccountForm>({
    mode: "onSubmit",
    resolver: zodResolver(updateAccountSchema),
    defaultValues: {
      username: currentUser?.username,
      email: currentUser?.email,
      fullName: currentUser?.fullName,
      phoneNumber: currentUser?.phoneNumber,
      gender: get(currentUser, "gender.id"),
      dob: moment(get(currentUser, "dateOfBirth") ?? new Date()),
      address: currentUser?.address,
      province: currentUser?.province,
      district: currentUser?.district,
      ward: currentUser?.ward,
      department: get(currentUser, "department.id"),
      position: get(currentUser, "position.id"),
    },
  });

  const handleUpdate = async (formData: any) => {
    setLoading(true);
    try {
      if (!currentUser || !currentUser.id) {
        showError("Lỗi", "Cập nhật không thành công");
        return;
      }
      const res = await handleUpdateUser(formData);
      showSuccess("Thành công", "Cập nhật thành công!");
      setIsEditing(false);
      toggleDrawer();
    } catch (error) {
      console.error(error);
      showError("Lỗi", "Cập nhật không thành công");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      if (!currentUser || !currentUser.id) {
        showError("Lỗi", "Cập nhật không thành công");
        return;
      }
      handleDeleteUser && (await handleDeleteUser());
      showSuccess("Thành công", "Xoá thành công!");
      setIsEditing(false);
      toggleDrawer();
    } catch (error) {
      console.error(error);
      showError("Lỗi", "Xoá không thành công");
    } finally {
      setLoading(false);
    }
  };

  const renderActions = (
    <div className="flex justify-between w-full border-t border-gray-20 px-6 py-4 bg-white">
      {!isEditing ? (
        <Button outlined onClick={toggleDrawer}>
          Thoát
        </Button>
      ) : (
        <Button outlined onClick={() => setIsEditing(false)}>
          Quay lại
        </Button>
      )}
      <div className="flex justify-end gap-2">
        {!isEditing && (
          <Button
            backgroundColor="#D93E2D"
            textColor="white"
            onClick={handleDelete}
          >
            Xoá
          </Button>
        )}
        {!isEditing ? (
          <Button
            backgroundColor="#5A69CC"
            textColor="white"
            onClick={() => setIsEditing(true)}
          >
            Cập nhật
          </Button>
        ) : (
          <Button
            backgroundColor="#5A69CC"
            textColor="white"
            onClick={handleSubmit(handleUpdate)}
          >
            Lưu Cập nhật
          </Button>
        )}
      </div>
    </div>
  );

  const renderGeneralForm = (
    <div className="flex flex-col">
      <div className="flex flex-col gap-2 w-full mt-6">
        <div className="flex gap-1">
          <div className="font-medium text-sm text-black">Tên tài khoản</div>
          <div className="text-red-500">*</div>
        </div>
        <Controller
          name="username"
          control={control}
          disabled
          render={({ field: { value, onChange, disabled } }) => (
            <Input
              type="text"
              value={value}
              onChange={onChange}
              placeholder="--"
              customClassNames="w-full"
              customInputClassNames="text-sm"
              hiddenValidate={disabled}
              error={errors.username?.message}
              readOnly
            />
          )}
        />
      </div>
      <div className="flex flex-col gap-2 w-full mt-4">
        <div className="flex gap-1">
          <div className="font-medium text-sm text-black">Email</div>
          <div className="text-red-500">*</div>
        </div>
        <Controller
          name="email"
          control={control}
          disabled
          render={({ field: { value, onChange, disabled } }) => (
            <Input
              type="text"
              value={value}
              onChange={onChange}
              placeholder="--"
              customClassNames="w-full"
              customInputClassNames="text-sm"
              error={errors.username?.message}
              hiddenValidate={disabled}
              readOnly
            />
          )}
        />
      </div>
      <div className="flex flex-col gap-2 w-full mt-4">
        <div className="flex gap-1">
          <div className="font-medium text-sm text-black">Họ và tên</div>
          <div className="text-red-500">*</div>
        </div>
        <Controller
          name="fullName"
          control={control}
          disabled={!isEditing}
          render={({ field: { value, onChange, disabled } }) => (
            <Input
              type="text"
              value={value}
              onChange={onChange}
              placeholder="--"
              customClassNames="w-full"
              customInputClassNames="text-sm"
              readOnly={disabled}
              hiddenValidate={disabled}
              error={errors.fullName?.message}
            />
          )}
        />
      </div>
      <div className="flex flex-col gap-2 w-full mt-4">
        <div className="flex gap-1">
          <div className="font-medium text-sm text-black">Số điện thoại</div>
          <div className="text-red-500">*</div>
        </div>
        <Controller
          name="phoneNumber"
          control={control}
          disabled={!isEditing}
          render={({ field: { value, onChange, disabled } }) => (
            <Input
              type="text"
              value={value}
              onChange={onChange}
              placeholder="--"
              customClassNames="w-full"
              customInputClassNames="text-sm"
              readOnly={disabled}
              hiddenValidate={disabled}
            />
          )}
        />
      </div>
    </div>
  );

  const renderDetailForm = (
    <div className="flex flex-col">
      <div className="flex flex-col gap-2 w-full mt-4">
        <div className="flex gap-1">
          <div className="font-medium text-sm text-black">Giới tính</div>
          <div className="text-red-500">*</div>
        </div>
        <div className="w-full">
          <Controller
            name="gender"
            control={control}
            disabled={!isEditing}
            render={({ field: { value, onChange, disabled } }) =>
              disabled ? (
                <Input
                  type="text"
                  customClassNames="w-full"
                  customInputClassNames="text-sm"
                  hiddenValidate={disabled}
                  placeholder="--"
                  value={get(currentUser, "gender.name", "")}
                  readOnly
                />
              ) : (
                <CategorySelect
                  type={CategoryType.GENDER}
                  onChange={onChange}
                  value={value}
                  defaultValue={get(currentUser, "gender.id")}
                  error={errors.gender?.message}
                />
              )
            }
          />
        </div>
      </div>
      <div className="flex flex-col gap-2 w-full mt-4">
        <div className="flex gap-1">
          <div className="font-medium text-sm text-black">Ngày sinh</div>
          <div className="text-red-500">*</div>
        </div>
        <Controller
          name="dob"
          control={control}
          disabled={!isEditing}
          render={({ field: { value, onChange, disabled } }) =>
            disabled ? (
              <Input
                type="text"
                customClassNames="w-full"
                customInputClassNames="text-sm"
                hiddenValidate={disabled}
                value={get(currentUser, "dateOfBirth", "")}
                defaultValue={moment(
                  get(currentUser, "dateOfBirth") ?? new Date()
                ).format("DD/MM/YYYY")}
                placeholder="--"
                readOnly
              />
            ) : (
              <DatePicker
                onChange={onChange}
                format="dd/MM/yyyy"
                value={value?.toISOString()}
                openCalendarOnFocus={false}
                calendarIcon={<CalendarDays size={20} />}
              />
            )
          }
        />
      </div>
      <div className="flex flex-col gap-2 w-full mt-4">
        <div className="flex gap-1">
          <div className="font-medium text-sm text-black">
            Địa chỉ (số nhà/phố)
          </div>
          <div className="text-red-500">*</div>
        </div>
        <Controller
          name="address"
          control={control}
          disabled={!isEditing}
          render={({ field: { value, onChange, disabled } }) => (
            <Input
              type="text"
              value={value}
              onChange={onChange}
              placeholder="--"
              customClassNames="w-full"
              customInputClassNames="text-sm"
              readOnly={disabled}
              hiddenValidate={disabled}
              error={errors.address?.message}
            />
          )}
        />
      </div>
      <div className="flex flex-col gap-2 w-full mt-4">
        <div className="flex gap-1">
          <div className="font-medium text-sm text-black">Tỉnh / Thành phố</div>
          <div className="text-red-500">*</div>
        </div>
        <Controller
          name="province"
          control={control}
          disabled={!isEditing}
          render={({ field: { value, onChange, disabled } }) => (
            <Input
              type="text"
              value={value}
              onChange={onChange}
              placeholder="--"
              customClassNames="w-full"
              customInputClassNames="text-sm"
              readOnly={disabled}
              hiddenValidate={disabled}
              error={errors.province?.message}
            />
          )}
        />
      </div>
      <div className="flex flex-col gap-2 w-full mt-4">
        <div className="flex gap-1">
          <div className="font-medium text-sm text-black">Quận/ Huyện</div>
          <div className="text-red-500">*</div>
        </div>
        <Controller
          name="district"
          control={control}
          disabled={!isEditing}
          render={({ field: { value, onChange, disabled } }) => (
            <Input
              type="text"
              value={value}
              onChange={onChange}
              placeholder="--"
              customClassNames="w-full"
              customInputClassNames="text-sm"
              readOnly={disabled}
              hiddenValidate={disabled}
              error={errors.district?.message}
            />
          )}
        />
      </div>
      <div className="flex flex-col gap-2 w-full mt-4">
        <div className="flex gap-1">
          <div className="font-medium text-sm text-black">
            Xã / Phường / Thị trấn
          </div>
          <div className="text-red-500">*</div>
        </div>
        <Controller
          name="ward"
          control={control}
          disabled={!isEditing}
          render={({ field: { value, onChange, disabled } }) => (
            <Input
              type="text"
              value={value}
              onChange={onChange}
              placeholder="--"
              customClassNames="w-full"
              customInputClassNames="text-sm"
              readOnly={disabled}
              hiddenValidate={disabled}
              error={errors.ward?.message}
            />
          )}
        />
      </div>
      <div className="flex flex-col gap-2 w-full mt-4">
        <div className="flex gap-1">
          <div className="font-medium text-sm text-black">Phòng ban</div>
          <div className="text-red-500">*</div>
        </div>
        <Controller
          name="department"
          control={control}
          disabled={!isEditing}
          render={({ field: { value, onChange, disabled } }) =>
            disabled ? (
              <Input
                type="text"
                customClassNames="w-full"
                customInputClassNames="text-sm"
                hiddenValidate={disabled}
                placeholder="--"
                value={get(currentUser, "department.name", "")}
                readOnly
              />
            ) : (
              <CategorySelect
                type={CategoryType.DEPARTMENT}
                onChange={onChange}
                value={value}
                defaultValue={get(currentUser, "department.id")}
                error={errors.department?.message}
              />
            )
          }
        />
      </div>
      <div className="flex flex-col gap-2 w-full mt-4">
        <div className="flex gap-1">
          <div className="font-medium text-sm text-black">Chức vụ</div>
          <div className="text-red-500">*</div>
        </div>
        <Controller
          name="position"
          control={control}
          disabled={!isEditing}
          render={({ field: { value, onChange, disabled } }) =>
            disabled ? (
              <Input
                type="text"
                customClassNames="w-full"
                customInputClassNames="text-sm"
                hiddenValidate={disabled}
                placeholder="--"
                value={get(currentUser, "position.name", "")}
                readOnly
              />
            ) : (
              <CategorySelect
                type={CategoryType.POSITION}
                onChange={onChange}
                value={value}
                defaultValue={get(currentUser, "position.id")}
                error={errors.position?.message}
              />
            )
          }
        />
      </div>
    </div>
  );

  useEffect(() => {
    reset({
      username: currentUser?.username,
      email: currentUser?.email,
      fullName: currentUser?.fullName,
      phoneNumber: currentUser?.phoneNumber,
      gender: get(currentUser, "gender.id"),
      dob: moment(get(currentUser, "dateOfBirth") ?? new Date()),
      address: currentUser?.address,
      province: currentUser?.province,
      district: currentUser?.district,
      ward: currentUser?.ward,
      department: get(currentUser, "department.id"),
      position: get(currentUser, "position.id"),
    });
  }, [currentUser, reset]);

  useEffect(() => {
    if (!drawer) setIsEditing(false);
  }, [drawer]);

  return (
    <LocalizationProvider dateAdapter={AdapterMoment}>
      <div>
        <div className="p-6">
          <div className="text-md font-medium mb-3">1. Thông tin tài khoản</div>
          {isEditing ? (
            <UploadImage
              selectedFile={file}
              filePath={get(currentUser, "avatar.url")}
            />
          ) : (
            <UserAvatar url={get(currentUser, "avatar.url")} size={64} />
          )}

          {renderGeneralForm}
          <div className="text-md font-medium mb-3 mt-6">
            2. Thông tin chi tiết
          </div>
          {renderDetailForm}
        </div>
        {renderActions}
      </div>
    </LocalizationProvider>
  );
};
