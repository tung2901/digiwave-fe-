import { SystemStatus } from "@/types/system";
import classNames from "classnames";
import React from "react";

type Props = {
  status: string;
};

export const StatusChipSystem = ({ status }: Props) => {
  const getStatusText = () => {
    switch (status) {
      case SystemStatus.LOCK:
        return "Đã khóa";
      case SystemStatus.ACTIVE:
        return "Kích hoạt";
      default:
        return "Không xác định";
    }
  };
  const getStatusColor = () => {
    switch (status) {
      case SystemStatus.ACTIVE:
        return "bg-[#78A7FF]";
      case SystemStatus.LOCK:
        return "bg-[#F2F2F2]";
      default:
        return "bg-gray-5 !text-gray-100";
    }
  };
  const BASE_CLASSES =
    "text-white text-xs rounded-full flex justify-center items-center py-1 w-fit px-3";
  return (
    <div className={classNames(BASE_CLASSES, getStatusColor())}>
      {getStatusText()}
    </div>
  );
};
