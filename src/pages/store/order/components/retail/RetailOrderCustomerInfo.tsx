import ErrorText from "@/components/helpers/ErrorText";
import { useGetSettingValueByKeyQuery } from "@/hooks/setting";
import { IRetailOrderForm } from "@/services/order/order.type";
import { Card, Input, Select, Typography } from "antd";
import { FC } from "react";
import { Controller, useFormContext } from "react-hook-form";

type RetailOrderCustomerInfoProps = IRetailOrderForm;

const RetailOrderCustomerInfo: FC<RetailOrderCustomerInfoProps> = () => {
  const {
    control,
    formState: { errors },
  } = useFormContext<IRetailOrderForm>();

  const { data: shippingZoneCountries } = useGetSettingValueByKeyQuery(
    "shipping.zone.shippingZoneCountries",
    {
      refetchOnWindowFocus: false,
    }
  );

  return (
    <Card title={<Typography.Text strong>Customer info</Typography.Text>}>
      <div className="flex flex-col md:grid md:grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <Typography.Text strong>Name:</Typography.Text>
          <Controller
            control={control}
            name="customer.name"
            rules={{ required: "This field is required" }}
            render={({ field }) => (
              <div className="flex flex-col gap-1">
                <Input
                  {...field}
                  placeholder="Enter customer name"
                  status={errors.customer?.name && "error"}
                />
                <ErrorText
                  message={errors.customer?.name?.message?.toString()}
                />
              </div>
            )}
          />
        </div>

        <div className="flex flex-col gap-1">
          <Typography.Text strong>Phone number:</Typography.Text>
          <Controller
            control={control}
            name="customer.phoneNumber"
            rules={{ required: "This field is required" }}
            render={({ field }) => (
              <div className="flex flex-col gap-1">
                <Input
                  {...field}
                  placeholder="Enter customer phone"
                  addonBefore={
                    <Controller
                      name="customer.countryCode"
                      rules={{ required: "This field is required" }}
                      control={control}
                      render={({ field }) => (
                        <Select
                          {...field}
                          className="w-44 text-left"
                          showSearch
                          filterOption={(input, option) =>
                            (option?.label ?? "")
                              ?.toLowerCase()
                              ?.includes(input?.toLowerCase()) ||
                            (option?.value ?? "")
                              ?.toLowerCase()
                              ?.includes(input?.toLowerCase())
                          }
                          options={shippingZoneCountries?.map((item: any) => ({
                            ...item,
                            label: `${item.name} (+${item.phoneCode})`,
                            value: item.phoneCode,
                          }))}
                          placeholder="Select country"
                        />
                      )}
                    />
                  }
                  status={
                    (errors.customer?.countryCode?.message ||
                      errors.customer?.phoneNumber?.message) &&
                    "error"
                  }
                />

                <ErrorText
                  message={
                    errors.customer?.countryCode?.message?.toString() ||
                    errors.customer?.phoneNumber?.message?.toString()
                  }
                />
              </div>
            )}
          />
        </div>
      </div>
    </Card>
  );
};

export default RetailOrderCustomerInfo;
