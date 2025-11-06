import ErrorText from "@/components/helpers/ErrorText";
import { useGetCountriesQuery } from "@/hooks/setting";
import { register } from "@/services/user/user.api";
import { ICountry } from "@/services/setting";
import { ArrowRightOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Button, Card, Input, message, Select, Typography } from "antd";
import React, { useCallback } from "react";
import { Controller, useForm } from "react-hook-form";
import { toInternational } from "@/utils/string";

const SignUpPage = () => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm();

  const values = watch();

  const { data: countries, isLoading: countriesLoading } =
    useGetCountriesQuery();

  const registerMutation = useMutation({
    mutationFn: register,
    onSuccess: () => {
      window.location.href = "/sign-in";
    },
    onError: (err: any) => {
      message.error(err?.response?.data.message || "Register failed");
    },
  });

  const onSubmit = useCallback(
    (data: any) => {
      const username =
        data?.phoneNumber?.charAt(0) === "0"
          ? data?.phoneNumber.substr(1)
          : data?.phoneNumber;

      const foundCountry = countries?.find(
        (item: ICountry) => item?.phoneCode === data.countryCode
      );
      if (foundCountry) {
        data.countryCode = foundCountry.phoneCode;
      }

      const requestPayload = {
        username: `${data?.countryCode}${username}`?.replace(/\s+/g, ""),
        password: data?.password,
        phoneNumber: toInternational(
          data?.phoneNumber,
          `+${data?.countryCode}`
        ),
        lastName: data?.lastName,
        firstName: data?.firstName,
        country: foundCountry?.iso,
      };

      registerMutation.mutate(requestPayload);
    },
    [countries, registerMutation]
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
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid gap-y-2">
              <Controller
                name="firstName"
                control={control}
                rules={{
                  validate: (e) => {
                    if (!e) return "This field is required";

                    return;
                  },
                }}
                render={({ field }) => (
                  <div>
                    <Typography.Text>First name</Typography.Text>
                    <Input
                      {...field}
                      placeholder={"First name"}
                      status={errors?.firstName && "error"}
                    />
                    <ErrorText message={errors?.firstName?.message as string} />
                  </div>
                )}
              />
              <Controller
                name="lastName"
                control={control}
                rules={{
                  validate: (e) => {
                    if (!e) return "This field is required";

                    return;
                  },
                }}
                render={({ field }) => (
                  <div>
                    <Typography.Text>Last name</Typography.Text>
                    <Input
                      {...field}
                      placeholder={"Last name"}
                      status={errors?.lastName && "error"}
                    />
                    <ErrorText message={errors?.lastName?.message as string} />
                  </div>
                )}
              />

              <Controller
                name="phoneNumber"
                control={control}
                rules={{
                  validate: (e) => {
                    if (!e) return "This field is required";

                    return;
                  },
                }}
                render={({ field }) => (
                  <div>
                    <Typography.Text>Username</Typography.Text>
                    <Input
                      addonBefore={
                        <Controller
                          name="countryCode"
                          control={control}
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
                                {countries
                                  ?.filter((item: any) => item?.statusId === 1)
                                  ?.map((c: ICountry, index: number) => (
                                    <Select.Option
                                      key={index}
                                      value={c.phoneCode}
                                    >
                                      {c.name} (+{c.phoneCode})
                                    </Select.Option>
                                  ))}
                              </Select>
                            );
                          }}
                        />
                      }
                      {...field}
                      placeholder={"Phone number"}
                      status={errors?.phoneNumber && "error"}
                    />
                    <ErrorText
                      message={errors?.phoneNumber?.message as string}
                    />
                  </div>
                )}
              />

              <Controller
                name="password"
                control={control}
                rules={{
                  validate: (e) => {
                    if (!e) return "This field is required";

                    if (!/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(e)) {
                      return "Password must be at least 8 characters long and contain at least one uppercase letter and one number";
                    }
                    return;
                  },
                }}
                render={({ field }) => (
                  <div>
                    <Typography.Text>Password</Typography.Text>
                    <Input.Password
                      {...field}
                      placeholder={"Password"}
                      status={errors?.password && "error"}
                    />
                    <ErrorText message={errors?.password?.message as string} />
                  </div>
                )}
              />

              <Controller
                name="confirmedPassword"
                control={control}
                rules={{
                  validate: (e) => {
                    if (!e) return "This field is required";

                    if (e !== values.password) {
                      return "Password does not match";
                    }

                    return;
                  },
                }}
                render={({ field }) => (
                  <div>
                    <Typography.Text>Confirm Password</Typography.Text>
                    <Input.Password
                      {...field}
                      placeholder={"Confirm Password"}
                      status={errors?.confirmedPassword && "error"}
                    />
                    <ErrorText
                      message={errors?.confirmedPassword?.message as string}
                    />
                  </div>
                )}
              />

              <Button htmlType="submit" loading={registerMutation.isPending}>
                <Typography.Text>Register</Typography.Text>
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
};

export default SignUpPage;
