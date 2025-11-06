import ErrorText from "@/components/helpers/ErrorText";
import { useGetAddressesQuery } from "@/hooks/setting";
import { CurrentStoreState } from "@/services/store/store.state";
import { Card, Input, Select, Typography } from "antd";
import { useEffect, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";

const RestaurantOrderDeliveryInfo = () => {
  const store = useRecoilValue(CurrentStoreState);
  const {
    control,
    setValue,
    watch,
    formState: { errors },
  }: any = useFormContext();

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
      enabled: !!store?.id && !!searchAddress,
    }
  );

  useEffect(() => {
    setValue("delivery.provider", "UBER");
    return () => {
      setValue("delivery", null);
    };
  }, [setValue]);

  return (
    <Card title="Delivery">
      <div className="grid md:grid-cols-2 gap-4 items-stretch">
        <div className="grid w-full h-full">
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
            render={({ field }) => (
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
                  message={errors?.delivery?.placeId?.message as string}
                />
              </>
            )}
          />
        </div>

        <div className="col-start-1 grid w-full h-full">
          <Typography.Text strong>
            Receiver name<span className="text-red-500">*</span>
          </Typography.Text>
          <Controller
            control={control}
            name="delivery.name"
            rules={{
              validate: (e, record) => {
                if (!e && !record?.customerName) {
                  return "This field is required";
                }
              },
            }}
            render={({ field }) => (
              <>
                <Input
                  {...field}
                  value={field.value || watchedValues?.customerName}
                  placeholder="Enter receiver name"
                  className="w-full"
                />
                <ErrorText
                  message={errors?.delivery?.name?.message as string}
                />
              </>
            )}
          />
        </div>

        <div className=" grid w-full h-full">
          <Typography.Text strong>
            Receiver phone<span className="text-red-500">*</span>
          </Typography.Text>
          <Controller
            control={control}
            name="delivery.phoneNumber"
            rules={{
              validate: (e, record) => {
                if (!e && !record?.phoneNumber) {
                  return "This field is required";
                }
              },
            }}
            render={({ field }) => (
              <>
                <Input
                  {...field}
                  prefix={`+61`}
                  value={field.value || watchedValues?.phoneNumber}
                  placeholder="Enter receiver name"
                  className="w-full"
                />
                <ErrorText
                  message={errors?.delivery?.phoneNumber?.message as string}
                />
              </>
            )}
          />
        </div>

        <div className=" grid w-full h-full">
          <Typography.Text strong>Duration:</Typography.Text>{" "}
          {watchedValues?.delivery?.duration} min(s)
        </div>
      </div>
    </Card>
  );
};

export default RestaurantOrderDeliveryInfo;
