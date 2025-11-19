import { useState, useEffect } from "react";
import { User } from "@/types/user";
import { ParallelList } from "@/components/project/ParallelList";
import { useProject } from "@/hooks/project/useProject";

export const AddGroupUser = () => {
  const [formData, setFormData] = useState({
    isActive: false,
  });

  const { users, fetchUser } = useProject();
  const [listUsers, setListUsers] = useState<User[]>([...users]);
  const [listChoosenUsers, setListChoosenUsers] = useState<User[]>([]);

  const handleClickMoveData = (id: number) => {
    const moveUser = users.find((user) => user.id === id);
    if (!moveUser) return;

    const newChoosenUsers = [...listChoosenUsers, moveUser];
    setListChoosenUsers(newChoosenUsers);
    setListUsers(listUsers.filter((user) => user.id !== id));
  };

  const handleClickRemoveData = (id: number) => {
    const removeUser = listChoosenUsers.find((user) => user.id === id);
    if (!removeUser) return;

    const newListUsers = [...listUsers, removeUser];
    setListUsers(newListUsers);
    setListChoosenUsers(listChoosenUsers.filter((user) => user.id !== id));
  };

  useEffect(() => {
    try {
      fetchUser();
    } catch (error) {
      console.log("Unexpected Error");
    }
  }, []);

  return (
    <div className="min-h-[600px] flex flex-col">
      {/* stepper */}
      <div className="flex items-center justify-between p-6 w-full">
        <div className="flex gap-1 w-full">
          <div className="text-black text-sm font-medium w-full">
            <img className="w-full" src="/images/progres-step-2.png" alt="" />
            <div className="w-full flex">
              <span className="w-1/4 mt-1">1. Thông tin nhóm</span>
              <span className="w-1/4 mt-1">2. Quản lý tài khoản</span>
              <span className="w-1/4 mt-1">3. Quản lý chức năng</span>
              <span className="w-1/4 mt-1">4. Review</span>
            </div>
          </div>
        </div>
      </div>

      {/* form */}
      <div className="w-full flex-1">
        <ParallelList
          firstLabel="Danh sách tài khoản"
          secondLabel={`Đã chọn: ${listChoosenUsers.length} tài khoản`}
          initData={listUsers}
          addedData={listChoosenUsers}
          clickMoveData={handleClickMoveData}
          clickRemoveData={handleClickRemoveData}
        />
      </div>
    </div>
  );
};
