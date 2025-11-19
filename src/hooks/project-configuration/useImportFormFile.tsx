import { getCategories } from "@/request/category";
import { useLoadingStore } from "@/store/loadingStore";
import { useSnackBarStore } from "@/store/snackBarStore";
import { get } from "lodash";
import qs from "qs";
import { useState } from "react";
import { useFormFile } from "./useFormFile";
import { FormFileConfigure } from "@/types/form";
import { getFormFields } from "@/request/project/form-config/form";

export type ImportUser = {
  UserName: string;
  HoVaTen: string;
  Email: string;
  NgaySinh: string;
  DiaChi: string;
  SoDienThoai: string;
  //For Category
  GioiTinh: string;
  Tinh: string;
  Huyen: string;
  Xa: string;
  //   DonVi: string
  PhongBan: string;
  ChucVu: string;
  //For Group
  DuAn: string;
  Nhom: string;
};

export const useImportFormFile = () => {
  const [importModal, setImportModal] = useState(false);
  const [importResultModal, setImportResultModal] = useState(false);
  const [validFormConfig, setValidFormConfig] = useState<FormFileConfigure[]>(
    []
  );

  const { setDrawer } = useFormFile();

  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide,
  ]);

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);

  const importFormFileFields = [
    {
      label: "STT",
      key: "order",
      fieldType: {
        type: "input",
      },
      validation: [
        {
          rule: "required",
          errorMessage: "Bắt buộc",
          level: "error",
        },
      ],
      example: 1,
    },
    {
      label: "Trường thông tin",
      key: "title",
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      example: "Mã hồ sơ",
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Tên tài khoản không được để trống",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      label: "Kiểu dữ liệu",
      key: "dataType",
      fieldType: {
        // type of input field
        type: "input",
      },
      example: "text",
    },
    {
      label: "Nguồn từ danh sách",
      key: "dataSource",
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      example: "GIOI_TINH",
    },
    {
      label: "Bắt buộc",
      key: "isRequire",
      fieldType: {
        type: "input",
      },
      validation: [
        {
          rule: "required",
          errorMessage: "Bắt buộc",
          level: "error",
        },
      ],
      example: "true",
    },
  ];

  const importFormFileTranslations = {
    uploadStep: {
      title: "Tải lên file",
      manifestTitle: "Dạng dữ liệu tải lên:",
      manifestDescription:
        "(Bạn sẽ có thể chỉnh sửa tên hoặc xoá cột trong bảng ở bước sau)",
      maxRecordsExceeded: (maxRecords: string) =>
        `Quá nhiều bản ghi. Tối đa ${maxRecords} bản ghi được phép.`,
      dropzone: {
        title: "Tải lên các file định dạng CSV, XLS, XLSX",
        errorToastDescription: "Tải lên thất bại",
        activeDropzoneTitle: "Kéo thả file vào đây",
        buttonTitle: "Chọn file",
        loadingTitle: "Đang tải lên...",
      },
      selectSheet: {
        title: "Chọn sheet",
        nextButtonTitle: "Tiếp theo",
        backButtonTitle: "Quay lại",
      },
    },
    selectHeaderStep: {
      title: "Chọn dòng tiêu đề",
      nextButtonTitle: "Tiếp theo",
      backButtonTitle: "Quay lại",
    },
    matchColumnsStep: {
      title: "Chọn cột",
      nextButtonTitle: "Tiếp theo",
      backButtonTitle: "Quay lại",
      userTableTitle: "Dữ liệu tải lên",
      templateTitle: "Dữ liệu mẫu",
      selectPlaceholder: "Chọn...",
      ignoredColumnText: "Bỏ qua cột",
      subSelectPlaceholder: "Chọn...",
      matchDropdownTitle: "Chọn cột tương ứng",
      unmatched: "Không tìm thấy cột tương ứng",
      duplicateColumnWarningTitle: "Cột trùng lặp",
      duplicateColumnWarningDescription: "Cột không thể trùng lặp",
    },
    validationStep: {
      title: "Kiểm tra dữ liệu",
      nextButtonTitle: "Xác nhận",
      backButtonTitle: "Quay lại",
      noRowsMessage: "Không có dữ liệu",
      noRowsMessageWhenFiltered: "Không có dữ liệu lỗi",
      discardButtonTitle: "Bỏ qua các cột đang chọn",
      filterSwitchTitle: "Chỉ hiển thị các dòng dữ liệu lỗi",
    },
    alerts: {
      confirmClose: {
        headerTitle: "Thoát khỏi quy trình",
        bodyText:
          "Bạn có chắc chắn muốn thoát khỏi quy trình? Dữ liệu đang chỉnh sửa hiện tại sẽ không được lưu.",
        cancelButtonTitle: "Hủy",
        exitButtonTitle: "Thoát",
      },
      submitIncomplete: {
        headerTitle: "Có lỗi xảy ra trong quá trình tải lên",
        bodyText: "Có một số dòng chứa lỗi. Bạn có chắc chắn muốn tiếp tục?",
        bodyTextSubmitForbidden: "Không thể tiếp tục vì có lỗi xảy ra",
        cancelButtonTitle: "Hủy",
        finishButtonTitle: "Hoàn tất",
      },
      submitError: {
        title: "Lỗi",
        defaultMessage: "Có lỗi xảy ra trong quá trình tải lên",
      },
      unmatchedRequiredFields: {
        headerTitle: "Có cột không tương đồng",
        bodyText:
          "Có cột không tương ứng với mẫu có sẵn. Bạn có chắc chắn muốn tiếp tục?",
        listTitle: "Các cột không tương đồng:",
        cancelButtonTitle: "Hủy",
        continueButtonTitle: "Tiếp tục",
      },
      toast: {
        error: "Error",
      },
    },
  };

  const findCategoriesByCode = async (codes: string[]) => {
    const query = qs.stringify({
      filters: {
        $and: [
          {
            code: { $in: codes },
          },
        ],
      },
      pagination: {
        pageSize: 1000,
        page: 1,
      },
    });
    const result = await getCategories(query);
    return result.data;
  };

  const findFormFieldByCode = async (dataTypes: string[]) => {
    const query = qs.stringify({
      filters: {
        $and: [
          {
            dataType: { $in: dataTypes },
          },
        ],
      },
      pagination: {
        pageSize: 1000,
        page: 1,
      },
      populate: ["groups"],
    });
    const result = await getFormFields(query);
    return result.data;
  };

  const handleImportFormFile = async (data: any, file: any) => {
    try {
      if (!data) return;
      showLoading("Đang tạo Biểu mẫu..");
      const categoryCodes: string[] = [];
      const formFieldCodes: string[] = [];
      get(data, "validData", []).map((item: any) => {
        categoryCodes.push(get(item, "dataSource"));
        formFieldCodes.push(get(item, "dataType"));
      });
      // remove undefined
      const categoryCodesFiltered = categoryCodes.filter((item) => item);
      const formFieldCodesFiltered = formFieldCodes.filter((item) => item);

      const categories = await findCategoriesByCode(categoryCodesFiltered);
      const formFields = await findFormFieldByCode(formFieldCodesFiltered);
      const newData = get(data, "validData", []).map((item: any) => {
        return {
          ...item,
          dataSource: categories.find(
            (category: any) => category.code === get(item, "dataSource")
          ),
          field: formFields.find(
            (formField: any) => formField.dataType === get(item, "dataType")
          ),
          isRequire:
            get(item, "isRequire", "").toLowerCase() === "có" ? true : false,
        };
      });
      setValidFormConfig(newData);
      setDrawer(true);
    } catch (error) {
      console.error(error);
      showError("Lỗi", "Có lỗi xảy ra khi tạo Biểu mẫu");
    } finally {
      hideLoading();
    }
  };

  return {
    importModal,
    setImportModal,
    importFormFileFields,
    importFormFileTranslations,
    handleImportFormFile,
    validFormConfig,
    importResultModal,
    setImportResultModal,
  };
};
