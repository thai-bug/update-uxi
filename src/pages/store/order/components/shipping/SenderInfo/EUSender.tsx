import { FC, useMemo, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Input, Select, Typography } from "antd";
import { IShippingOrderForm } from "@/services/order/order.type";
import { get } from "lodash";
import {
  useGetAddressesQuery,
  useGetSettingValueByKeyQuery,
} from "@/hooks/setting";
import { useDebounceCallback } from "usehooks-ts";
import ErrorText from "@/components/helpers/ErrorText";

type EUSenderProps = IShippingOrderForm;

const EUSender: FC<EUSenderProps> = ({ isEdit, isCreate }) => {
  const { setValue, control, watch } = useFormContext();
  const watchedValues = watch();

  const [searchAddress, setSearchAddress] = useState("");
  const searchAddressCallback = useDebounceCallback(setSearchAddress, 800);

  // const { data: store } = useGetStoreDetailQuery(watchedValues?.storeId, {
  //   refetchOnWindowFocus: false,
  // });

  const { data: sendingEUCountries } = useGetSettingValueByKeyQuery(
    "shipping.general.sendingEUCountries",
    {
      refetchOnWindowFocus: false,
    }
  );

  const availableCountries = useMemo(() => {
    return sendingEUCountries?.filter((country: any) => country?.enabled);
  }, [sendingEUCountries]);

  const { data: addresses } = useGetAddressesQuery(
    {
      country: watchedValues?.sender?.country,
      address: searchAddress,
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  return (
    <div className="grid gap-5 md:grid-cols-2 place-items-start">
      <div className="grid gap-1 w-full">
        <Typography.Text className="font-medium">Country</Typography.Text>
        <Controller
          control={control}
          name="sender.country"
          rules={{
            validate: (e) => {
              if (!e) {
                return "Required";
              }
            },
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Select
                {...field}
                placeholder="Select country"
                disabled={!isCreate && !isEdit}
                showSearch
                filterOption={(input, option) =>
                  (option?.label ?? "")
                    ?.toString()
                    ?.toLowerCase()
                    .includes(input.toLowerCase())
                }
                options={availableCountries?.map((country: any) => ({
                  ...country,
                  label: country?.label,
                  value: country?.value,
                }))}
                status={error?.message ? "error" : undefined}
                onChange={(e, options?: any) => {
                  field.onChange(e);
                  setValue("sender.dialCode", options?.dialCode);
                }}
              />
              <ErrorText>{error?.message?.toString()}</ErrorText>
            </>
          )}
        />
      </div>

      <div className="grid gap-1 w-full">
        <Typography.Text className="font-medium">Name</Typography.Text>
        <Controller
          control={control}
          name="sender.name"
          rules={{
            validate: (e) => {
              if (!e) {
                return "Required";
              }
            },
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input
                {...field}
                placeholder="Enter sender name"
                disabled={!isCreate && !isEdit}
                status={error?.message ? "error" : undefined}
              />
              <ErrorText>{error?.message?.toString()}</ErrorText>
            </>
          )}
        />
      </div>

      <div className="grid gap-1 w-full">
        <Typography.Text className="font-medium">Phone number</Typography.Text>
        <Controller
          control={control}
          name="sender.phoneNumber"
          rules={{
            validate: (e) => {
              if (!e) {
                return "This field is required";
              }
            },
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input
                {...field}
                placeholder="Enter phone number"
                type="number"
                prefix={watchedValues?.sender?.dialCode}
                disabled={!isCreate && !isEdit}
                status={error?.message ? "error" : undefined}
              />

              <ErrorText>{error?.message?.toString()}</ErrorText>
            </>
          )}
        />
      </div>

      <div className="grid gap-1 w-full">
        <Typography.Text className="font-medium">Address</Typography.Text>
        <Controller
          control={control}
          name="sender.placeId"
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
                placeholder="Enter address"
                disabled={!isCreate && !isEdit}
                showSearch
                filterOption={false}
                options={addresses?.map((address: any) => ({
                  ...address,
                  label: address?.description,
                  value: address?.place_id,
                }))}
                onSearch={searchAddressCallback}
                status={error?.message ? "error" : undefined}
                onChange={(e, option?: any) => {
                  field.onChange(e);
                  setValue("address", option?.description);
                  setValue("sender.suburb", get(option, "terms.2.value"));
                  setValue("sender.address", get(option, "description"));
                }}
              />
              <ErrorText>{error?.message?.toString()}</ErrorText>
            </>
          )}
        />
      </div>

      <div className="grid gap-1 w-full">
        <Typography.Text className="font-medium">Suburb</Typography.Text>
        <Controller
          control={control}
          name="sender.suburb"
          rules={{
            validate: (e) => {
              if (!e) {
                return "This field is required";
              }
            },
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input
                {...field}
                placeholder="Enter suburb"
                disabled={!isCreate && !isEdit}
                status={error?.message ? "error" : undefined}
              />
              <ErrorText>{error?.message?.toString()}</ErrorText>
            </>
          )}
        />
      </div>

      <div className="grid gap-1 w-full">
        <Typography.Text className="font-medium">Postal code</Typography.Text>
        <Controller
          control={control}
          name="sender.postalCode"
          rules={{
            validate: (e) => {
              if (!e) {
                return "This field is required";
              }
            },
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input
                {...field}
                placeholder="Enter postal code"
                disabled={!isCreate && !isEdit}
                status={error?.message ? "error" : undefined}
              />
              <ErrorText>{error?.message?.toString()}</ErrorText>
            </>
          )}
        />
      </div>
    </div>
  );
};

export default EUSender;
