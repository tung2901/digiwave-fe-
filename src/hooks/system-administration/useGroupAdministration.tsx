import { useSnackBarStore } from '@/store/snackBarStore'
import { ColumnDef } from '@tanstack/react-table'
import { useEffect, useState } from 'react'
import { Stepper } from '@/components/common/Stepper'
import { Review } from '@/components/system-administration/step/Review'
import { getGroupAdmins } from '@/request/system-admin/groupAdmin'
import { ApplicationGroup } from '@/types/applicationGroup'
import { AddGroupInfo } from '@/components/system-administration/step-group/AddGroupInfo'
import { AddGroupUser } from '@/components/system-administration/step-group/AddGroupUser'
import qs from 'qs'
import { SquarePen } from 'lucide-react'
import moment from 'moment'

export const useGroupAdministration = () => {
  const [groups, setGroups] = useState<ApplicationGroup[]>([])
  const [loading, setLoading] = useState(false)
  const showError = useSnackBarStore((state) => state.error)

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(10)

  const [currentStep, setCurrentStep] = useState(0)

  const columns: ColumnDef<ApplicationGroup>[] = [
    { header: 'STT', cell: ({ row }) => <span>{row.index + 1}</span> },
    {
      accessorKey: 'code',
      header: 'Mã',
      cell: (info: any) => info.getValue()
    },
    {
      accessorKey: 'name',
      header: 'Tên',
      cell: (info: any) => info.getValue()
    },
    {
      accessorKey: 'description',
      header: 'Mô tả',
      cell: (info: any) => info.getValue()
    },
    {
      accessorKey: 'createdAt',
      header: 'Ngày tạo',
      cell: (info: any) =>
        moment(info.getValue()).format('DD/MM/YYYY - HH:mm:ss')
    }
    // {
    //   id: "actions",
    //   header: "",
    //   size: 88,
    //   cell: ({ row }) => {
    //     return (
    //       <div className="w-full items-center">
    //         <SquarePen size={16} onClick={() => {}} />
    //       </div>
    //     );
    //   },
    // },
  ]

  const fetchGroups = async () => {
    setLoading(true)
    try {
      const query = qs.stringify({
        pagination: {
          page: page,
          pageSize: docsPerPage
        },
        populate: ['project']
      })
      const res = await getGroupAdmins(query)
      setGroups(res.data)
      setTotalDocs(res.meta.pagination.total)
    } catch (error) {
      showError('Lỗi', 'Lỗi khi lấy danh sách group')
    } finally {
      setLoading(false)
    }
  }

  const handleNextCommon = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBackCommon = () => {
    setCurrentStep(currentStep - 1)
  }

  const steps = [
    {
      index: 0,
      component: AddGroupInfo,
      nextText: 'Tiếp theo',
      handleNext: () => {
        handleNextCommon()
      }
    },
    {
      index: 1,
      component: AddGroupUser,
      nextText: 'Tiếp theo',
      handleBack: () => {
        handleBackCommon()
      },
      handleNext: () => {
        handleNextCommon()
      }
    },
    {
      index: 2,
      component: AddGroupInfo,
      handleBack: () => {
        handleBackCommon()
      },
      nextText: 'Tiếp theo',
      handleNext: () => {
        handleNextCommon()
      }
    },
    {
      index: 3,
      component: Review,
      handleBack: () => {
        handleBackCommon()
      },
      nextText: 'Finish',
      handleNext: () => {}
    }
  ]

  const handleShowModal = () => {
  }

  useEffect(() => {
    const content = (
      <Stepper
        step={{
          index: currentStep,
          component: steps[currentStep].component,
          nextText: steps[currentStep].nextText,
          handleBack: steps[currentStep].handleBack,
          handleNext: steps[currentStep].handleNext
        }}
        onClose={() => {}}
      />
    )

    // setContent(content);
  }, [currentStep])

  useEffect(() => {
    fetchGroups()
  }, [])

  return {
    loading,
    columns,
    groups,
    handleShowModal,
    // drawer,
    // setDrawer,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setPage,
    setDocsPerPage
  }
}
