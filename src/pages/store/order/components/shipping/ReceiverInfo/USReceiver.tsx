import { emailRegex } from "@/utils/regex";
import { FC, useEffect, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { useDebounce } from "@uidotdev/usehooks";
import { AutoComplete, Input, Select, Typography } from "antd";
import { IShippingOrderForm } from "@/services/order/order.type";
import { useGetUSStatesSuburbQuery } from "@/hooks/setting";
import ErrorText from "@/components/helpers/ErrorText";
// import { getAddresses } from "@/services/setting";

type USReceiverProps = IShippingOrderForm;

const USReceiver: FC<USReceiverProps> = ({ isEdit, isCreate }) => {
  const { setValue, control, watch } = useFormContext();

  const watchedValues = watch();

  const [postalCode, setPostalCode] = useState<string>();

  const postalCodeDebounced = useDebounce(postalCode, 500);

  const { data: state, isLoading: suburbsLoading } = useGetUSStatesSuburbQuery(
    { postCode: postalCodeDebounced },
    { enabled: !!postalCodeDebounced }
  );

  useEffect(() => {
    setValue("receiver.dialCode", "+1");
    setValue("receiver.country", "US");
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
                  status={error?.message && "error"}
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
                  return "This field is required";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <>
                <Input
                  {...field}
                  placeholder="Enter receiver phone number"
                  disabled={!isEdit && !isCreate}
                  prefix={watchedValues?.receiver?.dialCode}
                  status={error?.message ? "error" : undefined}
                />
                <ErrorText message={error?.message} />
              </>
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
                  return "This field is required";
                }

                if (!emailRegex?.test(e)) {
                  return "Invalid email";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <>
                <Input
                  {...field}
                  placeholder="Enter receiver email"
                  disabled={!isEdit && !isCreate}
                  status={error?.message ? "error" : undefined}
                />
                <ErrorText message={error?.message} />
              </>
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
                  return "This field is required";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <>
                <Input
                  {...field}
                  onChange={(e) => {
                    field.onChange(e.target.value);
                    setPostalCode(e.target.value);
                  }}
                  placeholder="Enter postal code"
                  disabled={!isEdit && !isCreate}
                  status={error?.message ? "error" : undefined}
                />
                <ErrorText message={error?.message} />
              </>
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
                placeholder="Select state"
                loading={suburbsLoading}
                onChange={(e, options: any) => {
                  field.onChange(e);
                  // const selectedState = statesSuburbs?.states?.find(
                  //   (item: any) => item?.abbr === e
                  // );
                  setValue("receiver.stateName", options?.name);
                }}
                className="w-full"
                showSearch
                disabled={!isEdit && !isCreate}
                options={[state]?.map((info: any) => {
                  return {
                    value: info?.state?.abbr,
                    label: info?.state?.name,
                  };
                })}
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
                placeholder="Select suburb (city)"
                className="w-full"
                showSearch
                disabled={!isEdit && !isCreate}
                options={[state]?.map((info: any) => ({
                  value: info?.city,
                  label: info?.city,
                }))}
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
                {...field}
                maxLength={40}
                placeholder="Enter address"
                disabled={!isEdit && !isCreate}
                status={error?.message ? "error" : undefined}
              />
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
                }}
              />
            )}
          />
        </div>
      </div>
    </div>
  );
};

export default USReceiver;
