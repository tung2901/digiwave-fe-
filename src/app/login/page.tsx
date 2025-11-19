"use client";

import React, { useEffect } from "react";
import { Button } from "../../components/common/Button";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { useRouter } from '@/hooks/custom/useRouter'
import { Input } from "@/components/common/Input";
import { useUserStore } from "@/store/user/userStore";
import { useLoadingStore } from "@/store/loadingStore";
import { useSnackBarStore } from "@/store/snackBarStore";
import { Divider } from "@/components/common/Divider";
import { localStorageHelper } from "@/util/local-storage";
import { APP_URL } from "@/const/appUrl";
import jwt from "jsonwebtoken";
import { get } from "lodash";
import moment from "moment";

type FormInput = {
  identifier: string;
  password: string;
};

export default function Login() {
  const router = useRouter();

  const { control, handleSubmit } = useForm<FormInput>({
    mode: "onChange",
  });

  const [login, userJwt, clear] = useUserStore((state) => [
    state.login,
    state.jwt,
    state.clear,
  ]);
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide,
  ]);
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success,
  ]);

  const handleLogin: SubmitHandler<FormInput> = async (data: any) => {
    try {
      showLoading();
      const body = {
        identifier: data.identifier,
        password: data.password,
      };
      await login(body);
      localStorageHelper.removeItem("projectId");
      showSuccess("Thành công", "Đăng nhập thành công!");
      if (router) {
        router.push(APP_URL.PROJECT);
      }
    } catch (error) {
      console.error(error);
      showError(
        "Thất bại",
        "Đăng nhập thất bại do sai tài khoản hoặc mật khẩu"
      );
    } finally {
      hideLoading();
    }
  };

  useEffect(() => {
    if (userJwt) {
      const jwtDecode = jwt.decode(userJwt);
      const exp = get(jwtDecode, "exp");
      if (!exp) {
        clear();
      } else {
        const now = moment().unix();
        if (exp < now) {
          clear();
        } else {
          router.push(APP_URL.PROJECT);
        }
      }
    }
  }, []);

  return (
    <div className="bg-white h-screen flex flex-col justify-center items-center text-gray-950 bg-[url('/images/header-bg.png')] bg-no-repeat bg-bottom bg-cover">
      <div className="w-[408px] h-[408px] flex flex-col rounded-lg shadow-[0px_28px_56px_-12px_#1018292E] py-6 bg-white">
        <div className="px-6">
          <h1 className="text-gray-100 font-bold text-displayXs my-1">
            Đăng nhập
          </h1>
          <h4 className="text-gray-80 text-sm">
            Chào mừng bạn đến với Hệ thống quản lý dự án số hoá tài liệu
            DigiWave
          </h4>
        </div>
        <Divider className="mt-4 mb-4" />
        <form className="relative px-6" onSubmit={handleSubmit(handleLogin)}>
          <div className="w-[360px] mt-1 flex flex-col gap-y-4">
            <div className="flex flex-col gap-y-2">
              <div className="label-text text-sm text-gray-100">
                Tên đăng nhập
              </div>
              <Controller
                name="identifier"
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Input
                    type="text"
                    value={value || ""}
                    onChange={onChange}
                    placeholder="Username"
                    customClassNames="w-full"
                    customInputClassNames="text-sm"
                    clearable
                  />
                )}
              />
            </div>
            <div className="flex flex-col gap-y-2">
              <div className="label-text text-sm text-gray-100">Mật khẩu</div>
              <Controller
                name="password"
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Input
                    type="password"
                    placeholder="Password"
                    value={value || ""}
                    onChange={onChange}
                    customClassNames="w-full"
                    customInputClassNames="text-sm"
                    clearable
                  />
                )}
              />
            </div>

            <div className="flex w-full justify-between text-xs">
              <div className="flex items-center gap-x-2">
                <input
                  type="checkbox"
                  className="checkbox border-gray-30 bg-gray-10 w-4 h-4 rounded-none"
                />
                <div className=" text-gray-600 font-normal">Lưu tài khoản</div>
              </div>

              {/* <div className=" text-lightBlue-700 font-medium cursor-pointer" onClick={() => router.push('/forgot-password')}>
              Forgot password?
            </div> */}
            </div>
            <Button
              type="submit"
              className="text-sm text-white px-0 bg-blue-50 mt-3"
            >
              Đăng nhập
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
