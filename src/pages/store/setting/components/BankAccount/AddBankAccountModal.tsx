import ErrorText from "@/components/helpers/ErrorText";
import { useGetCountriesQuery } from "@/hooks/setting";
import { ICountry } from "@/services/setting";
import { createBankAccount } from "@/services/finance/bank-account/bank-account.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { IconArrowLeft } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Image,
  Input,
  message,
  Modal,
  Select,
  Typography,
} from "antd";
import { pick } from "lodash";
import { FC, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";
import { sendOTP } from "@/services/store/store.api";
import { useGetVNBanksQuery } from "@/hooks/finance";

interface AddBankAccountModalProps {
  open?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

const AddBankAccountModal: FC<AddBankAccountModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const { control, handleSubmit, reset, watch, setValue } = useForm();

  const watchedValues = watch();

  const submitRef = useRef<HTMLButtonElement>(null);

  const [isSentOTP, setIsSentOTP] = useState<boolean>(false);
  const [identity, setIdentity] = useState<string>("");

  const { data: countries } = useGetCountriesQuery({
    refetchOnWindowFocus: false,
  });

  const { data: vnBanks, isLoading: vnBanksLoading } = useGetVNBanksQuery({
    refetchOnWindowFocus: false,
    enabled: watchedValues?.currency === "VND",
  });

  const matchedCountryForPayoutMethod = useMemo(() => {
    if (!watchedValues?.currency) return null;

    if (watchedValues?.currency === "EUR") {
      return {
        iso: "EU",
        currency: "EUR",
      };
    }

    return countries?.find(
      (country: ICountry) => country.currency === watchedValues?.currency
    );
  }, [watchedValues?.currency, countries]);

  // const { data: payoutMethods } = useGetPayOutMethodsQuery(
  //   {
  //     senderCountry: matchedCountryForPayoutMethod?.iso,
  //     senderCurrency: watchedValues?.currency,
  //     beneficiaryCountry: matchedCountryForPayoutMethod?.iso,
  //     beneficiaryCurrency: watchedValues?.currency,
  //   },
  //   {
  //     refetchOnWindowFocus: false,
  //     enabled: !!matchedCountryForPayoutMethod,
  //   }
  // );

  // const requiredParams = useMemo(() => {
  //   if (!watchedValues?.method || !watchedValues?.type) {
  //     return [];
  //   }

  //   const selectedMethod = payoutMethods?.find(
  //     (method: any) => method.name === watchedValues?.method
  //   );

  //   const result = get(
  //     selectedMethod,
  //     `requiredFields.${watchedValues?.type}`,
  //     []
  //   );

  //   result.unshift(...get(selectedMethod, "requiredFields.base_param", []));

  //   return uniqBy(
  //     result?.map((param: any) => ({
  //       name: `${watchedValues?.type}.${camelCase(param.name)}`,
  //       regex: param.regex || ".*",
  //       type: param.type || "text",
  //       placeholder: param.name?.split("_")?.join(" ") || "Input",
  //       label: param.name?.split("_")?.join(" ") || "Input",
  //     })),
  //     "name"
  //   );
  // }, [watchedValues?.method, watchedValues?.type, payoutMethods]);

  const sendOTPCreateBankAccount = useMutation({
    mutationKey: ["sendOTPCreateBankAccount", store?.id],
    mutationFn: sendOTP,
    onSuccess() {
      setIsSentOTP(true);
      message.success("OTP sent successfully");
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Send OTP failed");
    },
  });

  const createBankAccountMutation = useMutation({
    mutationKey: ["createBankAccount"],
    mutationFn: createBankAccount,
    onSuccess() {
      reset();
      onSuccess?.();
      setIsSentOTP(false);
      setIdentity("");
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Create bank account failed"
      );
    },
  });

  const onSubmit = useCallback(() => {
    sendOTPCreateBankAccount.mutate({
      storeId: store?.id,
    });
  }, [sendOTPCreateBankAccount, store?.id]);

  const onVerify = useCallback(
    (otp: string) => {
      const requestPayload = pick(watchedValues, [
        "name",
        "currency",
        "method",
        "type",
        "bankName",
        "metadata",
        watchedValues?.type,
      ]);

      createBankAccountMutation.mutate({
        data: {
          ...requestPayload,
          country: matchedCountryForPayoutMethod?.iso,
          identity,
          otp,
        },
        storeId: store?.id as string,
      });
    },
    [
      watchedValues,
      createBankAccountMutation,
      matchedCountryForPayoutMethod?.iso,
      identity,
      store?.id,
    ]
  );

  useEffect(() => {
    // setValue("metadata.routingNumber", "01101100");
  }, []);

  return (
    <Modal
      title="Add bank account"
      open={open}
      onCancel={onClose}
      onOk={() => submitRef?.current?.click()}
      confirmLoading={sendOTPCreateBankAccount?.isPending}
      okText="Send OTP"
      footer={(e) => {
        if (!isSentOTP) {
          return e;
        }
        return null;
      }}
    >
      <Alert
        message="We will send OTP to your registered phone number of user owned to verify"
        type="warning"
        showIcon
      />
      <br />
      {!isSentOTP && (
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-2">
            <div className="grid gap-1">
              <Typography.Text strong>
                Name<span className="text-red-400">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="name"
                rules={{
                  required: "This field is required",
                }}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <Input
                      {...field}
                      placeholder="Name for bank account"
                      status={error && "error"}
                    />
                    <ErrorText message={error?.message?.toString()} />
                  </>
                )}
              />
            </div>

            <div className="grid gap-1">
              <Typography.Text strong>
                Currency<span className="text-red-400">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="currency"
                rules={{
                  required: "This field is required",
                }}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <Select
                      {...field}
                      onChange={(value) => {
                        field.onChange(value);
                        setValue("method", null);
                      }}
                      placeholder="Currency"
                      status={error && "error"}
                      options={[
                        {
                          value: "NZD",
                          label: "NZD",
                        },
                        {
                          value: "EUR",
                          label: "EUR",
                        },
                        {
                          value: "AUD",
                          label: "AUD",
                        },
                        {
                          value: "VND",
                          label: "VND",
                        },
                      ]}
                    />
                    <ErrorText message={error?.message?.toString()} />
                  </>
                )}
              />
            </div>

            {/* <div className="grid gap-1">
              <Typography.Text strong>Method<span className="text-red-400">*</span></Typography.Text>
              <Controller
                control={control}
                name="method"
                rules={{
                  required: "This field is required",
                }}
                render={({ field }) => (
                  <>
                    <Select
                      {...field}
                      placeholder="Payout method"
                      status={errors.bankName && "error"}
                      options={payoutMethods?.map((method: any) => ({
                        value: method.name,
                        label: method.description,
                      }))}
                    />
                    <ErrorText message={errors.method?.message?.toString()} />
                  </>
                )}
              />
            </div> */}

            <div className="grid gap-1">
              <Typography.Text strong>
                Account Type<span className="text-red-400">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="metadata.accountHolderType"
                rules={{
                  required: "This field is required",
                }}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <Select
                      {...field}
                      placeholder="Currency"
                      status={error && "error"}
                      options={[
                        // {
                        //   value: "individual",
                        //   label: "Individual",
                        // },
                        {
                          value: "company",
                          label: "Company",
                        },
                      ]}
                    />
                    <ErrorText message={error?.toString()} />
                  </>
                )}
              />
            </div>

            <div className="grid gap-1">
              <Typography.Text strong>
                {watchedValues?.currency === "VND"
                  ? "Bank name"
                  : "Routing number"}
                {store?.setting?.kycMetadata?.country === "AU" && "(BSB)"}
                {}
                <span className="text-red-400">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="metadata.swiftCode"
                rules={{
                  required: "This field is required",
                }}
                render={({ field, fieldState: { error } }) => (
                  <>
                    {watchedValues?.currency === "VND" ? (
                      <>
                        <Select
                          {...field}
                          placeholder="Bank name"
                          showSearch
                          loading={vnBanksLoading}
                          options={
                            vnBanks?.map((bank: any) => ({
                              ...bank,
                              label: bank.name,
                              value: bank.swift_code,
                            })) || []
                          }
                          filterOption={(input, option) => {
                            return option?.label?.toLowerCase().includes(input);
                          }}
                          labelRender={({ value }) => {
                            const findBank = vnBanks?.find(
                              (bank: any) => bank.swift_code === value
                            );

                            return (
                              <div className="flex items-center gap-2">
                                <Image
                                  src={findBank?.logo}
                                  alt={findBank?.name}
                                  width={20}
                                  height={20}
                                />
                                <span>{findBank?.name}</span>
                              </div>
                            );
                          }}
                          optionRender={(bank: any) => {
                            return (
                              <div className="flex items-center gap-2">
                                <Image
                                  src={bank.data?.logo}
                                  alt={bank.data?.name}
                                  width={20}
                                  height={20}
                                />
                                <span>{bank.data?.name}</span>
                              </div>
                            );
                          }}
                          status={error && "error"}
                        />
                      </>
                    ) : (
                      <Input
                        {...field}
                        placeholder="Routing number"
                        status={error && "error"}
                      />
                    )}

                    <ErrorText message={error?.message?.toString()} />
                  </>
                )}
              />
            </div>

            <div className="grid gap-1">
              <Typography.Text strong>
                Account number<span className="text-red-400">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="metadata.accountNumber"
                rules={{
                  required: "This field is required",
                }}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <Input
                      {...field}
                      placeholder="Bank name"
                      status={error && "error"}
                    />
                    <ErrorText message={error?.message?.toString()} />
                  </>
                )}
              />
            </div>

            <div className="grid gap-1">
              <Typography.Text strong>
                Account Holder name<span className="text-red-400">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="metadata.accountHolderName"
                rules={{
                  required: "This field is required",
                }}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <Input
                      {...field}
                      placeholder="Account Holder name"
                      status={error && "error"}
                    />
                    <ErrorText message={error?.message?.toString()} />
                  </>
                )}
              />
            </div>

            {/* {requiredParams?.map((param: any) => (
              <div className="grid gap-1" key={param.name}>
                <Typography.Text className="capitalize">
                  {param.label}
                <span className="text-red-400">*</span></Typography.Text>
                <Controller
                  control={control}
                  name={param.name}
                  rules={{
                    validate: (value: any) => {
                      if (!value) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field }) => (
                    <>
                      <Input
                        {...field}
                        placeholder={param.placeholder}
                        type={param.type === "number" ? "number" : "text"}
                        status={errors[param.name] && "error"}
                      />
                      <ErrorText
                        message={errors?.[param.name]?.message?.toString()}
                      />
                    </>
                  )}
                />
              </div>
            ))} */}

            <div className="grid gap-1">
              <Typography.Text strong>Description</Typography.Text>
              <Controller
                control={control}
                name="description"
                render={({ field }) => (
                  <>
                    <Input.TextArea
                      {...field}
                      placeholder="Description (optional)"
                    />
                  </>
                )}
              />
            </div>
          </div>

          <button ref={submitRef} />
        </form>
      )}
      {isSentOTP && (
        <>
          <div>
            <Button
              icon={<IconArrowLeft />}
              onClick={() => {
                setIsSentOTP(false);
                setIdentity("");
              }}
              variant="text"
            />
          </div>
          <div className="flex justify-center w-full">
            <Input.OTP
              length={6}
              onChange={onVerify}
              disabled={createBankAccountMutation?.isPending}
            />
          </div>
          <br />

          {import.meta.env.VITE_ENV !== "production" && (
            <Button
              disabled={createBankAccountMutation.isPending}
              onClick={() => {
                onVerify("123456");
              }}
            >
              Use test OTP
            </Button>
          )}
        </>
      )}
    </Modal>
  );
};

export default AddBankAccountModal;
