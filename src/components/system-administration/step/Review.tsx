import { CategorySelect } from "@/components/category-management/CategorySelect";
import { Divider } from "@/components/common/Divider";
import { Input } from "@/components/common/Input";
import { UploadImage } from "@/components/common/UploadImage";
import { useCreateUserStore } from "@/store/system-admin/createUserStore";
import { CategoryType } from "@/types/category";
import { X } from "lucide-react";
import moment from "moment";
import { useCallback } from "react";

export const Review = () => {
  const [accountDetail, accountGeneral, groups, file] = useCreateUserStore(
    (state) => [
      state.accountDetail,
      state.accountGeneral,
      state.groups,
      state.file,
    ]
  );

  const renderAccountGeneral = (
    <div className="flex flex-wrap p-6 gap-x-6">
      <div className="grow basis-1">
        <UploadImage selectedFile={file} readOnly />
      </div>

      <div className="grow basis-1">
        <div className="flex flex-col">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">Tên tài khoản</div>
            <div className="text-red-500">*</div>
          </div>
          <Input
            type="text"
            value={accountGeneral?.username}
            placeholder="--"
            customClassNames="w-full"
            customInputClassNames="text-sm"
            readOnly
          />
        </div>
        <div className="flex flex-col mt-4">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">Họ tên</div>
            {/* <div className="text-red-500">*</div> */}
          </div>
          <Input
            type="text"
            value={accountGeneral?.fullName}
            placeholder="--"
            customClassNames="w-full"
            customInputClassNames="text-sm"
            readOnly
          />
        </div>
        <div className="flex flex-col mt-4">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">Email</div>
            {/* <div className="text-red-500">*</div> */}
          </div>
          <Input
            type="text"
            value={accountGeneral?.email}
            placeholder="--"
            customClassNames="w-full"
            customInputClassNames="text-sm"
            readOnly
          />
        </div>
        <div className="flex flex-col mt-4">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">Số điện thoại</div>
            {/* <div className="text-red-500">*</div> */}
          </div>
          <Input
            type="text"
            value={accountGeneral?.phoneNumber}
            placeholder="--"
            customClassNames="w-full"
            customInputClassNames="text-sm"
            readOnly
          />
        </div>
      </div>
    </div>
  );

  const renderAccountDetail = (
    <div className="flex flex-wrap p-6 gap-x-6">
      <div className="grow basis-1">
        <div className="flex flex-col mt-4">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">Giới tính</div>
            {/* <div className="text-red-500">*</div> */}
          </div>
          <CategorySelect
            type={CategoryType.GENDER}
            value={accountDetail?.gender}
            readOnly
          />
        </div>

        <div className="flex flex-col mt-4">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">
              Địa chỉ (số nhà/phố)
            </div>
          </div>
          <Input
            type="text"
            value={accountDetail?.address}
            placeholder="--"
            customClassNames="w-full"
            customInputClassNames="text-sm"
            readOnly
          />
        </div>
        <div className="flex flex-col mt-4">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">
              Tỉnh / Thành phố
            </div>
          </div>
          <Input
            type="text"
            value={accountDetail?.province}
            placeholder="--"
            customClassNames="w-full"
            customInputClassNames="text-sm"
            readOnly
          />
        </div>
        <div className="flex flex-col mt-4">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">Phòng ban</div>
          </div>
          <CategorySelect
            type={CategoryType.DEPARTMENT}
            value={accountDetail?.department}
            readOnly
          />
        </div>
      </div>
      <div className="grow basis-1">
        <div className="flex flex-col mt-4">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">Ngày sinh</div>
          </div>
          <Input
            type="text"
            value={(accountDetail?.dob ?? moment()).format("DD/MM/YYYY")}
            placeholder="--"
            customClassNames="w-full"
            customInputClassNames="text-sm"
            readOnly
          />
        </div>
        <div className="flex flex-col mt-4">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">Quận / Huyện</div>
          </div>
          <Input
            type="text"
            value={accountDetail?.district}
            placeholder="--"
            customClassNames="w-full"
            customInputClassNames="text-sm"
            readOnly
          />
        </div>
        <div className="flex flex-col mt-4">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">
              Xã / Phường / Thị trấn
            </div>
          </div>
          <Input
            type="text"
            value={accountDetail?.ward}
            placeholder="--"
            customClassNames="w-full"
            customInputClassNames="text-sm"
            readOnly
          />
        </div>
        <div className="flex flex-col mt-4">
          <div className="flex gap-1">
            <div className="font-medium text-sm text-black">Chức vụ</div>
          </div>
          <CategorySelect
            type={CategoryType.POSITION}
            value={accountDetail?.position}
            readOnly
          />
        </div>
      </div>
    </div>
  );

  const renderSelections = useCallback(() => {
    return groups?.map((group) => {
      if (group)
        return (
          <div
            className="rounded-full p-2 bg-gray-10 text-sm flex gap-x-1 items-center"
            key={group.id}
          >
            {group.name}
          </div>
        );
    });
  }, [groups]);

  return (
    <div className="w-full h-full">
      <div className="overflow-y-auto max-h-[480px]">
        <div className="text-md text-gray-100 font-medium px-6 mt-6">
          1. Thông tin tài khoản
        </div>
        {renderAccountGeneral}
        <div className="text-md text-gray-100 font-medium px-6">
          2. Thông tin chi tiết
        </div>
        {renderAccountDetail}
        <div className="text-md text-gray-100 font-medium px-6">
          3. Phân nhóm
        </div>
        <div className="w-full flex flex-wrap gap-x-2 px-6 pt-4 pb-10">
          {renderSelections()}
        </div>
      </div>
    </div>
  );
};
