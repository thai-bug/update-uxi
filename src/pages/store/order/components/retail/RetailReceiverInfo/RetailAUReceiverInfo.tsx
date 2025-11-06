import { AUPhoneRegex, emailRegex } from "@/utils/regex";
import { FC, useState } from "react";
import { useFormContext } from "react-hook-form";

import { useDebounce } from "@uidotdev/usehooks";
import { AutoComplete, Input, Select, Typography } from "antd";
import { FormController } from "@/components/helpers/FormController";
import { useGetAustralianStatesSuburbQuery } from "@/hooks/setting";
import { IRetailOrderForm } from "@/services/order/order.type";

type AUReceiverProps = IRetailOrderForm;

const AUReceiver: FC<AUReceiverProps> = ({ isEdit, isCreate }) => {
  const {
    setValue,
    control,
    formState: { errors },
  }: any = useFormContext<any>();

  const [postalCode, setPostalCode] = useState<string>();

  const postalCodeDebounced = useDebounce(postalCode, 500);

  const { data: statesSuburbs, isLoading: suburbsLoading } =
    useGetAustralianStatesSuburbQuery(
      { postCode: postalCodeDebounced },
      { enabled: !!postalCodeDebounced }
    );

  return (
    <div className="grid md:grid-cols-2 gap-y-5 gap-x-[100px]">
      <div className="flex flex-col gap-y-3">
        <div>
          <Typography.Text className="font-medium">Name</Typography.Text>
          <FormController
            control={control}
            name="receiver.name"
            rules={{
              required: "This field is required",
            }}
            render={({ field }) => (
              <>
                <Input
                  {...field}
                  disabled={!isEdit && !isCreate}
                  status={errors?.receiver?.name?.message ? "error" : undefined}
                />
              </>
            )}
          />
        </div>

        <div>
          <Typography.Text className="font-medium">
            Phone number
          </Typography.Text>
          <FormController
            control={control}
            name="receiver.phoneNumber"
            rules={{
              validate: (e) => {
                if (!e) {
                  return "This field is required";
                }

                if (!AUPhoneRegex?.test(e)) {
                  return "Invalid phone number";
                }
              },
            }}
            render={({ field }) => (
              <>
                <Input
                  {...field}
                  disabled={!isEdit && !isCreate}
                  addonBefore="+61"
                  status={errors?.receiver?.phoneNumber ? "error" : undefined}
                />
              </>
            )}
          />
        </div>

        <div>
          <Typography.Text className="font-medium">Email</Typography.Text>
          <FormController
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
            render={({ field }) => (
              <>
                <Input
                  {...field}
                  disabled={!isEdit && !isCreate}
                  status={errors?.receiver?.email ? "error" : undefined}
                />
              </>
            )}
          />
        </div>
      </div>

      <div className="flex flex-col gap-y-3">
        <div>
          <Typography.Text className="font-medium">Postal code</Typography.Text>
          <FormController
            control={control}
            name="receiver.postalCode"
            rules={{
              required: "This field is required",
            }}
            render={({ field }) => (
              <>
                <Input
                  {...field}
                  onChange={(e) => {
                    field.onChange(e.target.value);
                    setPostalCode(e.target.value);
                  }}
                  disabled={!isEdit && !isCreate}
                  status={errors?.receiver?.postalCode ? "error" : undefined}
                />
              </>
            )}
          />
        </div>

        <div>
          <Typography.Text className="font-medium">State</Typography.Text>
          <FormController
            control={control}
            name="receiver.state"
            rules={{
              required: "This field is required",
            }}
            render={({ field }) => (
              <>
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
                  status={errors?.receiver?.state ? "error" : undefined}
                />
              </>
            )}
          />
        </div>

        <div>
          <Typography.Text className="font-medium">Suburb</Typography.Text>
          <FormController
            control={control}
            name="receiver.suburb"
            rules={{
              required: "This field is required",
            }}
            render={({ field }) => (
              <>
                <AutoComplete
                  loading={suburbsLoading}
                  {...field}
                  className="w-full"
                  showSearch
                  disabled={!isEdit && !isCreate}
                  options={statesSuburbs?.suburbs?.map((suburb: any) => ({
                    value: suburb,
                    label: suburb,
                  }))}
                  status={errors?.receiver?.suburb ? "error" : undefined}
                />
              </>
            )}
          />
        </div>

        <div>
          <Typography.Text className="font-medium">Address</Typography.Text>
          <FormController
            control={control}
            name="receiver.address"
            rules={{
              required: "This field is required",
            }}
            render={({ field }) => (
              <>
                <Input
                  maxLength={40}
                  {...field}
                  disabled={!isEdit && !isCreate}
                  onChange={(e) => {
                    field.onChange(e.target.value);
                  }}
                  status={errors?.receiver?.address ? "error" : undefined}
                />
              </>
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
              //   status={errors?.message ? "error" : undefined}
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
