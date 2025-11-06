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
import { emailRegex } from "@/utils/regex";
import ErrorText from "@/components/helpers/ErrorText";

type EUReceiverProps = IShippingOrderForm;

const EUReceiver: FC<EUReceiverProps> = ({ isEdit, isCreate }) => {
  const { setValue, control, watch } = useFormContext();
  const watchedValues = watch();

  const [searchAddress, setSearchAddress] = useState("");
  const searchAddressCallback = useDebounceCallback(setSearchAddress, 800);

  const { data: receivingEUCountries } = useGetSettingValueByKeyQuery(
    "shipping.general.receivingEUCountries",
    {
      refetchOnWindowFocus: false,
    }
  );

  const availableCountries = useMemo(() => {
    return receivingEUCountries?.filter((country: any) => country?.enabled);
  }, [receivingEUCountries]);

  const { data: addresses } = useGetAddressesQuery(
    {
      country: watchedValues?.receiver?.country,
      address: searchAddress,
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  return (
    <div className="grid gap-2 md:grid-cols-2 place-items-start">
      <div className="grid gap-1 w-full">
        <Typography.Text className="font-medium">Country</Typography.Text>
        <Controller
          control={control}
          name="receiver.country"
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
                  setValue("receiver.dialCode", options?.dialCode);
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
          name="receiver.name"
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
                placeholder="Enter receiver name"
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
          name="receiver.phoneNumber"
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
                prefix={watchedValues?.receiver?.dialCode}
                disabled={!isCreate && !isEdit}
                status={error?.message ? "error" : undefined}
              />
              <ErrorText>{error?.message?.toString()}</ErrorText>
            </>
          )}
        />
      </div>

      <div className="grid gap-1 w-full">
        <Typography.Text className="font-medium">Email</Typography.Text>
        <Controller
          control={control}
          name="receiver.email"
          rules={{
            validate: (e) => {
              if (!e) {
                return "This field is required";
              }
              if (!emailRegex.test(e)) {
                return "Invalid email";
              }
            },
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input
                {...field}
                placeholder="Enter email"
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
          name="receiver.placeId"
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
                  setValue("receiver.suburb", get(option, "terms.2.value"));
                  setValue("receiver.address", get(option, "description"));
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
          name="receiver.suburb"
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
          name="receiver.postalCode"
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

export default EUReceiver;
