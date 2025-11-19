'use client'

import BulletList from '@/components/common/BulletList'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import MenuLayout from '@/components/layout/MenuLayout'
import { PageContent } from '@/components/layout/PageContent'
import { Divider } from '@mui/material'
import { CheckCircle2Icon, PencilIcon, ScanTextIcon, User } from 'lucide-react'
import React from 'react'

const Dashboard = () => {
  const scanStrings = [
    '- Loại bỏ nhu cầu lưu trữ vật lý tài liệu giấy, giảm thiểu chi phí lưu trữ. ',
    '- Tăng tính hiệu quả trong việc tìm kiếm và truy cập các thông tin từ tài liệu quét. ',
    '- Các tài liệu số có thể được bảo vệ bằng cơ chế quản lý quyền truy cập và mã hóa dữ liệu. '
  ]
  return (
    <AuthenticatedGuard>
      <MenuLayout>
        <PageContent title="Bảng điều khiển" customClassName="overflow-hidden">
          <div className="flex flex-col h-full overflow-y-auto">
            <div className="bg-blue-50 text-white w-full h-[120px] flex justify-center p-6 flex-col">
              <div className="text-lg font-thin">Chào mừng đến với</div>
              <div className="text-displayXs ">
                Hệ thống Quản lý dự án số hoá tài liệu DigiWave
              </div>
            </div>
            <div className="flex divide-x w-full">
              <div className="grow basis-1 flex gap-x-6 p-6">
                <div className="w-[36px] min-w-[36px] h-[36px] bg-blue-50 flex justify-center items-center">
                  <ScanTextIcon size={24} color="white" />
                </div>
                <div>
                  <div className="font-medium">Quản lý tài liệu Scan</div>
                  <div className="text-sm mt-2">
                    Các lợi ích của chức năng Quản lý tài liệu Scan bao gồm:
                  </div>
                  <div className="text-sm">
                    <BulletList items={scanStrings} />
                  </div>
                </div>
              </div>
              <div className="grow basis-1 flex gap-x-6 p-6">
                <div className="w-[36px] min-w-[36px] h-[36px] bg-blue-50 flex justify-center items-center">
                  <PencilIcon size={24} color="white" />
                </div>
                <div>
                  <div className="font-medium">Quản lý nhập liệu</div>
                  <div className="text-sm mt-2">
                    Chức năng Quản lý nhập liệu là quy trình quản lý và kiểm
                    soát các dữ liệu được nhập vào hệ thống của một tổ chức hoặc
                    ứng dụng. Chức năng này bao gồm các hoạt động như thu thập
                    dữ liệu từ nguồn khác nhau, xác thực tính hợp lệ của dữ
                    liệu, chuẩn hóa dữ liệu theo các tiêu chuẩn quy định, và lưu
                    trữ dữ liệu một cách an toàn và có tổ chức. Quản lý nhập
                    liệu đảm bảo rằng dữ liệu nhập vào là chính xác, đầy đủ và
                    có sẵn để phục vụ cho các hoạt động quản lý và phân tích sau
                    này.
                  </div>
                </div>
              </div>
            </div>
            <Divider />
            <div className="flex divide-x w-full">
              <div className="grow basis-1 flex gap-x-6 p-6">
                <div className="w-[36px] min-w-[36px] h-[36px] bg-blue-50 flex justify-center items-center">
                  <CheckCircle2Icon size={24} color="white" />
                </div>
                <div>
                  <div className="font-medium">Quản lý kiểm duyệt</div>
                  <div className="text-sm mt-2">
                    Chức năng Quản lý kiểm duyệt tài liệu và nhập liệu là quá
                    trình quản lý và đảm bảo chất lượng của các dữ liệu được
                    nhập vào hệ thống. Nó bao gồm các hoạt động như xác nhận
                    tính chính xác và đầy đủ của dữ liệu, kiểm tra và sửa lỗi
                    nếu có, xác thực và phê duyệt các thông tin nhập liệu trước
                    khi chúng được lưu trữ hoặc sử dụng cho mục đích khác. Chức
                    năng này đảm bảo rằng các dữ liệu trong hệ thống là tin cậy
                    và sẵn sàng để sử dụng cho các quyết định quản lý và phân
                    tích.
                  </div>
                </div>
              </div>
              <div className="grow basis-1 flex gap-x-6 p-6">
                <div className="w-[36px] min-w-[36px] h-[36px] bg-blue-50 flex justify-center items-center">
                  <User size={24} color="white" />
                </div>
                <div>
                  <div className="font-medium">Quản lý hệ thống</div>
                  <div className="text-sm mt-2">
                    Chức năng Quản lý hệ thống trong Hệ thống Quản lý dự án
                    chuyển đổi số là trách nhiệm quản lý và điều hành các thành
                    phần cơ bản của hệ thống này. Nó bao gồm thiết lập, cấu
                    hình, và duy trì hệ thống phần cứng và phần mềm để hỗ trợ
                    các hoạt động quản lý dự án chuyển đổi số. Chức năng này đảm
                    bảo tính bảo mật, hiệu suất và sẵn sàng của hệ thống để đáp
                    ứng các yêu cầu của dự án, bao gồm quản lý tài liệu, quản lý
                    dữ liệu, quản lý người dùng, và hỗ trợ các quy trình làm
                    việc kỹ thuật số hiệu quả hơn.
                  </div>
                </div>
              </div>
            </div>
            <Divider />
            <div className="bg-blue-50 p-6 text-center text-white text-sm">
              <div className="font-light">
                Trong trường hợp bạn gặp lỗi hoặc cần hỗ trợ về tính năng, xin
                vui lòng liên hệ với Quản trị viên hệ thống
              </div>
              <div>Email: quantrivien@gmail.com</div>
            </div>
            <div className="bg-[url('/images/header-bg.png')] bg-center bg-cover bg-no-repeat grow"></div>
          </div>
        </PageContent>
      </MenuLayout>

      {/* <div>Dashboard</div>; */}
    </AuthenticatedGuard>
  )
}

export default Dashboard
