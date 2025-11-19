import { APP_URL } from '@/const/appUrl'
import {
  changeUserPassword,
  getMyUserInfo,
  updateUser,
  uploadAvatar
} from '@/request/user'
import { useUserAdminStore } from '@/store/category-management/userAdminStore'
import { useLoadingStore } from '@/store/loadingStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useUserStore } from '@/store/user/userStore'
import { set } from 'lodash'
import { useRouter } from 'next/navigation'
import qs from 'qs'

export const useUserInformation = () => {
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])
  const [currentUserFile, setCurrentUserFile] = useUserAdminStore((state) => [
    state.file,
    state.setFile
  ])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])
  const [currentUser, setUserInfo, clearUserInfo] = useUserStore((state) => [
    state.user,
    state.setUserInfo,
    state.clear
  ])
  const router = useRouter()

  const fetchUserInfo = async () => {
    showLoading()
    try {
      const query = qs.stringify({
        populate: [
          'gender',
          'position',
          'department',
          'projects',
          'groups',
          'avatar'
        ]
      })
      const res = await getMyUserInfo(query)
      setUserInfo(res)
    } catch (error) {
      console.error(error)
    } finally {
      hideLoading()
    }
  }
  const fetchAllUser = async () => {
    showLoading()
    try {
      const query = qs.stringify({
        populate: [
          'gender',
          'position',
          'department',
          'projects',
          'groups',
          'avatar'
        ]
      })
      const res = await getMyUserInfo(query)
      setUserInfo(res)
    } catch (error) {
      console.error(error)
    } finally {
      hideLoading()
    }
  }

  const handleUpdateUser = async (formData: any) => {
    showLoading()
    try {
      if (currentUserFile) {
        const formData = new FormData()
        formData.append('files', currentUserFile)
        const res = await uploadAvatar(formData)
        if (res && res.length > 0) {
          set(formData, 'avatar', res[0].id)
          setCurrentUserFile(null)
        }
      }
      const res = await updateUser(currentUser!.id, formData)
      await fetchUserInfo()
      showSuccess('Thành công', 'Cập nhật thông tin thành công')
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Cập nhật thông tin thất bại')
    } finally {
      hideLoading()
    }
  }

  const handleUpdatePassword = async (data: any) => {
    showLoading()
    try {
      if (!currentUser || !currentUser.id) {
        showError('Lỗi', 'Cập nhật không thành công')
        return
      }
      const res = await changeUserPassword(
        currentUser.id!,
        data.newPassword,
        data.confirmPassword
      )
      showSuccess(
        'Thành công',
        'Cập nhật mật khẩu thành công! Vui lòng đăng nhập lại'
      )
      clearUserInfo()
      router.push(APP_URL.LOGIN)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Cập nhật mật khẩu không thành công')
    } finally {
      hideLoading()
    }
  }

  return {
    handleUpdateUser,
    handleUpdatePassword
  }
}
