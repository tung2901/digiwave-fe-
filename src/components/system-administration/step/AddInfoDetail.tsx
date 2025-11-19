import TextField from "@mui/material/TextField";
import { Input } from "../../common/Input";
import { useEffect } from "react";
import { CategorySelect } from "@/components/category-management/CategorySelect";
import { CategoryType } from "@/types/category";
import { Controller, useForm } from "react-hook-form";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { AccountDetailForm } from "@/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { accountDetailSchema } from "@/validation/account";
import { useCreateUserStore } from "@/store/system-admin/createUserStore";
import { useSnackBarStore } from "@/store/snackBarStore";
// import moment from "moment";
import { CalendarDays } from "lucide-react";
import DatePicker from "react-date-picker";
import "react-date-picker/dist/DatePicker.css";
import "react-calendar/dist/Calendar.css";

export const AddInfoDetail = () => {
  const [setNextCallback, accountDetail, setAccountDetail, nextStep] =
    useCreateUserStore((state) => [
      state.setNextCallback,
      state.accountDetail,
      state.setAccountDetail,
      state.nextStep,
    ]);
  const [showError] = useSnackBarStore((state) => [state.error]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AccountDetailForm>({
    mode: "onSubmit",
    resolver: zodResolver(accountDetailSchema),
  });

  const handleSuccess = (data: any) => {
    setAccountDetail(data);
    nextStep();
  };
  const handleFail = () => {
    showError("Lỗi", "Xin vui lòng kiểm tra lại thông tin!");
  };

  const handleNext = handleSubmit(handleSuccess, handleFail);

  useEffect(() => {
    setNextCallback(handleNext);
  }, []);

  return (
    <LocalizationProvider dateAdapter={AdapterMoment}>
      <div className="flex justify-between">
        <div className="w-1/2">
          <div className="px-4 py-2 flex flex-col gap-2 my-2">
            <div className="flex gap-1">
              <div className="font-medium text-sm text-black">Giới tính</div>
              {/* <div className="text-red-500">*</div> */}
            </div>
            <div className="w-full">
              <Controller
                name="gender"
                control={control}
                defaultValue={accountDetail?.gender}
                render={({ field: { value, onChange } }) => (
                  <CategorySelect
                    type={CategoryType.GENDER}
                    onChange={onChange}
                    value={value}
                    placeholder="Chọn giới tính"
                    error={errors.gender?.message}
                  />
                )}
              />
            </div>
          </div>

          <div className="px-4 py-2 flex flex-col gap-2 my-2">
            <div className="flex gap-1">
              <div className="font-medium text-sm text-black">
                Địa chỉ (số nhà/phố)
              </div>
            </div>
            <Controller
              name="address"
              control={control}
              defaultValue={accountDetail?.address}
              render={({ field: { value, onChange } }) => (
                <Input
                  type="text"
                  value={value}
                  onChange={onChange}
                  placeholder="Nhập địa chỉ"
                  customClassNames="w-full"
                  customInputClassNames="text-sm"
                  error={errors.address?.message}
                  clearable
                />
              )}
            />
          </div>
          <div className="px-4 py-2 flex flex-col gap-2 my-2">
            <div className="flex gap-1">
              <div className="font-medium text-sm text-black">
                Tỉnh / Thành phố
              </div>
            </div>
            <Controller
              name="province"
              control={control}
              defaultValue={accountDetail?.province}
              render={({ field: { value, onChange } }) => (
                <Input
                  type="text"
                  value={value}
                  onChange={onChange}
                  placeholder="Nhập tỉnh/ thành phố"
                  customClassNames="w-full"
                  customInputClassNames="text-sm"
                  error={errors.province?.message}
                  clearable
                />
              )}
            />
          </div>
          <div className="px-4 py-2 flex flex-col gap-2 my-2">
            <div className="flex gap-1">
              <div className="font-medium text-sm text-black">Phòng ban</div>
            </div>
            <Controller
              name="department"
              control={control}
              defaultValue={accountDetail?.department}
              render={({ field: { value, onChange } }) => (
                <CategorySelect
                  type={CategoryType.DEPARTMENT}
                  onChange={onChange}
                  value={value}
                  placeholder="Chọn phòng ban"
                  error={errors.department?.message}
                />
              )}
            />
          </div>
        </div>
        <div className="w-1/2">
          <div className="px-4 py-2 flex flex-col gap-2 my-2">
            <div className="flex gap-1">
              <div className="font-medium text-sm text-black">Ngày sinh</div>
            </div>
            <Controller
              name="dob"
              control={control}
              // defaultValue={moment()}
              render={({ field: { value, onChange } }) => (
                <DatePicker
                  onChange={onChange}
                  value={value?.toISOString()}
                  format="dd/MM/yyyy"
                  openCalendarOnFocus={false}
                  calendarIcon={<CalendarDays size={20} />}
                />
              )}
            />
          </div>
          <div className="px-4 py-2 flex flex-col gap-2 my-2">
            <div className="flex gap-1">
              <div className="font-medium text-sm text-black">Quận / Huyện</div>
            </div>
            <Controller
              name="district"
              control={control}
              defaultValue={accountDetail?.district}
              render={({ field: { value, onChange } }) => (
                <Input
                  type="text"
                  value={value}
                  onChange={onChange}
                  placeholder="Nhập quận/ huyện"
                  customClassNames="w-full"
                  customInputClassNames="text-sm"
                  error={errors.district?.message}
                  clearable
                />
              )}
            />
          </div>
          <div className="px-4 py-2 flex flex-col gap-2 my-2">
            <div className="flex gap-1">
              <div className="font-medium text-sm text-black">
                Xã / Phường / Thị trấn
              </div>
            </div>
            <Controller
              name="ward"
              control={control}
              defaultValue={accountDetail?.ward}
              render={({ field: { value, onChange } }) => (
                <Input
                  type="text"
                  value={value}
                  onChange={onChange}
                  placeholder="Nhập xã/ phường/ thị trấn"
                  customClassNames="w-full"
                  customInputClassNames="text-sm"
                  error={errors.ward?.message}
                  clearable
                />
              )}
            />
          </div>
          <div className="px-4 py-2 flex flex-col gap-2 my-2">
            <div className="flex gap-1">
              <div className="font-medium text-sm text-black">Chức vụ</div>
            </div>
            <Controller
              name="position"
              control={control}
              defaultValue={accountDetail?.position}
              render={({ field: { value, onChange } }) => (
                <CategorySelect
                  type={CategoryType.POSITION}
                  onChange={onChange}
                  value={value}
                  placeholder="Chọn chức vụ"
                  error={errors.position?.message}
                />
              )}
            />
          </div>
        </div>
      </div>
    </LocalizationProvider>
  );
};
