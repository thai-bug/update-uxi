import { FC, useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { Input, Typography } from "antd";
import { FormController } from "@/components/helpers/FormController";
// import { AUPhoneRegex, emailRegex } from "@/utils/regex";`
import { IShippingOrderForm } from "@/services/order/order.type";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { useGetWarehousesQuery } from "@/hooks/fulfillment";
import { get } from "lodash";

type AUSenderProps = IShippingOrderForm;

const AUSender: FC<AUSenderProps> = ({ isEdit, isCreate }) => {
  const { setValue, control, watch } = useFormContext();
  const values = watch();
  const { data: store } = useGetStoreDetailQuery(values?.storeId, {
    refetchOnWindowFocus: false,
  });

  const { data: warehouses } = useGetWarehousesQuery(
    { country: "AU" },
    {
      refetchOnWindowFocus: false,
    }
  );

  useEffect(() => {
    if (values?.directType !== "AU-AU" && values?.directType !== "AU-VN") {
      return;
    }

    if (!warehouses?.data) {
      return;
    }

    setValue("sender.name", store?.name);
    setValue("sender.phoneNumber", warehouses?.data[0].phoneNumber);
    setValue("sender.email", warehouses?.data[0].email);
    setValue(
      "sender.postalCode",
      warehouses?.data[0]?.postCode || warehouses?.data[0]?.postalCode
    );
    setValue("sender.state", warehouses?.data[0].state);
    setValue("sender.suburb", warehouses?.data[0].suburb);
    setValue("sender.placeId", warehouses?.data[0].placeId);
    setValue("sender.address", warehouses?.data[0]?.address);
    setValue("sender.country", get(warehouses?.data, "0.country"));
    setValue("sender.dialCode", `+${get(warehouses?.data, "0.dialCode")}`);
  }, [setValue, store?.name, values?.directType, warehouses?.data]);

  return (
    <div className="grid md:grid-cols-2 gap-5">
      <div className="flex flex-col gap-3">
        <div>
          <Typography.Text className="font-medium">Name</Typography.Text>
          <FormController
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
              <Input
                disabled={!isCreate && !isEdit}
                {...field}
                status={error?.message ? "error" : undefined}
              />
            )}
          />
        </div>

        {/* <div>
          <Typography.Text className="font-medium">
            Phone number
          </Typography.Text>
          <FormController
            control={control}
            name="sender.phoneNumber"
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
                disabled
                
                prefix="(+61)"
                status={error?.message ? "error" : undefined}
              />
            )}
          />
        </div> */}

        {/* <div>
          <Typography.Text className="font-medium">Email</Typography.Text>
          <FormController
            control={control}
            name="sender.email"
            rules={{
              validate: (e) => {
                if (!e) {
                  return "Please input email";
                }

                if (!emailRegex.test(e)) {
                  return "Invalid email";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <Input
                {...field}
                disabled
                
                status={error?.message ? "error" : undefined}
              />
            )}
          />
        </div> */}
      </div>

      <div className="flex flex-col gap-3">
        {/* <div>
          <Typography.Text className="font-medium">Postal code</Typography.Text>
          <FormController
            control={control}
            name="sender.postCode"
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
                disabled
                
                status={error?.message ? "error" : undefined}
              />
            )}
          />
        </div> */}

        {/* <div>
          <Typography.Text className="font-medium">State</Typography.Text>
          <FormController
            control={control}
            name="sender.state"
            rules={{
              validate: (e) => {
                if (!e) {
                  return "Required";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <Input
                disabled
                
                {...field}
                status={error?.message ? "error" : undefined}
              />
            )}
          />
        </div> */}

        {/* <div>
          <Typography.Text className="font-medium">Suburb</Typography.Text>
          <FormController
            control={control}
            name="sender.suburb"
            rules={{
              validate: (e) => {
                if (!e) {
                  return "Please input suburb";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <Input
                disabled
                
                {...field}
                status={error?.message ? "error" : undefined}
              />
            )}
          />
        </div> */}

        {/* <div>
          <Typography.Text className="font-medium">Address</Typography.Text>
          <FormController
            control={control}
            name="sender.address"
            rules={{
              validate: (e) => {
                if (!e) {
                  return "Please input address";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <Input
                disabled
                
                {...field}
                status={error?.message ? "error" : undefined}
              />
              // <Select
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
              //   status={error?.message ? "error" : undefined}
              //   onChange={(e) => {
              //     field.onChange(e);
              //     const foundAddress: any = addresses?.find(
              //       (item: any) => item?.place_id === e
              //     );
              //     setValue("sender.address", foundAddress?.description);
              //   }}
              // >
              //   {addresses?.map((e: any) => (
              //     <Select.Option key={ulid()} value={e?.place_id}>
              //       {e.description}
              //     </Select.Option>
              //   ))}
              // </Select>
            )}
          />
        </div> */}
      </div>
    </div>
  );
};

export default AUSender;
