import { DEFAULT_USER_PASSWORD } from '@/const/user'
import { getCategories } from '@/request/category'
import { getProjects } from '@/request/project/project'
import { createUser } from '@/request/user'
import { useLoadingStore } from '@/store/loadingStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { ApplicationGroup } from '@/types/applicationGroup'
import { Category, CategoryType } from '@/types/category'
import { Project } from '@/types/project'
import { User } from '@/types/user'
import { handleError } from '@/util/error'
import { chunkPromises } from '@/util/promise'
import { fromImportUserToGroupCode } from '@/util/user'
import { get } from 'lodash'
import moment from 'moment'
import qs from 'qs'
import { useCallback, useState } from 'react'

export type ImportUser = {
  UserName: string
  HoVaTen: string
  Email: string
  NgaySinh: string
  DiaChi: string
  SoDienThoai: string
  //For Category
  GioiTinh: string
  Tinh: string
  Huyen: string
  Xa: string
  //   DonVi: string
  PhongBan: string
  ChucVu: string
  //For Group
  DuAn: string
  // Nhom: string
}

export const useImportUser = (fetchUsers?: () => Promise<void>) => {
  const [importModal, setImportModal] = useState(false)
  const [importResultModal, setImportResultModal] = useState(false)
  const [importUserFile, setImportUserFile] = useState()
  const [invalidData, setInvalidData] = useState<ImportUser[]>([])
  const [validUsers, setValidUsers] = useState<User[]>([])
  const [createUserErrors, setCreateUserErrors] = useState<any[]>([])

  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const importUserFields = [
    {
      label: 'Tên tài khoản',
      key: 'UserName',
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: 'input'
      },
      example: 'test',
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: 'required',
          errorMessage: 'Tên tài khoản không được để trống',
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: 'error'
        }
      ]
    },
    {
      label: 'Họ và tên',
      key: 'HoVaTen',
      fieldType: {
        type: 'input'
      },
      example: 'Nguyễn Văn A'
    },
    {
      label: 'Email',
      key: 'Email',
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: 'input'
      },
      example: 'test@gmail.com',
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: 'required',
          errorMessage: 'Tên tài khoản không được để trống',
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: 'error'
        },
        {
          // Can be "required" / "unique" / "regex"
          rule: 'regex',
          errorMessage: 'Email không hợp lệ',
          value: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,}$',
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: 'error'
        }
      ]
    },
    {
      label: 'Ngày sinh',
      key: 'NgaySinh',
      fieldType: {
        type: 'input'
      },
      example: '01/01/2000'
    },
    {
      label: 'Địa chỉ',
      key: 'DiaChi',
      fieldType: {
        type: 'input'
      },
      example: '01/01/2000'
    },
    {
      label: 'Số điện thoại',
      key: 'SoDienThoai',
      fieldType: {
        type: 'input'
      },
      example: '0123456789'
      //   validations: [
      //     {
      //       // Can be "required" / "unique" / "regex"
      //       rule: 'regex',
      //       errorMessage: 'Số điện thoại không hợp lệ',
      //       value: '^(0|+84)[1-9][0-9]{8,9}$',
      //       // There can be "info" / "warning" / "error" levels. Optional. Default "error".
      //       level: 'error'
      //     }
      //   ]
    },
    {
      label: 'Giới tính',
      key: 'GioiTinh',
      fieldType: {
        type: 'input'
      },
      example: 'NAM'
    },
    {
      label: 'Tỉnh',
      key: 'Tinh',
      fieldType: {
        type: 'input'
      },
      example: '01'
    },
    {
      label: 'Huyện',
      key: 'Huyen',
      fieldType: {
        type: 'input'
      },
      example: '001'
    },
    {
      label: 'Xã',
      key: 'Xa',
      fieldType: {
        type: 'input'
      },
      example: '00001'
    },
    // {
    //   label: 'Đơn vị',
    //   key: 'DonVi',
    //   fieldType: {
    //     type: 'input'
    //   },
    //   example: 'EDX'
    // },
    {
      label: 'Phòng ban',
      key: 'PhongBan',
      fieldType: {
        type: 'input'
      },
      example: 'ORG00000079'
    },
    {
      label: 'Chức vụ',
      key: 'ChucVu',
      fieldType: {
        type: 'input'
      },
      example: 'NHANVIEN'
    },
    {
      label: 'Dự án',
      key: 'DuAn',
      fieldType: {
        type: 'input'
      },
      example: 'UBND_PHU_XUYEN'
    }
    // {
    //   label: 'Nhóm',
    //   key: 'Nhom',
    //   fieldType: {
    //     type: 'input'
    //   },
    //   example: 'NHAPLIEU'
    // }
  ]

  const importUserTranslations = {
    uploadStep: {
      title: 'Tải lên file',
      manifestTitle: 'Dạng dữ liệu tải lên:',
      manifestDescription:
        '(Bạn sẽ có thể chỉnh sửa tên hoặc xoá cột trong bảng ở bước sau)',
      maxRecordsExceeded: (maxRecords: string) =>
        `Quá nhiều bản ghi. Tối đa ${maxRecords} bản ghi được phép.`,
      dropzone: {
        title: 'Tải lên các file định dạng CSV, XLS, XLSX',
        errorToastDescription: 'Tải lên thất bại',
        activeDropzoneTitle: 'Kéo thả file vào đây',
        buttonTitle: 'Chọn file',
        loadingTitle: 'Đang tải lên...'
      },
      selectSheet: {
        title: 'Chọn sheet',
        nextButtonTitle: 'Tiếp theo',
        backButtonTitle: 'Quay lại'
      }
    },
    selectHeaderStep: {
      title: 'Chọn dòng tiêu đề',
      nextButtonTitle: 'Tiếp theo',
      backButtonTitle: 'Quay lại'
    },
    matchColumnsStep: {
      title: 'Chọn cột',
      nextButtonTitle: 'Tiếp theo',
      backButtonTitle: 'Quay lại',
      userTableTitle: 'Dữ liệu tải lên',
      templateTitle: 'Dữ liệu mẫu',
      selectPlaceholder: 'Chọn...',
      ignoredColumnText: 'Bỏ qua cột',
      subSelectPlaceholder: 'Chọn...',
      matchDropdownTitle: 'Chọn cột tương ứng',
      unmatched: 'Không tìm thấy cột tương ứng',
      duplicateColumnWarningTitle: 'Cột trùng lặp',
      duplicateColumnWarningDescription: 'Cột không thể trùng lặp'
    },
    validationStep: {
      title: 'Kiểm tra dữ liệu',
      nextButtonTitle: 'Xác nhận',
      backButtonTitle: 'Quay lại',
      noRowsMessage: 'Không có dữ liệu',
      noRowsMessageWhenFiltered: 'Không có dữ liệu lỗi',
      discardButtonTitle: 'Bỏ qua các cột đang chọn',
      filterSwitchTitle: 'Chỉ hiển thị các dòng dữ liệu lỗi'
    },
    alerts: {
      confirmClose: {
        headerTitle: 'Thoát khỏi quy trình',
        bodyText:
          'Bạn có chắc chắn muốn thoát khỏi quy trình? Dữ liệu đang chỉnh sửa hiện tại sẽ không được lưu.',
        cancelButtonTitle: 'Hủy',
        exitButtonTitle: 'Thoát'
      },
      submitIncomplete: {
        headerTitle: 'Có lỗi xảy ra trong quá trình tải lên',
        bodyText: 'Có một số dòng chứa lỗi. Bạn có chắc chắn muốn tiếp tục?',
        bodyTextSubmitForbidden: 'Không thể tiếp tục vì có lỗi xảy ra',
        cancelButtonTitle: 'Hủy',
        finishButtonTitle: 'Hoàn tất'
      },
      submitError: {
        title: 'Lỗi',
        defaultMessage: 'Có lỗi xảy ra trong quá trình tải lên'
      },
      unmatchedRequiredFields: {
        headerTitle: 'Có cột không tương đồng',
        bodyText:
          'Có cột không tương ứng với mẫu có sẵn. Bạn có chắc chắn muốn tiếp tục?',
        listTitle: 'Các cột không tương đồng:',
        cancelButtonTitle: 'Hủy',
        continueButtonTitle: 'Tiếp tục'
      },
      toast: {
        error: 'Error'
      }
    }
  }

  const findCategoriesByCode = async (codes: string[], type: string) => {
    const query = qs.stringify({
      filters: {
        $and: [
          {
            isSystem: true
          },
          {
            code: { $in: codes }
          },
          {
            parent: {
              type: { $eq: type }
            }
          }
        ]
      },
      pagination: {
        pageSize: 1000,
        page: 1
      }
    })
    return await getCategories(query)
  }

  const findProjectsByCode = async (code: string) => {
    const query = qs.stringify({
      filters: {
        $and: [
          {
            code: { $eq: code }
          }
        ]
      },
      pagination: {
        pageSize: 1000,
        page: 1
      },
      populate: ['groups']
    })
    return await getProjects(query)
  }

  const handleImportUsers = async (data: any, file: any) => {
    try {
      showLoading('Đang tạo tài khoản...')
      if (file) {
        setImportUserFile(file)
      }
      if (data) {
        const invalidData = data.invalidData
        const validData = data.validData
        setInvalidData(invalidData)

        if (validData.length > 0) {
          const createErrors: any[] = []
          const genderCodes = validData.map((user: ImportUser) => user.GioiTinh)
          const departmentCodes = validData.map(
            (user: ImportUser) => user.PhongBan
          )
          const positionCodes = validData.map((user: ImportUser) => user.ChucVu)
          const projectCodes = validData.map((user: ImportUser) => user.DuAn)

          const fieldPromises = [
            findCategoriesByCode(genderCodes, CategoryType.GENDER),
            findCategoriesByCode(departmentCodes, CategoryType.DEPARTMENT),
            findCategoriesByCode(positionCodes, CategoryType.POSITION),
            findProjectsByCode(projectCodes)
          ]
          const [resGender, resDepartment, resPosition, resProjects] =
            await Promise.all(fieldPromises)
          const existingsGenders = resGender.data
          const existingsDepartments = resDepartment.data
          const existingsPositions = resPosition.data
          const existingsProjects = resProjects.data

          const promises = validData.map(async (user: ImportUser) => {
            try {
              const gender = existingsGenders.find(
                (gender: Category) => gender.code === user.GioiTinh
              )
              const department = existingsDepartments.find(
                (department: Category) => department.code === user.PhongBan
              )
              const position = existingsPositions.find(
                (position: Category) => position.code === user.ChucVu
              )
              const project = existingsProjects.find(
                (project: Project) => project.code === user.DuAn
              )
              // let group;
              // if (project && user.Nhom && project.groups) {
              //   const groupCode = fromImportUserToGroupCode(user.Nhom);
              //   group = project.groups.find(
              //     (group: ApplicationGroup) =>
              //       groupCode && group.code.includes(groupCode)
              //   );
              // }

              const query = {
                username: user.UserName,
                fullName: user.HoVaTen,
                email: user.Email,
                dateOfBirth: moment(user.NgaySinh, 'DD/MM/YYYY').toISOString(),
                address: user.DiaChi,
                phoneNumber: user.SoDienThoai,
                province: user.Tinh,
                district: user.Huyen,
                ward: user.Xa,
                gender: get(gender, 'id', null),
                department: get(department, 'id', null),
                position: get(position, 'id', null),
                // projects: projectIds,
                // groups: selectedGroupIds,
                password: DEFAULT_USER_PASSWORD,
                projects: project ? [project.id] : []
                // groups: group && project ? [group.id] : []
              }
              return await createUser(query)
            } catch (error) {
              console.error(error)
              // const errorMessage = await handleError(error)
              createErrors.push({
                ...user,
                error
              })
            }
          })
          const result = await chunkPromises(promises, 10)
          setImportModal(false)
          setImportResultModal(true)
          setCreateUserErrors(createErrors)
          const filteredSuccessResult = result
            ? result.filter((user) => !!user)
            : []
          setValidUsers(filteredSuccessResult as User[])
          showSuccess('Hoàn thành', 'Vui lòng kiểm tra lại kết quả')
          await fetchUsers?.()
        } else {
          showError('Lỗi', 'Không có dữ liệu hợp lệ')
        }
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Có lỗi xảy ra khi tạo tài khoản')
    } finally {
      hideLoading()
    }
  }

  return {
    importModal,
    setImportModal,
    importUserFields,
    importUserTranslations,
    handleImportUsers,
    validUsers,
    invalidData,
    createUserErrors,
    importResultModal,
    setImportResultModal
  }
}
