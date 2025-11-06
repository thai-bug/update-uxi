import { useQuoteOrderFees } from "@/hooks/order";
import { ORDER_TYPE } from "@/services/order/order.enum";
import { CurrentStoreState } from "@/services/store/store.state";
import {
  Card,
  Descriptions,
  DescriptionsProps,
  Divider,
  message,
  Radio,
  Space,
  Typography,
} from "antd";
import { cloneDeep, round } from "lodash";
import { useEffect, useMemo, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { useRecoilValue } from "recoil";

const OrderFees = () => {
  const store = useRecoilValue(CurrentStoreState);
  const { watch, control, setValue } = useFormContext();
  const watchedValues = watch();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // const [_queriesQuoteFees, setQueriesQuoteFees] = useState({});
  // const quoteFeesCallback = useDebounceCallback(setQueriesQuoteFees);

  const enabledFetchQuoteFees = useMemo(() => {
    let isEnabled = false;

    switch (watchedValues?.type) {
      case ORDER_TYPE.DELIVERY:
        if (watchedValues?.delivery?.address?.address) {
          isEnabled = true;
        }

        break;

      case ORDER_TYPE.PICK_UP:
        isEnabled = true;
        break;

      default:
        break;
    }

    // if (!watchedValues?.products?.length) {
    //   isEnabled = false;
    // }

    return isEnabled;
  }, [watchedValues?.delivery?.address?.address, watchedValues?.type]);

  const totalItems = useMemo(() => {
    const temp = watchedValues?.products?.reduce((acc: number, item: any) => {
      const totalOptionsOfItem = item?.options?.reduce(
        (itemAcc: number, option: any) => {
          return itemAcc + option?.isDefault
            ? 0
            : option?.onlinePrice * option?.quantity;
        },
        0
      );

      return acc + (item?.onlinePrice + totalOptionsOfItem) * item?.quantity;
    }, 0);

    return round(temp, 0);
  }, [watchedValues?.products]);

  const { data, isLoading, isError, error } = useQuoteOrderFees(
    {
      type: "FOOD",
      storeId: store?.id,
      paymentType: "CARD",
      paymentProvider: "STRIPE",
      food: {
        total: totalItems,
        type: watchedValues?.type,
        delivery:
          watchedValues?.type === ORDER_TYPE.DELIVERY
            ? {
                address: watchedValues?.delivery?.address,
                provider: "UBER",
              }
            : undefined,
      },
    },
    {
      refetchOnWindowFocus: false,
      enabled: enabledFetchQuoteFees && !!store,
      retry: 0,
    }
  );

  const descriptionItems: DescriptionsProps["items"] = useMemo(() => {
    let deliveryFees = 0;
    const initItems = [
      {
        key: "totalItems",
        label: "Total Items",
        children: `$${round(totalItems / 100, 2)}`,
      },
    ];

    if (watchedValues?.type === ORDER_TYPE.DELIVERY) {
      // deliveryFees = data?.deliveryFees;
      setValue("delivery.duration", data?.duration);
      setValue("delivery.quoteId", data?.deliveryQuoteId);
      deliveryFees = data?.deliveryFees || 0;
      initItems.push({
        key: "deliveryFee",
        label: "Delivery fee",
        children: `$${round(deliveryFees / 100, 2)}`,
      });
    }

    initItems.push({
      key: "Total",
      label: "Total",

      children: `$${round((totalItems + deliveryFees) / 100, 2)}`,
    });

    return initItems;
  }, [
    data?.deliveryFees,
    data?.deliveryQuoteId,
    data?.duration,
    setValue,
    totalItems,
    watchedValues?.type,
  ]);

  // useEffect(() => {
  //   quoteFeesCallback((prev) => ({
  //     ...prev,
  //     type: watchedValues?.type,
  //     address: watchedValues?.delivery?.address,
  //     placeId: watchedValues?.delivery?.placeId,
  //     net: (totalItems || 0) * 100,
  //   }));
  // }, [
  //   watchedValues?.delivery,
  //   watchedValues?.type,
  //   watchedValues?.delivery?.address,
  //   watchedValues?.delivery?.placeId,
  //   quoteFeesCallback,
  //   totalItems,
  // ]);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (isError) {
      const clonedError: any = cloneDeep(error);
      const errorMessage =
        clonedError?.response?.data?.message || "Get quote fees failed";
      message.error(errorMessage);

      setValue("isCreatable", false);
      setErrorMessage(errorMessage);

      return;
    }

    setValue("isCreatable", true);
    setErrorMessage("");
  }, [error, isError, isLoading, setValue]);

  return (
    <Card title="Total order" loading={isLoading}>
      {errorMessage && (
        <span className="text-red-500 text-sm">{errorMessage}</span>
      )}
      <Descriptions items={descriptionItems} column={1} />
      <Divider />

      <Typography.Text strong>Payment options</Typography.Text>
      <br />
      <Space direction="vertical">
        <Controller
          name="paymentOption"
          defaultValue={"FULL"}
          control={control}
          render={({ field }) => {
            return (
              <Radio.Group
                className="flex flex-col gap-2"
                {...field}
                options={[
                  {
                    value: "FULL",
                    label: (
                      <div>
                        {" "}
                        <Typography.Text strong>
                          Pay full amount of order
                        </Typography.Text>
                        <Typography className="text-sm text-gray-500">
                          User have to pay full amount of order. Included: total
                          items amount, delivery fees,...{" "}
                        </Typography>
                      </div>
                    ),
                    style: {
                      display: "flex",
                      alignItems: "start",
                    },
                  },
                  {
                    value: "FEES",
                    label: (
                      <div>
                        <Typography.Text strong>
                          Pay fees of order
                        </Typography.Text>
                        <Typography className="text-sm text-gray-500">
                          User just pay fees of order
                        </Typography>
                      </div>
                    ),
                    style: {
                      display: "flex",
                      alignItems: "start",
                    },
                  },
                ]}
              />
            );
          }}
        />
      </Space>
    </Card>
  );
};

export default OrderFees;
