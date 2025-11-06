import { AUPhoneRegex, emailRegex } from "@/utils/regex";
import { FC, useEffect, useState } from "react";
import { useFormContext, Controller } from "react-hook-form";

import { useDebounce } from "@uidotdev/usehooks";
import { AutoComplete, Input, Select, Typography } from "antd";
import { IShippingOrderForm } from "@/services/order/order.type";
import { useGetAustralianStatesSuburbQuery } from "@/hooks/setting";
import ErrorText from "@/components/helpers/ErrorText";
// import { getAddresses } from "@/services/setting";

type AUReceiverProps = IShippingOrderForm;

const AUReceiver: FC<AUReceiverProps> = ({ isEdit, isCreate }) => {
  const { setValue, control, watch } = useFormContext();
  const watchedValues = watch();

  const [postalCode, setPostalCode] = useState<string>();

  const postalCodeDebounced = useDebounce(postalCode, 500);

  const { data: statesSuburbs, isLoading: suburbsLoading } =
    useGetAustralianStatesSuburbQuery(
      { postCode: postalCodeDebounced },
      { enabled: !!postalCodeDebounced }
    );

  useEffect(() => {
    setValue("receiver.dialCode", "+61");
  }, [setValue]);

  return (
    <div className="grid md:grid-cols-2 gap-5">
      <div className="flex flex-col gap-y-3">
        <div>
          <Typography.Text className="font-medium">Name</Typography.Text>
          <Controller
            control={control}
            name="receiver.name"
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
                  placeholder="Enter receiver name"
                  disabled={!isEdit && !isCreate}
                  status={error?.message ? "error" : undefined}
                />
                <ErrorText message={error?.message} />
              </>
            )}
          />
        </div>

        <div>
          <Typography.Text className="font-medium">
            Phone number
          </Typography.Text>
          <Controller
            control={control}
            name="receiver.phoneNumber"
            rules={{
              validate: (e) => {
                if (!e) {
                  return "Please input phone number";
                }

                if (!AUPhoneRegex?.test(e)) {
                  return "Invalid phone number";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <Input
                {...field}
                disabled={!isEdit && !isCreate}
                prefix={watchedValues?.receiver?.dialCode}
                status={error?.message ? "error" : undefined}
              />
            )}
          />
        </div>

        <div>
          <Typography.Text className="font-medium">Email</Typography.Text>
          <Controller
            control={control}
            name="receiver.email"
            rules={{
              validate: (e) => {
                if (!e) {
                  return "Please input email";
                }

                if (!emailRegex?.test(e)) {
                  return "Invalid email";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <Input
                {...field}
                disabled={!isEdit && !isCreate}
                status={error?.message ? "error" : undefined}
              />
            )}
          />
        </div>
      </div>

      <div className="flex flex-col gap-y-3">
        <div>
          <Typography.Text className="font-medium">Postal code</Typography.Text>
          <Controller
            control={control}
            name="receiver.postalCode"
            rules={{
              validate: (e) => {
                if (!e) {
                  return "Please input postal code";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <Input
                {...field}
                onChange={(e) => {
                  field.onChange(e.target.value);
                  setPostalCode(e.target.value);
                }}
                disabled={!isEdit && !isCreate}
                status={error?.message ? "error" : undefined}
              />
            )}
          />
        </div>

        <div>
          <Typography.Text className="font-medium">State</Typography.Text>
          <Controller
            control={control}
            name="receiver.state"
            rules={{
              validate: (e) => {
                if (!e) {
                  return "Required";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <Select
                {...field}
                loading={suburbsLoading}
                onChange={(e) => {
                  field.onChange(e);
                  const selectedState = statesSuburbs?.states?.find(
                    (item: any) => item?.abbr === e
                  );
                  setValue("receiver.stateName", selectedState?.stateCode);
                }}
                className="w-full"
                showSearch
                disabled={!isEdit && !isCreate}
                options={statesSuburbs?.states?.map((state: any) => ({
                  value: state?.abbr,
                  label: state?.name,
                }))}
                status={error?.message ? "error" : undefined}
              />
            )}
          />
        </div>

        <div>
          <Typography.Text className="font-medium">Suburb</Typography.Text>
          <Controller
            control={control}
            name="receiver.suburb"
            rules={{
              validate: (e) => {
                if (!e) {
                  return "Please input suburb";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <AutoComplete
                {...field}
                className="w-full"
                showSearch
                disabled={!isEdit && !isCreate}
                options={statesSuburbs?.suburbs?.map((suburb: any) => ({
                  value: suburb,
                  label: suburb,
                }))}
                // filterOption={false}
                status={error?.message ? "error" : undefined}
              />
            )}
          />
        </div>

        <div>
          <Typography.Text className="font-medium">Address</Typography.Text>
          <Controller
            control={control}
            name="receiver.address"
            rules={{
              validate: (e) => {
                if (!e) {
                  return "Please input address";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <Input
                maxLength={40}
                {...field}
                disabled={!isEdit && !isCreate}
                status={error?.message ? "error" : undefined}
                onChange={(e) => {
                  field.onChange(e.target.value);
                  // setValue("receiver.address", e.target.value);
                }}
              />
              // <Select
              //   disabled={!isCreate && !isEdit}
              //   className="w-full"
              //   placeholder="Search address"
              //   {...field}
              //
              //   showSearch
              //   filterOption={false}
              //   notFoundContent={
              //     searchAddressLoading ? (
              //       <div className="flex justify-center p-4">
              //         <Spin />
              //       </div>
              //     ) : null
              //   }
              //   onSearch={(e) => {
              //     setSearchAddress(e);
              //   }}
              //   onSelect={(_, value) => {
              //     field.onChange(value.value);
              //     setValue("receiver.address", value?.label);
              //   }}
              //   status={error?.message ? "error" : undefined}
              //   options={addressesOptions?.map((e: any) => ({
              //     value: e?.place_id,
              //     label: e?.description,
              //   }))}
              // />
            )}
          />
        </div>

        <div>
          <Typography.Text className="font-medium">
            Address line 2
          </Typography.Text>
          <Controller
            control={control}
            name="receiver.addressLine2"
            render={({ field, fieldState: { error } }) => (
              <Input
                maxLength={40}
                {...field}
                disabled={!isEdit && !isCreate}
                status={error?.message ? "error" : undefined}
                onChange={(e) => {
                  field.onChange(e.target.value);
                  // setValue("receiver.address", e.target.value);
                }}
              />
              // <Select
              //   disabled={!isCreate && !isEdit}
              //   className="w-full"
              //   placeholder="Search address"
              //   {...field}
              //
              //   showSearch
              //   filterOption={false}
              //   notFoundContent={
              //     searchAddressLoading ? (
              //       <div className="flex justify-center p-4">
              //         <Spin />
              //       </div>
              //     ) : null
              //   }
              //   onSearch={(e) => {
              //     setSearchAddress(e);
              //   }}
              //   onSelect={(_, value) => {
              //     field.onChange(value.value);
              //     setValue("receiver.address", value?.label);
              //   }}
              //   status={error?.message ? "error" : undefined}
              //   options={addressesOptions?.map((e: any) => ({
              //     value: e?.place_id,
              //     label: e?.description,
              //   }))}
              // />
            )}
          />
        </div>
      </div>
    </div>
  );
};

export default AUReceiver;
