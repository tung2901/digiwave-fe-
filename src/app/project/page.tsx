"use client";
import React, { useEffect } from "react";
import { Button } from "@/components/common/Button";
import { CreateProjectModal } from "@/components/project/CreateProjectModal";
import { useProject } from "@/hooks/project/useProject";
import { useProjectActions } from "@/hooks/project/useProjectAction";
import { CommonTable } from "@/components/common/CommonTable";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import { Search, Trash } from "lucide-react";
import { LottieAnim } from "@/components/common/LottieAnim";
import { ColumnDef } from "@tanstack/react-table";
import { SquarePen, Plus } from "lucide-react";
import { Project } from "@/types/project";
import { useProjectStore } from "@/store/projectStore";
import { useRouter } from "@/hooks/custom/useRouter";
import { APP_URL } from "@/const/appUrl";
import { localStorageHelper } from "@/util/local-storage";
import { useConfirmModalStore } from "@/store/confirmModalStore";
import { useUserStore } from "@/store/user/userStore";
import { useScanStore } from "@/store/scan/scanStore";
import { MainPageLayout } from "@/components/layout/MainPageLayout";
import { AuthenticatedGuard } from "@/components/hoc/AuthenticatedGuard";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { useCreateUserStore } from "@/store/system-admin/createUserStore";
import { get } from "lodash";

const ProjectPage = () => {
  const router = useRouter();
  const isSuperAdmin = useUserStore((state) => state.isSuperAdmin);

  const {
    loading: actionProjectLoading,
    dialogState,
    handleToggleCreateProject,
    clearAllModals,
    handleCreateProject,
    handleDeleteProject,
  } = useProjectActions();

  const {
    fetchProjects,
    searchKey,
    setSearchKey,
    loading,
    totalPage,
    totalDocs,
    docsPerPage,
    setPage,
    setDocsPerPage,
  } = useProject();

  const [show, close] = useConfirmModalStore((state) => [
    state.show,
    state.close,
  ]);

  const [projects, setCurrentProject] = useProjectStore((state) => [
    state.projects,
    state.setCurrentProject,
  ]);
  const [setFiles] = useScanStore((state) => [state.setFiles]);
  const [clearCreateModal] = useCreateUserStore((state) => [state.clear]);

  useEffect(() => {
    fetchProjects();
  }, [dialogState, actionProjectLoading, searchKey]);

  const handleClickProject = (row: any) => {
    const project = get(row, "original") as Project;
    if (!project) {
      return;
    }
    setCurrentProject(project);
    localStorageHelper.setItem<number>("projectId", project.id);
    setFiles([]);
    if (router) {
      router.push(APP_URL.DASHBOARD);
    }
  };

  const handleClickDeleteProject = (projectId: number) => {
    show({
      title: "Xác nhận xóa",
      content: "Bạn có chắc chắn muốn xóa dự án này?",
      beforeConfirm: () => {
        handleDeleteProject(projectId);
        close();
      },
    });
  };

  const handleOpenCreateProjectModal = () => {
    clearCreateModal();
    handleToggleCreateProject();
  };

  const filters = (
    <div className="mb-8">
      <div className="flex gap-4 justify-between items-end">
        <div className="shrink">
          <TextField
            className="min-w-[300px]"
            variant="filled"
            placeholder="Tìm kiếm theo từ khoá"
            size="small"
            fullWidth
            hiddenLabel
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
              classes: {
                underline: "",
              },
            }}
            value={searchKey}
            onChange={(e) => {
              setSearchKey(e.target.value);
            }}
          />
        </div>
        {isSuperAdmin() && (
          <div className="flex gap-4">
            <Button
              loading={loading}
              backgroundColor="#5A69CC"
              textColor="white"
              onClick={handleOpenCreateProjectModal}
            >
              <Plus size={16} />
              Thêm mới
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  const columns: ColumnDef<Project>[] = [
    {
      accessorKey: "code",
      header: "Mã",
    },
    {
      accessorKey: "name",
      header: "Tên dự án",
    },
    {
      accessorKey: "key",
      header: "Key",
    },
    {
      accessorKey: "division",
      header: "Đơn vị",
    },
    {
      id: "actions",
      header: "",
      size: 88,
      cell: ({ row }) => {
        return (
          <div className="flex gap-x-4">
            {isSuperAdmin() && (
              <Trash
                size={16}
                onClick={() => handleClickDeleteProject(row.original.id)}
              />
            )}
            <SquarePen
              size={16}
              onClick={() => handleClickProject(row.original)}
            />
          </div>
        );
      },
    },
  ];

  const content = (
    <div className="w-full h-full overflow-y-auto">
      {loading ? (
        <div className="w-full pt-10 flex flex-col justify-center items-center">
          <LottieAnim width={256} height={256} />
          <div className="text-xl -mt-10">Đang tải dữ liệu</div>
        </div>
      ) : (
        <div>
          {filters}
          <CommonTable
            data={projects}
            columns={columns}
            page={1}
            totalPage={totalPage}
            totalDocs={totalDocs}
            docsPerPage={docsPerPage}
            onPageChange={setPage}
            onPageSizeChange={setDocsPerPage}
            onRowClick={handleClickProject}
            enableIndexColumn
            manualPagination={false}
          />
        </div>
      )}
    </div>
  );

  return (
    <AuthenticatedGuard>
      <LocalizationProvider dateAdapter={AdapterMoment}>
        <MainPageLayout title="Quản lý dự án" subtitle="Danh sách dự án">
          {content}

          {/* modal here */}
          <CreateProjectModal
            show={dialogState.createProject}
            loading={false}
            onClick={handleCreateProject}
            onClose={clearAllModals}
          />
        </MainPageLayout>
      </LocalizationProvider>
    </AuthenticatedGuard>
  );
};

export default ProjectPage;
