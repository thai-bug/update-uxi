import ErrorText from "@/components/helpers/ErrorText";
import {
  // useGetAddressesQuery,
  useGetSettingValueByKeyQuery,
} from "@/hooks/setting";
import { createShippingZone } from "@/services/shipping/shipping.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { InfoCircleOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import {
  Alert,
  Input,
  // InputNumber,
  message,
  Modal,
  ModalProps,
  Select,
  Tooltip,
  Typography,
} from "antd";

import { FC, useCallback, useEffect, useMemo, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";
// import { useDebounceCallback } from "usehooks-ts";

interface AddShippingZoneModalProps extends ModalProps {
  onClose?: () => void;
  onSuccess?: () => void;
}

const AddShippingZoneModal: FC<AddShippingZoneModalProps> = ({
  open,
  onSuccess,
  onClose,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    setValue,
  } = useForm();
  const watchedValues = watch();

  const submitRef = useRef<HTMLButtonElement>(null);

  const { data: shippingZoneCountries } = useGetSettingValueByKeyQuery(
    "shipping.zone.shippingZoneCountries",
    {
      refetchOnWindowFocus: false,
    }
  );

  const { data: availableLocalCountries } = useGetSettingValueByKeyQuery(
    "shipping.zone.availableLocalCountries",
    {
      refetchOnWindowFocus: false,
    }
  );

  const { data: VNOrderAddress } = useGetSettingValueByKeyQuery(
    "retail.address.internationalVNOrder",
    {
      refetchOnWindowFocus: false,
      enabled:
        watchedValues?.fromCountry === "VN" &&
        watchedValues?.type === "INTERNATIONAL",
    }
  );

  // const [searchAddresses, setSearchAddresses] = useState<string>();

  // const searchAddressesCallback = useDebounceCallback(setSearchAddresses, 800);

  // const { data: addresses } = useGetAddressesQuery(
  //   {
  //     address: searchAddresses,
  //     country: watchedValues?.country,
  //   },
  //   {
  //     enabled: !!searchAddresses && !!watchedValues?.country,
  //     refetchOnWindowFocus: false,
  //   }
  // );

  const shippingZoneTypes = useMemo(() => {
    const init = [
      { value: "LOCAL", label: "Local" },
      { value: "INTERNATIONAL", label: "International" },
    ];

    if (!(availableLocalCountries || []).includes(store?.setting?.country)) {
      return init.filter((item) => item.value !== "LOCAL");
    }

    return init;
  }, [availableLocalCountries, store?.setting?.country]);

  const createShippingZoneMutation = useMutation({
    mutationKey: ["createShippingZone"],
    mutationFn: createShippingZone,
    onSuccess() {
      message.success("Create shipping zone successfully");
      reset();
      onSuccess?.();
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Create shipping zone failed"
      );
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      switch (values.type) {
        case "LOCAL":
          values.fromCountry = null;
          break;
      }

      createShippingZoneMutation.mutate({
        payload: { ...values },
        options: {
          storeId: store?.id,
        },
      });
    },
    [createShippingZoneMutation, store?.id]
  );

  const renderInternationalOrderInstructionAddress = useCallback(() => {
    if (!watchedValues?.fromCountry) {
      return <></>;
    }

    switch (watchedValues?.fromCountry) {
      case "VN":
        return (
          <Alert
            type="info"
            description={
              <div className="grid gap-1">
                <Typography.Text className="text-gray-400">
                  We will receive packages and send them from the following
                  address:
                </Typography.Text>
                <div className="flex gap-1">
                  <Typography.Text strong>Address:</Typography.Text>
                  <Typography.Text copyable>
                    {VNOrderAddress?.address}
                  </Typography.Text>
                </div>{" "}
                <div className="flex gap-1">
                  <Typography.Text strong>Ward:</Typography.Text>
                  <Typography.Text copyable>
                    {VNOrderAddress?.wardName}
                  </Typography.Text>
                </div>
                <div className="flex gap-1">
                  <Typography.Text strong>District:</Typography.Text>
                  <Typography.Text copyable>
                    {VNOrderAddress?.districtName}
                  </Typography.Text>
                </div>
                <div className="flex gap-1">
                  <Typography.Text strong>City:</Typography.Text>
                  <Typography.Text copyable>
                    {VNOrderAddress?.city}
                  </Typography.Text>
                </div>
              </div>
            }
          />
        );
        break;

      default:
    }
  }, [
    VNOrderAddress?.address,
    VNOrderAddress?.city,
    VNOrderAddress?.districtName,
    VNOrderAddress?.wardName,
    watchedValues?.fromCountry,
  ]);

  useEffect(() => {
    if (!store?.setting?.country) {
      return;
    }

    setValue("fromCountry", store?.setting?.country);
  }, [setValue, store?.setting?.country]);

  return (
    <Modal
      title="Add shipping zone"
      open={open}
      okText="Save"
      onCancel={onClose}
      onOk={() => submitRef.current?.click()}
      confirmLoading={createShippingZoneMutation.isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          <div className="flex flex-col gap-1">
            <Typography.Text strong>Name:</Typography.Text>
            <Controller
              control={control}
              name="name"
              rules={{
                required: "This field is required",
              }}
              render={({ field }) => (
                <>
                  <Input
                    {...field}
                    placeholder="Shipping zone name"
                    status={errors?.name && "error"}
                  />
                  <ErrorText>{errors?.name?.message?.toString()}</ErrorText>
                </>
              )}
            />
          </div>

          <div className="flex flex-col gap-1">
            <Typography.Text strong>Type:</Typography.Text>
            <Controller
              control={control}
              name="type"
              rules={{
                required: "This field is required",
              }}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    placeholder="Shipping zone type"
                    options={shippingZoneTypes}
                    status={errors?.type && "error"}
                  />
                  <ErrorText>{errors?.type?.message?.toString()}</ErrorText>
                </>
              )}
            />
          </div>

          {!!watchedValues?.type && (
            <>
              {watchedValues?.type === "INTERNATIONAL" && (
                <>
                  <div className="flex flex-col gap-1">
                    <Typography.Text strong>From country:</Typography.Text>
                    <Controller
                      control={control}
                      name="fromCountry"
                      rules={{
                        required: "This field is required",
                      }}
                      render={({ field }) => (
                        <>
                          <Select
                            {...field}
                            disabled
                            placeholder="From country"
                            options={shippingZoneCountries?.map(
                              (item: any) => ({
                                value: item.iso,
                                label: item.name,
                              })
                            )}
                            suffixIcon={
                              <Tooltip title="Info country will send product to local country">
                                <InfoCircleOutlined />
                              </Tooltip>
                            }
                            status={errors?.country && "error"}
                          />

                          <ErrorText>
                            {errors?.country?.message?.toString()}
                          </ErrorText>
                        </>
                      )}
                    />
                  </div>

                  {renderInternationalOrderInstructionAddress()}

                  <div className="flex flex-col gap-1">
                    <Typography.Text strong>Local country:</Typography.Text>
                    <Controller
                      control={control}
                      name="country"
                      rules={{
                        required: "This field is required",
                      }}
                      render={({ field }) => (
                        <>
                          <Select
                            {...field}
                            placeholder="Shipping zone country"
                            options={shippingZoneCountries?.map(
                              (item: any) => ({
                                value: item.iso,
                                label: item.name,
                              })
                            )}
                            showSearch
                            filterOption={(input, option) =>
                              (option?.label ?? "")
                                ?.toLowerCase()
                                ?.includes(input?.toLowerCase())
                            }
                            status={errors?.country && "error"}
                          />

                          <ErrorText>
                            {errors?.country?.message?.toString()}
                          </ErrorText>
                        </>
                      )}
                    />
                  </div>
                </>
              )}

              {/* {["AU", "US"].includes(watchedValues?.country) && (
                <div className="flex flex-col gap-1">
                  <Typography.Text strong>State:</Typography.Text>
                  <Controller
                    control={control}
                    name="state"
                    rules={{
                      required: "This field is required",
                    }}
                    render={({ field }) => (
                      <>
                        <Input
                          {...field}
                          placeholder="Shipping zone state"
                          status={errors?.state && "error"}
                        />

                        <ErrorText>
                          {errors?.suburb?.message?.toString()}
                        </ErrorText>
                      </>
                    )}
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                <Typography.Text strong>Suburb:</Typography.Text>
                <Controller
                  control={control}
                  name="suburb"
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Shipping zone suburb"
                        status={errors?.suburb && "error"}
                      />

                      <ErrorText>
                        {errors?.suburb?.message?.toString()}
                      </ErrorText>
                    </>
                  )}
                />
              </div>

              <div className="flex flex-col gap-1">
                <Typography.Text strong>Postal code:</Typography.Text>
                <Controller
                  control={control}
                  name="postalCode"
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Shipping zone postal code"
                        status={errors?.country && "error"}
                      />

                      <ErrorText>
                        {errors?.country?.message?.toString()}
                      </ErrorText>
                    </>
                  )}
                />
              </div> */}
            </>
          )}

          <div className="flex flex-col gap-1">
            <Typography.Text strong>Description:</Typography.Text>
            <Controller
              control={control}
              name="description"
              render={({ field }) => (
                <Input.TextArea
                  {...field}
                  placeholder="Shipping zone description"
                />
              )}
            />
          </div>
        </div>
        <button ref={submitRef} type="submit" hidden />
      </form>
    </Modal>
  );
};

export default AddShippingZoneModal;
