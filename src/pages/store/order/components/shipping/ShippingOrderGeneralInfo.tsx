import ErrorText from "@/components/helpers/ErrorText";
import { useGetSettingValueByKeyQuery } from "@/hooks/setting";
import { IShippingOrderForm } from "@/services/order/order.type";
import { IShippingOrder } from "@/services/shipping/shipping.type";

import { Card, Input, Select, Typography } from "antd";
import { FC, useMemo } from "react";
import { Controller, useFormContext } from "react-hook-form";

type ShippingOrderGeneralInfo = IShippingOrderForm;

const ShippingOrderGeneralInfo: FC<ShippingOrderGeneralInfo> = ({
  isCreate,
  isEdit,
}) => {
  const {
    control,
    formState: { errors },
    resetField,
  } = useFormContext<IShippingOrder>();

  const { data: directTypes } = useGetSettingValueByKeyQuery(
    "shipping.order.directTypes",
    {
      refetchOnWindowFocus: false,
    }
  );

  const availableDirectTypes = useMemo(() => {
    return directTypes
      ?.filter((item: any) => item?.enabled)
      ?.map((directType: any) => ({
        type: directType.type,

        directTypes: directType?.directTypes
          ?.filter((child: any) => child?.enabled)
          ?.map((child: any) => ({
            label: child.label,
            code: child.code,
          })),
      }));
  }, [directTypes]);

  return (
    <Card title="General info">
      <div className="grid gap-4 md:grid-cols-2 place-items-start">
        <div className="grid gap-1 w-full">
          <Typography.Text strong>Direct types</Typography.Text>
          <Controller
            control={control}
            rules={{ required: "This field is required" }}
            name="directType"
            render={({ field }) => (
              <>
                <Select
                  {...field}
                  className="w-full"
                  disabled={!isCreate && !isEdit}
                  placeholder="Select direct type"
                  onChange={(e) => {
                    field.onChange(e);
                    resetField("sender");
                    resetField("receiver");
                  }}
                  options={availableDirectTypes?.map((item: any) => ({
                    label: item.type,
                    options: item?.directTypes?.map((child: any) => ({
                      label: child.label,
                      value: child.code,
                    })),
                  }))}
                />
                <ErrorText message={errors?.directType?.message?.toString()} />
              </>
            )}
          />
        </div>

        <div className="grid gap-1 w-full">
          <Typography.Text strong>Client code</Typography.Text>
          <Controller
            control={control}
            name="clientCode"
            render={({ field }) => (
              <>
                <Input
                  {...field}
                  disabled={!isCreate && !isEdit}
                  onChange={field.onChange}
                  placeholder="Enter client code"
                />
                <ErrorText message={errors?.directType?.message?.toString()} />
              </>
            )}
          />
        </div>
      </div>
    </Card>
  );
};

export default ShippingOrderGeneralInfo;
