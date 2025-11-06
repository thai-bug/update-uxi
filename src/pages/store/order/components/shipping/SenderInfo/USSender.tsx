import { FC, useEffect } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Input, Typography } from "antd";
import { IShippingOrderForm } from "@/services/order/order.type";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { useGetWarehousesQuery } from "@/hooks/fulfillment";
import { get } from "lodash";
import ErrorText from "@/components/helpers/ErrorText";

type USSenderProps = IShippingOrderForm;

const USSender: FC<USSenderProps> = ({ isEdit, isCreate }) => {
  const { setValue, control, watch } = useFormContext();
  const values = watch();
  const { data: store } = useGetStoreDetailQuery(values?.storeId, {
    refetchOnWindowFocus: false,
  });

  const { data: warehouses } = useGetWarehousesQuery(
    { country: "US" },
    {
      refetchOnWindowFocus: false,
    }
  );

  useEffect(() => {
    if (!warehouses?.data) {
      return;
    }

    setValue("sender.name", store?.name);
    setValue("sender.phoneNumber", warehouses?.data[0]?.phoneNumber);
    setValue("sender.email", warehouses?.data[0]?.email);
    setValue(
      "sender.postalCode",
      warehouses?.data[0]?.postCode || warehouses?.data[0]?.postalCode
    );
    setValue("sender.state", warehouses?.data[0]?.state);
    setValue("sender.suburb", warehouses?.data[0]?.suburb);
    setValue("sender.placeId", warehouses?.data[0]?.placeId);
    setValue("sender.address", warehouses?.data[0]?.address);
    setValue("sender.country", get(warehouses?.data, "0.country"));
    setValue("sender.dialCode", `+${get(warehouses?.data, "0.dialCode")}`);
  }, [setValue, store?.name, values?.directType, warehouses?.data]);

  return (
    <div className="grid md:grid-cols-2 gap-y-5 gap-x-5">
      <div className="flex flex-col gap-3">
        <div>
          <Typography.Text className="font-medium">Name</Typography.Text>
          <Controller
            control={control}
            name="sender.name"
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
                  disabled={!isCreate && !isEdit}
                  status={error?.message ? "error" : undefined}
                  placeholder="Enter name"
                />
                <ErrorText message={error?.message} />
              </>
            )}
          />
        </div>
      </div>
    </div>
  );
};

export default USSender;
