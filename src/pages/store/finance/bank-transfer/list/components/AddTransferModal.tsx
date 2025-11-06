import { createTransfer } from "@/services/store/store.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { emailRegex } from "@/utils/regex";
// import { emailRegex } from "@/utils/string";
import { useMutation } from "@tanstack/react-query";
import { Input, message, Modal, Select, Typography } from "antd";
import React, { FC, useCallback, useMemo, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface AddTransferModalProps {
  open?: boolean;
  onSuccess?: () => void;
  onClose?: () => void;
}

const AddTransferModal: FC<AddTransferModalProps> = ({
  open,
  onSuccess,
  onClose,
}) => {
  const currentStore = useRecoilValue(CurrentStoreState);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<any>();

  const submitRef = useRef<HTMLButtonElement>(null);

  const errorsValue: any = useMemo(() => errors, [errors]);

  const createTransferMutation = useMutation({
    mutationFn: createTransfer,
    onSuccess() {
      reset();
      message.success("Create customer transfer successfully");
      onSuccess?.();
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Create customer transfer failed"
      );
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      const payload = {
        ...values,
        storeId: currentStore?.id as string,
      };

      createTransferMutation.mutate({
        data: payload,
        storeId: currentStore?.id as string,
      });
    },

    [createTransferMutation, currentStore?.id]
  );

  return (
    <Modal
      open={open}
      title="Create customer transfer"
      onOk={() => submitRef?.current?.click()}
      okText="Create"
      onCancel={() => {
        onClose?.();
        reset();
      }}
      confirmLoading={createTransferMutation.isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2 ">
          <div className="grid grid-cols-2place-items-start">
            <div className="grid gap-2 w-full">
              <div className="grid ">
                <Typography.Text strong>First name</Typography.Text>
                <Controller
                  control={control}
                  name="firstName"
                  rules={{
                    validate: (value) => {
                      if (!value) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Enter first name"
                        status={errorsValue?.firstName ? "error" : ""}
                      />
                      {errorsValue?.firstName && (
                        <span className="text-[10px] text-red-500">
                          {errorsValue?.firstName?.message}
                        </span>
                      )}
                    </>
                  )}
                />
              </div>

              <div className="grid">
                <Typography.Text strong>Last name</Typography.Text>
                <Controller
                  control={control}
                  name="lastName"
                  rules={{
                    validate: (value) => {
                      if (!value) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Enter last name"
                        status={errorsValue?.lastName ? "error" : ""}
                      />
                      {errorsValue?.lastName && (
                        <span className="text-[10px] text-red-500">
                          {errorsValue?.lastName?.message}
                        </span>
                      )}
                    </>
                  )}
                />
              </div>

              <div className="grid ">
                <Typography.Text strong>Phone number</Typography.Text>
                <Controller
                  control={control}
                  name="phoneNumber"
                  rules={{
                    validate: (value, record) => {
                      if (!value && !record.email) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Enter phone number"
                        status={errorsValue?.phoneNumber ? "error" : ""}
                      />
                      {errorsValue?.phoneNumber && (
                        <span className="text-[10px] text-red-500">
                          {errorsValue?.phoneNumber?.message}
                        </span>
                      )}
                    </>
                  )}
                />
              </div>
              <div className="grid gap-2 w-full">
                <div className="grid ">
                  <Typography.Text strong>Email</Typography.Text>
                  <Controller
                    control={control}
                    name="email"
                    rules={{
                      validate: (value, record) => {
                        if (!value && !record?.phoneNumber) {
                          return "This field is required";
                        }
                        if (!!value && !emailRegex.test(value)) {
                          return "Invalid email";
                        }
                      },
                    }}
                    render={({ field }) => (
                      <>
                        <Input
                          {...field}
                          placeholder="Enter email"
                          status={errorsValue?.email ? "error" : ""}
                        />
                        {errorsValue?.email && (
                          <span className="text-[10px] text-red-500">
                            {errorsValue?.email?.message}
                          </span>
                        )}
                      </>
                    )}
                  />
                </div>
              </div>

              <div className="grid">
                <Typography.Text strong>Country</Typography.Text>
                <Controller
                  control={control}
                  name="country"
                  defaultValue={"EU"}
                  rules={{
                    validate: (value) => {
                      if (!value) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field }) => (
                    <>
                      <Select
                        {...field}
                        placeholder="Enter country"
                        status={errorsValue?.address?.country ? "error" : ""}
                        options={[
                          {
                            label: "Europe",
                            value: "EU",
                          },
                          {
                            label: "United States",
                            value: "US",
                          },
                          {
                            label: "United Kingdom",
                            value: "GB",
                          },
                        ]}
                      />
                      {errorsValue?.address?.country && (
                        <span className="text-[10px] text-red-500">
                          {errorsValue?.address?.country?.message}
                        </span>
                      )}
                    </>
                  )}
                />
              </div>

              <div className="grid ">
                <Typography.Text strong>Currency</Typography.Text>
                <Controller
                  control={control}
                  name="currency"
                  defaultValue={"EUR"}
                  render={({ field }) => (
                    <Select
                      {...field}
                      placeholder="Select currency"
                      className="w-full"
                    >
                      <Select.Option value="EUR">EUR</Select.Option>
                      <Select.Option value="USD">USD</Select.Option>
                      <Select.Option value="GBP">GBP</Select.Option>
                    </Select>
                  )}
                />
              </div>
            </div>
          </div>
        </div>

        <button ref={submitRef} type="submit" hidden />
      </form>
    </Modal>
  );
};

export default AddTransferModal;
