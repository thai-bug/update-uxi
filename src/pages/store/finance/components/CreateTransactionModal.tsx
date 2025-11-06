import ErrorText from "@/components/helpers/ErrorText";
import { CurrentStoreState } from "@/services/store/store.state";
import { createTransaction } from "@/services/transaction/transaction.api";
import { emailRegex } from "@/utils/regex";
import { DeleteOutlined, PlusCircleOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import {
  Button,
  Divider,
  Input,
  InputNumber,
  message,
  Modal,
  QRCode,
  Select,
  Typography,
} from "antd";
import React, { FC, useCallback, useRef, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface CreateTransactionModalProps {
  open?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

const CreateTransactionModal: FC<CreateTransactionModalProps> = ({
  open,
  onClose,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const { control, watch, handleSubmit, reset } = useForm<any>({
    defaultValues: {
      currency: store?.currency,
    },
  });
  const [paymentInfo, setPaymentInfo] = useState<any>(null);

  const submitRef = useRef<HTMLButtonElement>(null);

  const values = watch();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
    rules: {
      validate: {
        required: (value) => {
          if (value?.length === 0) {
            return "Items at least 1";
          }
        },
      },
    },
  });

  const createTransactionMutation = useMutation({
    mutationFn: createTransaction,
    onSuccess(result) {
      message.success("Create transaction successfully");
      setPaymentInfo(result);
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Create transaction failed"
      );
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      const payload = {
        ...values,
        amount: values.amount * 100,
        discount: (values.discount || 0) * 100,
        items:
          values?.items?.map((item: any) => ({
            ...item,
            amount: item.amount * 100,
          })) || [],
        store: {
          name: store?.name,
        },
      };

      createTransactionMutation.mutate({
        data: payload,
        storeId: store?.id as string,
      });
    },

    [createTransactionMutation, store?.id, store?.name]
  );

  return (
    <Modal
      width={900}
      open={open}
      title="Create transaction"
      onOk={() => submitRef?.current?.click()}
      okText="Create"
      onCancel={() => {
        setPaymentInfo(null);
        onClose?.();
        reset();
      }}
      confirmLoading={createTransactionMutation.isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2 ">
          <div className="grid grid-cols-2 gap-2 place-items-start">
            <div className="grid gap-2 w-full">
              <div className="grid ">
                <Typography.Text strong>
                  First name<span className="text-red-500">*</span>
                </Typography.Text>
                <Controller
                  control={control}
                  name="metadata.payer.firstName"
                  rules={{
                    validate: (value) => {
                      if (!value) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Enter first name"
                        status={error && "error"}
                      />
                      <ErrorText message={error?.message} />
                    </>
                  )}
                />
              </div>

              <div className="grid">
                <Typography.Text strong>
                  Line<span className="text-red-500">*</span>
                </Typography.Text>
                <Controller
                  control={control}
                  name="metadata.payer.address.line"
                  rules={{
                    validate: (value) => {
                      if (!value) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Enter line"
                        status={error && "error"}
                      />
                      <ErrorText message={error?.message} />
                    </>
                  )}
                />
              </div>

              <div className="grid">
                <Typography.Text strong>
                  Street<span className="text-red-500">*</span>
                </Typography.Text>
                <Controller
                  control={control}
                  name="metadata.payer.address.street"
                  rules={{
                    validate: (value) => {
                      if (!value) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Enter street"
                        status={error && "error"}
                      />
                      <ErrorText message={error?.message} />
                    </>
                  )}
                />
              </div>

              <div className="grid">
                <Typography.Text strong>
                  City<span className="text-red-500">*</span>
                </Typography.Text>
                <Controller
                  control={control}
                  name="metadata.payer.address.city"
                  rules={{
                    validate: (value) => {
                      if (!value) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Enter city"
                        status={error && "error"}
                      />
                      <ErrorText message={error?.message} />
                    </>
                  )}
                />
              </div>

              <div className="grid">
                <Typography.Text strong>
                  Email<span className="text-red-500">*</span>
                </Typography.Text>
                <Controller
                  control={control}
                  name="metadata.payer.email"
                  rules={{
                    required: "This field is required",
                    pattern: {
                      value: emailRegex,
                      message: "Invalid email address",
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <>
                      <Input {...field} placeholder="Enter email" />
                      <ErrorText message={error?.message} />
                    </>
                  )}
                />
              </div>
            </div>

            <div className="grid gap-2 w-full">
              <div className="grid">
                <Typography.Text strong>
                  Last name<span className="text-red-500">*</span>
                </Typography.Text>
                <Controller
                  control={control}
                  name="metadata.payer.lastName"
                  rules={{
                    validate: (value) => {
                      if (!value) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Enter last name"
                        status={error && "error"}
                      />
                      <ErrorText message={error?.message} />
                    </>
                  )}
                />
              </div>

              <div className="grid">
                <Typography.Text strong>
                  State<span className="text-red-500">*</span>
                </Typography.Text>
                <Controller
                  control={control}
                  name="metadata.payer.address.state"
                  rules={{
                    validate: (value) => {
                      if (!value) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Enter state"
                        status={error && "error"}
                      />
                      <ErrorText message={error?.message} />
                    </>
                  )}
                />
              </div>

              <div className="grid">
                <Typography.Text strong>
                  Country<span className="text-red-500">*</span>
                </Typography.Text>
                <Controller
                  control={control}
                  name="metadata.payer.address.country"
                  rules={{
                    validate: (value) => {
                      if (!value) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Enter country"
                        status={error && "error"}
                      />
                      <ErrorText message={error?.message} />
                    </>
                  )}
                />
              </div>

              <div className="grid">
                <Typography.Text strong>
                  Postal<span className="text-red-500">*</span>
                </Typography.Text>
                <Controller
                  control={control}
                  name="metadata.payer.address.postalCode"
                  rules={{
                    validate: (value) => {
                      if (!value) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Enter post code"
                        status={error && "error"}
                      />
                      <ErrorText message={error?.message} />
                    </>
                  )}
                />
              </div>

              <div className="grid">
                <Typography.Text strong>Store Order ID</Typography.Text>
                <Controller
                  control={control}
                  name="partnerTransactionId"
                  render={({ field }) => (
                    <>
                      <Input {...field} placeholder="Enter store id" />
                    </>
                  )}
                />
              </div>
            </div>
          </div>

          <div>
            <Divider className="mt-1" />{" "}
            <div className="my-2">
              <Typography.Text strong>Items ({fields?.length})</Typography.Text>
            </div>
            <div className="max-h-[280px] overflow-y-auto">
              {fields?.map((item, index) => {
                return (
                  <div className="flex items-end gap-2 " key={index}>
                    <Button
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => remove(index)}
                      disabled={!fields?.length}
                    />
                    <div
                      key={item.id}
                      className="grid grid-cols-3 gap-2 place-items-start flex-1"
                    >
                      <div className="grid w-full">
                        <Typography.Text strong>
                          Name<span className="text-red-500">*</span>
                        </Typography.Text>
                        <Controller
                          control={control}
                          name={`items.${index}.name`}
                          rules={{
                            validate: (value) => {
                              if (!value) {
                                return "This field is required";
                              }
                            },
                          }}
                          render={({ field, fieldState: { error } }) => (
                            <>
                              <Input
                                {...field}
                                placeholder="Enter name"
                                status={error && "error"}
                              />
                              <ErrorText message={error?.message} />
                            </>
                          )}
                        />
                      </div>
                      <div className="grid w-full">
                        <Typography.Text strong>
                          Quantity<span className="text-red-500">*</span>
                        </Typography.Text>
                        <Controller
                          control={control}
                          defaultValue={1}
                          name={`items.${index}.quantity`}
                          rules={{
                            validate: (value) => {
                              if (!value) {
                                return "This field is required";
                              }
                            },
                          }}
                          render={({ field, fieldState: { error } }) => (
                            <>
                              <InputNumber
                                {...field}
                                className="w-full"
                                controls={false}
                                min={1}
                                placeholder="Enter quantity"
                                status={error && "error"}
                              />
                              <ErrorText message={error?.message} />
                            </>
                          )}
                        />
                      </div>
                      <div className="grid w-full">
                        <Typography.Text strong>Amount</Typography.Text>
                        <Controller
                          defaultValue={0}
                          control={control}
                          name={`items.${index}.amount`}
                          render={({ field }) => (
                            <InputNumber
                              {...field}
                              className="w-full"
                              controls={false}
                              min={0}
                              suffix={values.currency}
                            />
                          )}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <Button
            icon={<PlusCircleOutlined />}
            onClick={() => append({})}
            block
          >
            Add item
          </Button>

          <Divider className="my-1" />

          <div className="flex flex-col justify-end items-end w-1/4 gap-2">
            <div className="grid w-full">
              <Typography.Text strong>Currency</Typography.Text>
              <Controller
                control={control}
                name="currency"
                defaultValue={store?.setting?.currency || "AUD"}
                render={({ field }) => (
                  <Select
                    {...field}
                    placeholder="Select currency"
                    className="w-full"
                  >
                    <Select.Option value="AUD">AUD</Select.Option>
                    <Select.Option value="CAD">CAD</Select.Option>
                    <Select.Option value="EUR">EUR</Select.Option>
                    <Select.Option value="NZD">NZD</Select.Option>
                    <Select.Option value="USD">USD</Select.Option>
                  </Select>
                )}
              />
            </div>

            <div className="grid w-full">
              <Typography.Text strong>
                Amount<span className="text-red-500">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="amount"
                defaultValue={0}
                rules={{
                  validate: (value) => {
                    if (!value) {
                      return "This field is required";
                    }
                  },
                }}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <InputNumber
                      {...field}
                      controls={false}
                      className="w-full"
                      min={0}
                      placeholder="Enter amount"
                      suffix={values.currency}
                      status={error && "error"}
                    />

                    <ErrorText message={error?.message} />
                  </>
                )}
              />
            </div>
            <div className="grid w-full">
              <Typography.Text strong>Discount</Typography.Text>
              <Controller
                control={control}
                name="discount"
                defaultValue={0}
                render={({ field }) => (
                  <InputNumber
                    {...field}
                    controls={false}
                    className="w-full"
                    min={0}
                    placeholder="Enter discount"
                    suffix={values.currency}
                  />
                )}
              />
            </div>
          </div>
        </div>

        <button ref={submitRef} type="submit" hidden />
      </form>

      {!!paymentInfo && (
        <>
          <Divider className="my-1" />
          <Typography.Title level={4}>Payment info</Typography.Title>
          <div className="grid gap-2">
            <div className="flex flex-col">
              <Typography.Text strong>Payment link</Typography.Text>
              <Typography.Link
                href={paymentInfo?.paymentUrl}
                copyable
                target="_blank"
              >
                {paymentInfo?.paymentUrl}
              </Typography.Link>
            </div>

            <div className="flex flex-col">
              <Typography.Text strong>QR</Typography.Text>
              <QRCode value={paymentInfo?.paymentUrl} />
            </div>
          </div>
        </>
      )}
    </Modal>
  );
};

export default CreateTransactionModal;
