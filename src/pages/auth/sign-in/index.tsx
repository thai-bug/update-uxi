import { useGetSettingValueByKeyQuery } from "@/hooks/setting";
import { login } from "@/services/auth";
import { ICountry } from "@/services/setting";
import { ArrowRightOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button, Card, Input, message, Select, Typography } from "antd";
import React, { useCallback, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";

const SignInPage = () => {
  const navigate = useNavigate({
    from: "/auth/sign-in",
  });
  const { control, handleSubmit } = useForm();

  const { data: countries, isLoading: countriesLoading } =
    useGetSettingValueByKeyQuery("auth.phone.phoneCodeCountries", {
      refetchOnWindowFocus: false,
    });

  const enabledCountries = useMemo(() => {
    const list = Array.isArray(countries)
      ? countries
      : countries && typeof countries === "object"
      ? Object.values(countries as Record<string, any>)
      : [];

    return (list as any[])?.filter((country: any) => country?.enabled);
  }, [countries]);

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (res: { accessToken: string; refreshToken: string }) => {
      localStorage.setItem("accessToken", res?.accessToken as string);
      localStorage.setItem("refreshToken", res?.refreshToken as string);

      message.success("Login successfully");
      navigate({
        to: "/",
        replace: true,
      });
    },
    onError: (err: any) => {
      message.error(err?.response?.data.message || "Login failed");
    },
  });

  const onSubmit = useCallback(
    (data: any) => {
      const username =
        data?.phoneNumber?.charAt(0) === "0"
          ? data?.phoneNumber.substr(1)
          : data?.phoneNumber;

      loginMutation.mutate({
        username: `${data?.countryCode}${username}`?.replace(/\s+/g, ""),
        password: data?.password,
      });
    },
    [loginMutation]
  );

  return (
    <>
      <div onClick={() => window.history.back()}>
        <ArrowRightOutlined
          style={{ fontSize: "25px", cursor: "pointer" }}
          className="right-[20px] top-[20px] absolute"
        />
      </div>
      <div className="grid place-items-center h-screen">
        <Card className="w-full lg:w-1/2 xl:w-1/2 2xl:max-w-[600px] md:w-full">
          <div className="grid gap-y-4">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="grid gap-y-2">
                <Controller
                  name="phoneNumber"
                  control={control}
                  render={({ field }) => (
                    <div>
                      <Typography.Text>Username</Typography.Text>
                      <Input
                        addonBefore={
                          <Controller
                            name="countryCode"
                            control={control}
                            rules={{
                              validate: (e) => {
                                if (!e) return "This field is required";

                                return;
                              },
                            }}
                            render={({ field: { value, onChange } }) => {
                              return (
                                <Select
                                  placeholder="Your country"
                                  showSearch
                                  onChange={onChange}
                                  value={value}
                                  style={{
                                    minWidth: "10em",
                                  }}
                                  loading={countriesLoading}
                                >
                                  {enabledCountries?.map(
                                    (c: ICountry, index: number) => (
                                      <Select.Option
                                        key={index}
                                        value={c.phoneCode}
                                      >
                                        {c.name} (+{c.phoneCode})
                                      </Select.Option>
                                    )
                                  )}
                                </Select>
                              );
                            }}
                          />
                        }
                        {...field}
                        placeholder={"Phone number"}
                        required
                      />
                    </div>
                  )}
                />

                <Controller
                  name="password"
                  control={control}
                  render={({ field }) => (
                    <div>
                      <Typography.Text>Password</Typography.Text>
                      <Input.Password
                        {...field}
                        placeholder={"Password"}
                        required
                      />
                    </div>
                  )}
                />

                <Button htmlType="submit" loading={loginMutation.isPending}>
                  <Typography.Text>Login</Typography.Text>
                </Button>
              </div>
            </form>

            <div className="text-right">
              <Link to="/sign-up">You don't have an account? Register now</Link>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
};

export default SignInPage;
