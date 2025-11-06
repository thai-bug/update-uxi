import { IShippingOrderForm } from "@/services/order/order.type";
import { SyncOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Button, message, Select, Typography } from "antd";
import { FC, useCallback, useEffect, useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import { getQuoteShippingFees } from "@/services/shipping/shipping.api";
import { SHIPPING_PROVIDER } from "@/services/shipping/shipping.enum";

interface USDomesticShippingProps extends IShippingOrderForm {
  type: string;
}

const USDomesticShipping: FC<USDomesticShippingProps> = ({
  type,
  order,
  isEdit,
  isCreate,
}) => {
  const { watch, setValue, trigger } = useFormContext();
  const watchedValues = watch();

  const [rates, setRates] = useState([]);

  const shippingQuoteFees = useMemo(() => {
    if (rates?.length) {
      return rates;
    }

    if (isEdit) {
      return [order?.shipping?.rate];
    }
  }, [isEdit, order?.shipping?.rate, rates]);

  const getQuoteShippingFeesMutate = useMutation({
    mutationFn: getQuoteShippingFees,
    onSuccess: (response: any) => {
      setRates(response || []);
    },
    onError: () => {
      message.error({
        content: "Get shipping fees failed",
      });
    },
  });

  const handleGetRate = useCallback(async () => {
    let origin = null;
    let destination = null;

    if (!watchedValues?.packages?.length) {
      message.error("Please add at least one package");
    }

    await trigger();

    switch (type) {
      case "US-US":
        {
          origin = {
            address: watchedValues?.sender?.address,
            state: watchedValues?.sender?.state,
            postalCode:
              watchedValues?.sender?.postalCode ||
              watchedValues?.sender?.postCode,
            suburb: watchedValues?.sender?.suburb,
            country: watchedValues?.sender?.country,
          };

          destination = {
            address: watchedValues?.receiver?.address,
            state: watchedValues?.receiver?.state,
            postalCode:
              watchedValues?.receiver?.postalCode ||
              watchedValues?.receiver?.postCode,
            suburb: watchedValues?.receiver?.suburb,
            country: watchedValues?.receiver?.country,
          };
        }

        break;
    }

    getQuoteShippingFeesMutate.mutate({
      payload: {
        origin,
        destination,
        currency: "USD",
        packages: watchedValues.packages,
      },
      options: {
        provider: SHIPPING_PROVIDER.EASY_SHIP,
        directType: "US-US",
      },
    });
  }, [
    getQuoteShippingFeesMutate,
    trigger,
    type,
    watchedValues.packages,
    watchedValues?.receiver?.address,
    watchedValues?.receiver?.country,
    watchedValues?.receiver?.postCode,
    watchedValues?.receiver?.postalCode,
    watchedValues?.receiver?.state,
    watchedValues?.receiver?.suburb,
    watchedValues?.sender?.address,
    watchedValues?.sender?.country,
    watchedValues?.sender?.postCode,
    watchedValues?.sender?.postalCode,
    watchedValues?.sender?.state,
    watchedValues?.sender?.suburb,
  ]);

  useEffect(() => {
    setValue("sender.email", "vcs.epis@gmail.com");
  }, [setValue]);

  return (
    <>
      <div className="grid gap-y-2">
        <div>
          <Select
            suffixIcon={
              (isEdit || isCreate) && (
                <Button
                  loading={getQuoteShippingFeesMutate.isPending}
                  icon={<SyncOutlined />}
                  onClick={handleGetRate}
                />
              )
            }
            placeholder={"Quote shipping fees"}
            className="w-full !h-20"
            options={shippingQuoteFees?.map((e: any) => ({
              ...e,
              value: e?.courier_service?.id || e?.service_code,
              label: e?.full_description || e?.service_name,
            }))}
            labelRender={(options: any) => {
              const option: any = (
                shippingQuoteFees?.length ? shippingQuoteFees : []
              )?.find((e: any) => {
                return (
                  e?.courier_service?.id === options?.value ||
                  e?.service_id === options?.value ||
                  e?.service_code === options?.value
                );
              });

              if (option) {
                return (
                  <div className="flex gap-x-2 items-center">
                    <div className="grid gap-1">
                      <Typography.Text strong>
                        {option?.courier_name || option?.courier_service?.name}{" "}
                        | {option?.total_charge} ( AUD)
                      </Typography.Text>
                      <Typography.Text className=" ">
                        {option?.service_name || option?.full_description}
                      </Typography.Text>
                    </div>
                  </div>
                );
              }
            }}
            optionRender={(option: any) => {
              return (
                <div className="flex gap-x-2 items-center">
                  <div className="grid gap-1">
                    <Typography.Text>
                      {option?.data?.courier_name ||
                        option?.data?.courier_service?.name}{" "}
                      |{" "}
                      <span className="font-semibold">
                        {option?.data?.total_charge} (
                        {option?.data?.currency || "EUR"} )
                      </span>
                    </Typography.Text>
                    <Typography.Text className="text-gray-400">
                      {option?.data?.service_name ||
                        option?.data?.full_description}
                    </Typography.Text>
                  </div>
                </div>
              );
            }}
            value={
              watchedValues?.rate?.service_code ||
              order?.shipping?.rate?.service_code
            }
            onSelect={(_, options?: any) => {
              setValue("rate", {
                service_id: options?.value || options?.service_id,
                courier_id:
                  options?.courier_service?.courier_id || options?.courier_id,
                courier_name:
                  options?.courier_service?.name || options?.courier_name,
                courier_logo_url: options?.courier_logo_url,
                total_charge: options?.total_charge,
                full_description: options?.full_description,
                sales_tax: options?.sales_tax,
                shipment_charge: options?.shipment_charge,
                shipment_charge_total: options?.shipment_charge_total,
                fees: options?.fees,
                currency: options?.currency,
              });
            }}
          />
        </div>
      </div>
    </>
  );
};

export default USDomesticShipping;
