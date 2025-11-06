import ErrorText from "@/components/helpers/ErrorText";
import {
  useGetCountriesQuery,
  useGetSettingValueByKeyQuery,
} from "@/hooks/setting";
import { createShippingRate } from "@/services/shipping/shipping.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { MERCHANT_STATUS } from "@/utils/enums";
import { convertNumberWithCommas } from "@/utils/string";
import { useMutation } from "@tanstack/react-query";
import {
  Button,
  Input,
  InputNumber,
  message,
  Modal,
  ModalProps,
  Radio,
  Select,
  Typography,
} from "antd";
import convert from "convert-units";
import { get, max } from "lodash";
import { FC, useCallback, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface AddShippingRateModalProps extends ModalProps {
  shippingZone: any;
  onClose?: () => void;
  onSuccess?: () => void;
}

const AddShippingRateModal: FC<AddShippingRateModalProps> = ({
  open,
  shippingZone,
  onClose,
  onSuccess,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm();

  const watchedValues = watch();

  const [isAddConditionPrice, setIsAddConditionPrice] =
    useState<boolean>(false);
  const [isDisabledShippingDays, setIsDisabledShippingDays] =
    useState<boolean>(false);

  const submitRef = useRef<HTMLButtonElement>(null);

  const { data: defaultShippingRates } = useGetSettingValueByKeyQuery(
    "shipping.rate.defaultShippingRates",
    {
      refetchOnWindowFocus: false,
    }
  );

  const { data: countries } = useGetCountriesQuery({
    refetchOnWindowFocus: false,
  });

  const selectedCountry = useMemo(() => {
    if (shippingZone?.type === "LOCAL") {
      return countries?.find(
        (item: any) => item?.iso === store?.setting?.country
      );
    }

    return countries
      ?.filter((item: any) => item?.statusId === MERCHANT_STATUS.ACTIVE)
      ?.find((item: any) => item?.iso === shippingZone?.country);
  }, [
    countries,
    shippingZone?.country,
    shippingZone?.type,
    store?.setting?.country,
  ]);

  const enabledDefaultShippingRates = useMemo(() => {
    return defaultShippingRates?.filter(
      (item: { enabled: boolean }) => item?.enabled
    );
  }, [defaultShippingRates]);

  const rateTypes = useMemo(() => {
    let inits = [
      {
        value: "FLAT",
        label: "Flat rate",
      },
      {
        value: "COURIER_APP",
        label: "Courier or app rate",
      },
    ];

    if (shippingZone?.type === "INTERNATIONAL") {
      inits = inits?.filter((item) => item?.value === "COURIER_APP");
    }

    return inits;
  }, [shippingZone?.type]);

  const createShippingRateMutation = useMutation({
    mutationKey: ["create-shipping-rate"],
    mutationFn: createShippingRate,
    onSuccess: () => {
      onSuccess?.();
      reset();
      message.success("Create shipping rate successfully");
    },
    onError: (error: any) => {
      message.error(
        error?.response?.data?.message || "Create shipping rate failed"
      );
    },
  });

  const renderType = useCallback(() => {
    switch (watchedValues?.type) {
      case "FLAT":
        return (
          <>
            <div className="flex flex-col gap-1">
              <Typography.Text strong>Shipping rate:</Typography.Text>
              <Controller
                name="shippingType"
                control={control}
                rules={{
                  required: "This field is required",
                }}
                render={({ field }) => (
                  <>
                    <Select
                      {...field}
                      placeholder="Type of shipping"
                      options={enabledDefaultShippingRates?.map(
                        (item: any) => ({
                          ...item,
                          value: item.code,
                          label: `${item?.name}${
                            item?.description ? ` (${item?.description})` : ""
                          }`,
                        })
                      )}
                      onChange={(value, options: any) => {
                        field.onChange(value);
                        setValue("description", options?.description);
                        if (options?.value === "CUSTOM") {
                          setValue("name", null);
                        } else {
                          setValue("name", options?.name);
                          setIsDisabledShippingDays(true);
                        }
                        setValue("minExpectedDays", options?.minExpectedDays);
                        setValue("maxExpectedDays", options?.maxExpectedDays);
                      }}
                      status={errors?.shippingType && "error"}
                    />
                    <ErrorText
                      message={errors?.shippingType?.message?.toString()}
                    />
                  </>
                )}
              />
            </div>
            {watchedValues?.shippingType === "CUSTOM" && (
              <>
                <div className="flex flex-col gap-1">
                  <Typography.Text strong>Name:</Typography.Text>
                  <Controller
                    name="name"
                    control={control}
                    rules={{
                      required: "This field is required",
                    }}
                    render={({ field }) => (
                      <>
                        <Input.TextArea
                          {...field}
                          placeholder="Name of shipping rate"
                          status={errors?.name && "error"}
                        />
                        <ErrorText
                          message={errors?.name?.message?.toString()}
                        />
                      </>
                    )}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <Typography.Text strong>Description:</Typography.Text>
                  <Controller
                    name="description"
                    control={control}
                    render={({ field }) => (
                      <>
                        <Input.TextArea
                          {...field}
                          placeholder="Description of shipping rate"
                        />
                      </>
                    )}
                  />
                </div>
              </>
            )}
            <div className="flex flex-col gap-1">
              <Typography.Text strong>Price:</Typography.Text>
              <Controller
                name="price"
                control={control}
                render={({ field }) => (
                  <>
                    <InputNumber
                      controls={false}
                      {...field}
                      formatter={(value) =>
                        `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                      }
                      parser={(value) =>
                        value?.replace(/\$\s?|(,*)/g, "") as unknown as number
                      }
                      className="w-full"
                      min={0}
                      placeholder="Price of shipping rate"
                      prefix={selectedCountry?.currency}
                    />
                  </>
                )}
              />
            </div>

            <div>
              <Button
                className="!px-0"
                size="middle"
                type="link"
                onClick={() => setIsAddConditionPrice((prev) => !prev)}
              >
                {isAddConditionPrice
                  ? "Remove conditional price"
                  : "Add conditional price"}
              </Button>
            </div>

            {isAddConditionPrice && (
              <>
                <Controller
                  name="conditionType"
                  control={control}
                  render={({ field }) => (
                    <>
                      <Radio.Group
                        className="flex flex-col gap-2"
                        {...field}
                        options={[
                          {
                            label: "Base on item weight",
                            value: "ITEM_WEIGHT",
                          },
                          {
                            label: "Base on item price",
                            value: "ITEM_PRICE",
                          },
                        ]}
                      />
                    </>
                  )}
                />

                <div className="flex gap-2">
                  <div className="flex flex-col gap-1 w-1/2">
                    <Typography.Text strong>Minimum:</Typography.Text>
                    <Controller
                      name="minCondition"
                      control={control}
                      rules={{
                        required: "This field is required",
                      }}
                      render={({ field }) => (
                        <>
                          <InputNumber
                            {...field}
                            disabled={!watchedValues?.conditionType}
                            className="w-full"
                            controls={false}
                            min={0}
                            placeholder="Minimum"
                            suffix={
                              watchedValues?.conditionType === "ITEM_WEIGHT" &&
                              "kg"
                            }
                            prefix={
                              watchedValues?.conditionType === "ITEM_PRICE" &&
                              selectedCountry?.currency
                            }
                            status={get(errors, "minCondition") && "error"}
                          />

                          <ErrorText
                            message={get(
                              errors,
                              "minCondition"
                            )?.message?.toString()}
                          />
                        </>
                      )}
                    />
                  </div>

                  <div className="flex flex-col gap-1 w-1/2">
                    <Typography.Text strong>Maximum:</Typography.Text>
                    <Controller
                      name="maxCondition"
                      control={control}
                      render={({ field }) => (
                        <>
                          <InputNumber
                            {...field}
                            disabled={!watchedValues?.conditionType}
                            className="w-full"
                            controls={false}
                            min={0}
                            placeholder="To limit"
                            suffix={
                              watchedValues?.conditionType === "ITEM_WEIGHT" &&
                              "kg"
                            }
                            prefix={
                              watchedValues?.conditionType === "ITEM_PRICE" &&
                              selectedCountry?.currency
                            }
                          />
                        </>
                      )}
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <Typography.Text strong>Shipping days</Typography.Text>
              <div className="flex flex-col md:flex-row gap-2">
                <Controller
                  name="minExpectedDays"
                  control={control}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <div className="w-full">
                      <InputNumber
                        {...field}
                        controls={false}
                        disabled={isDisabledShippingDays}
                        placeholder="Min shipping days"
                        className="w-full"
                        min={1}
                        status={errors?.minExpectedDays && "error"}
                      />
                      <ErrorText
                        message={errors?.minExpectedDays?.message?.toString()}
                      />
                    </div>
                  )}
                />

                <Controller
                  name="maxExpectedDays"
                  control={control}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <div className="w-full">
                      <InputNumber
                        {...field}
                        disabled={isDisabledShippingDays}
                        controls={false}
                        placeholder="Max shipping days"
                        className="w-full"
                        min={2}
                        status={errors?.maxExpectedDays && "error"}
                      />
                      <ErrorText
                        message={errors?.maxExpectedDays?.message?.toString()}
                      />
                    </div>
                  )}
                />
              </div>
            </div>
          </>
        );

      case "COURIER_APP":
        return (
          <>
            <div className="flex flex-col gap-1">
              <Typography.Text strong>Name:</Typography.Text>
              <Controller
                name="name"
                control={control}
                rules={{
                  required: "This field is required",
                }}
                render={({ field }) => (
                  <>
                    <Input
                      {...field}
                      placeholder="Name of shipping"
                      status={errors?.name && "error"}
                    />
                    <ErrorText message={errors?.name?.message?.toString()} />
                  </>
                )}
              />
            </div>

            <div className="flex flex-col gap-1">
              <Typography.Text strong>Provider:</Typography.Text>
              <Controller
                name="shippingProvider"
                control={control}
                rules={{
                  required: "This field is required",
                }}
                render={({ field }) => (
                  <>
                    <Select
                      {...field}
                      placeholder="Provider of shipping"
                      options={[
                        {
                          value: "easy-ship",
                          label: "Monmi courier",
                        },
                      ]}
                      status={errors?.shippingProvider && "error"}
                    />
                    <ErrorText
                      message={errors?.shippingProvider?.message?.toString()}
                    />
                    {shippingZone?.type === "LOCAL" && (
                      <>
                        <Typography.Text className="text-sm text-gray-500">
                          Rates shown at checkout are based on your customer’s
                          address and the order’s weight and dimensions
                        </Typography.Text>
                      </>
                    )}
                  </>
                )}
              />
            </div>

            {shippingZone?.type === "INTERNATIONAL" && (
              <>
                <div>
                  <Button
                    className="!px-0"
                    size="middle"
                    type="link"
                    onClick={() => setIsAddConditionPrice((prev) => !prev)}
                  >
                    {isAddConditionPrice
                      ? "Remove conditional price"
                      : "Add conditional price"}
                  </Button>
                </div>

                {isAddConditionPrice && (
                  <>
                    <Controller
                      name="conditionType"
                      control={control}
                      defaultValue={"ITEM_PRICE"}
                      render={({ field }) => (
                        <>
                          <Radio.Group
                            {...field}
                            className="flex flex-col gap-2"
                            options={[
                              {
                                label: "Base on item price",
                                value: "ITEM_PRICE",
                              },
                            ]}
                          />
                        </>
                      )}
                    />

                    <div className="flex flex-col gap-1">
                      <Typography.Text strong>Minimum:</Typography.Text>
                      <Controller
                        name="minCondition"
                        control={control}
                        rules={{
                          required: "This field is required",
                        }}
                        render={({ field }) => (
                          <>
                            <InputNumber
                              {...field}
                              className="w-full"
                              controls={false}
                              min={0}
                              placeholder="Minimum"
                              prefix={selectedCountry?.currency}
                              status={get(errors, "minCondition") && "error"}
                            />

                            <ErrorText
                              message={get(
                                errors,
                                "minCondition"
                              )?.message?.toString()}
                            />
                          </>
                        )}
                      />
                    </div>
                  </>
                )}

                <div className="flex flex-col md:flex-row gap-2">
                  <Controller
                    name="minExpectedDays"
                    control={control}
                    rules={{
                      required: "This field is required",
                    }}
                    render={({ field }) => (
                      <div className="w-full">
                        <InputNumber
                          {...field}
                          controls={false}
                          placeholder="Min shipping days"
                          className="w-full"
                          min={5}
                          status={errors?.minExpectedDays && "error"}
                        />
                        <ErrorText
                          message={errors?.minExpectedDays?.message?.toString()}
                        />
                      </div>
                    )}
                  />

                  <Controller
                    name="maxExpectedDays"
                    control={control}
                    rules={{
                      required: "This field is required",
                    }}
                    render={({ field }) => (
                      <div className="w-full">
                        <InputNumber
                          {...field}
                          controls={false}
                          placeholder="Max shipping days"
                          className="w-full"
                          min={5}
                          status={errors?.maxExpectedDays && "error"}
                        />
                        <ErrorText
                          message={errors?.maxExpectedDays?.message?.toString()}
                        />
                      </div>
                    )}
                  />
                </div>
              </>
            )}

            <div className="flex flex-col gap-1">
              <Typography.Text strong>Description:</Typography.Text>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <>
                    <Input.TextArea
                      {...field}
                      placeholder="Description of rate"
                    />
                  </>
                )}
              />
            </div>
          </>
        );

        break;
    }
  }, [
    control,
    enabledDefaultShippingRates,
    errors,
    isAddConditionPrice,
    selectedCountry?.currency,
    setValue,
    shippingZone?.type,
    watchedValues?.conditionType,
    watchedValues?.shippingType,
    watchedValues?.type,
  ]);

  const onSubmit = useCallback(
    (values: any) => {
      let minCondition = get(values, "minCondition", 0);
      let maxCondition = get(values, "maxCondition", 0);

      if (isAddConditionPrice) {
        switch (values?.conditionType) {
          case "ITEM_WEIGHT":
            minCondition = convert(minCondition || 0)
              .from("kg")
              .to("g");

            maxCondition = convert(maxCondition || 0)
              .from("kg")
              .to("g");

            break;

          case "ITEM_PRICE": {
            minCondition = max([minCondition, 0]) * 100;

            maxCondition = max([maxCondition, 0]) * 100;

            break;
          }
        }
      } else {
        values.conditionType = null;
        minCondition = null;
        maxCondition = null;
      }

      const requestBody = {
        ...values,
        minCondition,
        maxCondition,
        shippingZoneId: shippingZone?.id,
        price: max([values?.price, 0]) * 100,
      };

      createShippingRateMutation.mutate({
        payload: requestBody,
        options: {
          storeId: store?.id,
        },
      });
    },
    [
      createShippingRateMutation,
      isAddConditionPrice,
      shippingZone?.id,
      store?.id,
    ]
  );

  return (
    <Modal
      title="Add shipping rate"
      open={open}
      onCancel={onClose}
      okText="Save"
      onOk={() => submitRef?.current?.click()}
      confirmLoading={createShippingRateMutation.isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          <div className="flex flex-col gap-1">
            <Typography.Text strong>Rate type:</Typography.Text>
            <Controller
              name="type"
              control={control}
              rules={{
                required: "This field is required",
              }}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    placeholder="Type of rate"
                    options={rateTypes}
                    status={errors?.type && "error"}
                  />
                  <ErrorText message={errors?.type?.message?.toString()} />
                </>
              )}
            />
          </div>

          {renderType()}
        </div>

        <button hidden ref={submitRef} />
      </form>

      <br />

      {!!watchedValues?.shippingType && (
        <div className="grid gap-1">
          <Typography.Text>Checkout preview</Typography.Text>
          <div className="rounded-lg bg-gray-100 p-2 flex justify-center">
            <div className="rounded-lg bg-white border-[1px] p2 w-80 border-gray-200 p-4">
              <div className="flex justify-between items-start">
                <div className="grid gap-1">
                  <Typography.Text strong>
                    {enabledDefaultShippingRates?.find(
                      (item: any) => item?.code === watchedValues?.shippingType
                    )?.name || watchedValues?.shippingType}
                  </Typography.Text>
                  <Typography.Text>
                    {watchedValues?.description}
                  </Typography.Text>
                </div>

                <div>
                  {watchedValues?.price && (
                    <Typography.Text strong>
                      {watchedValues?.price
                        ? `${
                            selectedCountry?.currency
                          } ${convertNumberWithCommas(watchedValues?.price)}`
                        : "Free"}
                    </Typography.Text>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default AddShippingRateModal;
