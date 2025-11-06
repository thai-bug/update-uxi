import { SyncOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Avatar, Button, message, Select, Typography } from "antd";
import { FC, useMemo, useState } from "react";
import converts from "convert-units";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import { getQuoteShippingFees } from "@/services/shipping/shipping.api";
import { SHIPPING_PROVIDER } from "@/services/shipping/shipping.enum";
import { uniqueId } from "lodash";

interface AURetailDomesticShippingProps {
  origin?: any;
  destination?: any;
  provider?: SHIPPING_PROVIDER;
  products?: any[];
  shippingQuote?: any;
  onChange?: (value: any) => void;
}

const AURetailDomesticShipping: FC<AURetailDomesticShippingProps> = ({
  origin,
  destination,
  provider,
  products,
  shippingQuote,
  onChange,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  // const values = watch();

  const [rates, setRates] = useState([]);

  const rateOptions = useMemo(() => {
    if (rates?.length) {
      return rates;
    }

    return shippingQuote
      ? [
          {
            courier_service: {
              id: shippingQuote?.service_id,
              logo: shippingQuote?.courier_logo_url,
              courier_id: shippingQuote?.courier_id,
              name: shippingQuote?.courier_name,
            },
            full_description: shippingQuote?.full_description,
            total_charge: shippingQuote?.total_charge,
            fees: shippingQuote?.fees,
            currency: shippingQuote?.currency,
          },
        ]
      : [];

    // if (isEdit) {
    //   return [order?.shipping?.rate];
    // }
  }, [rates, shippingQuote]);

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
    const packageItems = products?.map((product) => ({
      ...product,
      weight: converts(product?.weight || 0)
        ?.from("g")
        .to("kg"),
    }));

    getQuoteShippingFeesMutate.mutate({
      payload: {
        origin,
        destination,
        packages: [
          {
            code: uniqueId(),
            items: packageItems,
            weight: packageItems?.reduce((acc, cur) => acc + cur?.weight, 0),
            length: 10,
            width: 10,
            height: 10,
          },
        ],
      },
      options: {
        provider,
      },
    });
  };

  return (
    <Select
      suffixIcon={
        <Button
          loading={getQuoteShippingFeesMutate.isPending}
          icon={<SyncOutlined />}
          onClick={handleGetRate}
        />
      }
      className="w-full min-h-20"
      options={rateOptions?.map((e: any) => ({
        ...e,
        value: e?.courier_service?.id,
      }))}
      labelRender={(options: any) => {
        const option: any = rateOptions?.find(
          (e: any) => e.courier_service?.id === options?.value
        );

        return (
          <div className="flex gap-x-2 items-center">
            <Avatar src={option?.courier_service?.logo || ""} />
            <div className="grid gap-1">
              <Typography.Text strong>
                {option?.courier_service?.name} | {option?.total_charge} (
                {store?.currency || "AUD"} )
              </Typography.Text>
              <Typography.Text className=" ">
                {option?.full_description}
              </Typography.Text>
            </div>
          </div>
        );
      }}
      optionRender={(option: any) => {
        return (
          <div className="flex gap-x-2 items-center">
            <Avatar src={option?.data?.courier_service?.logo || ""} />
            <div className="grid gap-1">
              <Typography.Text>
                {option?.data?.courier_service?.name} |{" "}
                <span className="font-semibold">
                  {option?.data?.total_charge} ({store?.currency || "AUD"} )
                </span>
              </Typography.Text>
              <Typography.Text className="text-gray-400">
                {option?.data?.full_description}
              </Typography.Text>
            </div>
          </div>
        );
      }}
      placeholder={"Quote shipping fees"}
      value={shippingQuote?.service_id}
      onChange={(_, option: any) => {
        switch (provider) {
          case SHIPPING_PROVIDER.EASY_SHIP:
            onChange?.({
              courier_id: option?.courier_service?.courier_id,
              courier_logo_url: option?.courier_service?.logo,
              courier_name: option?.courier_service?.name,
              service_id: option?.courier_service?.id,
              full_description: option?.full_description,
              total_charge: option?.total_charge,
              fees: option?.fees,
              currency: option?.currency,
            });
            break;
        }
      }}
    />
  );
};

export default AURetailDomesticShipping;
