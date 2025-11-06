import ErrorText from "@/components/helpers/ErrorText";
import { useGetAddressesQuery } from "@/hooks/setting";
import { ORDER_TYPE } from "@/services/order/order.enum";
import { CurrentStoreState } from "@/services/store/store.state";
import { Input, Select, Typography } from "antd";
import { get } from "lodash";
import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";

const RestaurantOrderGeneralInfo = () => {
  const store = useRecoilValue(CurrentStoreState);
  const {
    control,
    formState: { errors },
    watch,
    setValue,
  } = useFormContext<any>();

  const watchedValues = watch();

  const [searchAddress, setSearchAddress] = useState("");
  const searchAddressCallback = useDebounceCallback(setSearchAddress, 800);

  const { data: addresses } = useGetAddressesQuery(
    {
      address: searchAddress,
      country: "AU",
    },
    {
      refetchOnWindowFocus: false,
      enabled:
        !!store?.id && !!searchAddress && watchedValues?.type === "DELIVERY",
    }
  );

  return (
    <div className="grid md:grid-cols-2 gap-4 items-stretch">
      <div className="grid w-full h-full">
        <Typography.Text strong>
          Order type<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          control={control}
          name="type"
          rules={{
            validate: (e) => {
              if (!e) {
                return "This field is required";
              }
            },
          }}
          render={({ field }) => (
            <>
              <Select
                {...field}
                className="w-full"
                placeholder="Select order type"
                options={[
                  { label: "Delivery", value: ORDER_TYPE.DELIVERY },
                  { label: "Pickup", value: ORDER_TYPE.PICK_UP },
                ]}
              />
              <ErrorText message={errors?.type?.message as string} />
            </>
          )}
        />
      </div>

      <div className="grid col-start-1 h-full">
        <Typography.Text strong>
          Customer name<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          control={control}
          name="buyer.name"
          rules={{
            validate: (e) => {
              if (!e) {
                return "This field is required";
              }
            },
          }}
          render={({ field }) => (
            <>
              <Input
                {...field}
                className="w-full"
                placeholder="Enter customer name"
              />
              <ErrorText message={errors?.customerName?.message as string} />
            </>
          )}
        />
      </div>

      <div className="grid h-full">
        <Typography.Text strong>
          Customer phone<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          control={control}
          name="buyer.phoneNumber"
          rules={{
            validate: (e) => {
              if (!e) {
                return "This field is required";
              }
            },
          }}
          render={({ field }) => (
            <>
              <Input
                {...field}
                prefix={`+61`}
                className="w-full"
                placeholder="Enter customer phone"
              />
              <ErrorText message={errors?.phoneNumber?.message as string} />
            </>
          )}
        />
      </div>

      {watchedValues?.type === "DELIVERY" && (
        <div className="grid gap-2">
          <div className="grid gap-1">
            <Typography.Text strong>
              Address<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="delivery.address.placeId"
              rules={{
                validate: (e) => {
                  if (!e) {
                    return "This field is required";
                  }
                },
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Select
                    {...field}
                    className="w-full"
                    placeholder="Select delivery address"
                    showSearch
                    onSearch={searchAddressCallback}
                    filterOption={false}
                    options={addresses?.map((address: any) => ({
                      label: address.description,
                      value: address.place_id,
                      data: address,
                    }))}
                    onChange={(e, options: any) => {
                      field.onChange(e);
                      setValue(
                        "delivery.address.address",
                        options?.data?.description
                      );
                    }}
                  />
                  <ErrorText
                    message={
                      get(
                        error,
                        "delivery.address.placeId.message",
                        ""
                      ) as string
                    }
                  />
                </>
              )}
            />
          </div>
          <div className=" grid gap-1">
            <Typography.Text strong>Duration:</Typography.Text>{" "}
            {watchedValues?.delivery?.duration} min(s)
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantOrderGeneralInfo;
