import { IShippingOrderForm } from "@/services/order/order.type";
import { SyncOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Avatar, Button, message, Select, Typography } from "antd";
import { FC, useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import converts from "convert-units";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import { getQuoteShippingFees } from "@/services/shipping/shipping.api";
import { SHIPPING_PROVIDER } from "@/services/shipping/shipping.enum";

interface AUDomesticDeliveryProps extends IShippingOrderForm {
  type: string;
  selectedWarehouse?: any;
}

const AUDomesticDelivery: FC<AUDomesticDeliveryProps> = ({
  type,
  selectedWarehouse,
  order,
  isEdit,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const { watch, setValue } = useFormContext();
  const values = watch();

  const [rates, setRates] = useState([]);

  const rateOptions = useMemo(() => {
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

  const handleGetRate = () => {
    let origin = null;
    let destination = null;

    switch (type) {
      case "VN-AU":
        origin = {
          address: selectedWarehouse?.address,
          state: selectedWarehouse?.state,
          suburb: selectedWarehouse.suburb,
          postCode: selectedWarehouse.postCode,
        };
        destination = {
          address: values?.receiver?.address,
          addressLine2: values?.receiver?.addressLine2,
          state: values?.receiver?.state,
          postCode: values?.receiver?.postalCode || values?.receiver?.postCode,
          suburb: values?.receiver?.suburb,
        };

        break;

      case "AU-VN":
        destination = {
          address: selectedWarehouse?.address,
          state: selectedWarehouse?.state,
          suburb: selectedWarehouse.suburb,
          postCode: selectedWarehouse.postCode || selectedWarehouse.postalCode,
        };
        origin = {
          address: values?.sender?.address,
          addressLine2: values?.sender?.addressLine2,
          state: values?.sender?.state,
          postCode: values?.sender?.postalCode || values?.sender?.postCode,
          suburb: values?.sender?.suburb,
        };
        break;

      case "AU-AU":
        origin = {
          address: values?.sender?.address,
          state: values?.sender?.state,
          postCode: values?.sender?.postalCode || values?.sender?.postCode,
          suburb: values?.sender?.suburb,
          country: "AU",
        };

        destination = {
          address: values?.receiver?.address,
          addressLine2: values?.receiver?.addressLine2,
          state: values?.receiver?.state,
          postCode: values?.receiver?.postalCode || values?.receiver?.postCode,
          suburb: values?.receiver?.suburb,
          country: "AU",
        };
        break;
    }

    getQuoteShippingFeesMutate.mutate({
      payload: {
        origin,
        destination,
        packages:
          values.packages?.map((e: any) => ({
            ...e,
            weight: converts(e?.weight)?.from("g").to("kg"),
            items: e?.items?.map((item: any) => ({
              ...item,
              weight: converts(item?.weight)?.from("g").to("kg"),
            })),
          })) || [],
      },
      options: {
        provider: SHIPPING_PROVIDER.SHIP_ENGINE,
      },
    });
  };

  return (
    <div className="grid gap-y-2">
      <div>
        <Select
          suffixIcon={
            <Button
              loading={getQuoteShippingFeesMutate.isPending}
              icon={<SyncOutlined />}
              onClick={handleGetRate}
            />
          }
          className="w-full !h-20"
          options={rateOptions?.map((e: any) => ({
            ...e,
            value: e?.service_code,
            label: e?.service_name,
          }))}
          labelRender={(options: any) => {
            const option: any = (
              rates?.length ? rates : [order?.shipping?.rate]
            )?.find((e: any) => e.service_code === options?.value);

            return (
              <div className="flex gap-x-2 items-center">
                <Avatar src={option?.courier_logo_url || ""} />
                <div className="grid gap-1">
                  <Typography.Text strong>
                    {option?.courier_name} | {option?.total_charge} (
                    {store?.currency || "AUD"} )
                  </Typography.Text>
                  <Typography.Text className=" ">
                    {option?.service_name}
                  </Typography.Text>
                </div>
              </div>
            );
          }}
          optionRender={(option: any) => {
            return (
              <div className="flex gap-x-2 items-center">
                <Avatar src={option?.data?.courier_logo_url || ""} />
                <div className="grid gap-1">
                  <Typography.Text>
                    {option?.data?.courier_name} |{" "}
                    <span className="font-semibold">
                      {option?.data?.total_charge} ({store?.currency || "AUD"} )
                    </span>
                  </Typography.Text>
                  <Typography.Text className=" ">
                    {option?.data?.service_name}
                  </Typography.Text>
                </div>
              </div>
            );
          }}
          placeholder={"Quote shipping fees"}
          value={
            values?.rate?.service_code || order?.shipping?.rate?.service_code
          }
          onSelect={(e) => {
            const selectedRate: any = rates?.find(
              (rate: any) => rate.service_code === e
            );
            if (!selectedRate) {
              return;
            }
            selectedRate.id = e;
            switch (type) {
              case "VN-AU":
                setValue("receiver.domesticCourier", { ...selectedRate });
                break;

              case "AU-VN":
                setValue("sender.domesticCourier", { ...selectedRate });
                break;

              case "AU-AU":
                setValue("rate", {
                  // courier_id: selectedRate?.courier_id,
                  // courier_name: selectedRate?.courier_name,
                  // courier_logo_url: selectedRate?.courier_logo_url,
                  // total_charge: selectedRate?.total_charge,
                  // full_description: selectedRate?.full_description,
                  // sales_tax: selectedRate?.sales_tax,
                  // shipment_charge: selectedRate?.shipment_charge,
                  // shipment_charge_total: selectedRate?.shipment_charge_total,

                  service_code: selectedRate?.service_code,
                  service_name: selectedRate?.service_name,
                  total_charge: selectedRate?.total_charge,
                  courier_id: selectedRate?.carrier_id,
                  courier_name: selectedRate?.courier_name,
                  fees: selectedRate?.fees,
                  currency: selectedRate?.currency || "AUD",
                });
                break;
            }
          }}
        />
      </div>
    </div>
  );
};

export default AUDomesticDelivery;
