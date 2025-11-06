import { updatePaymentMethods } from "@/services/store/store.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { BUSINESS_TYPE } from "@/utils/enums";
import { useMutation } from "@tanstack/react-query";
import { Image, List, message, Switch, Tag, Typography } from "antd";
import { round } from "lodash";
import { useCallback, useEffect, useState } from "react";
import { useRecoilValue } from "recoil";

const PaymentMethodsSetting = () => {
  const store = useRecoilValue(CurrentStoreState);
  const [paymentMethods, setPaymentMethods] = useState<any>([]);

  const updatePaymentMethodsMutation = useMutation({
    mutationFn: updatePaymentMethods,
    onSuccess: (_, variables) => {
      const { payload: paymentMethod } = variables;

      setPaymentMethods((prev: any[]) => {
        const temp = prev?.map((item) => {
          if (item?.type === paymentMethod?.type) {
            return {
              ...item,
              ...paymentMethod,
            };
          }

          return item;
        });

        return temp;
      });
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Update payment failed");
    },
  });

  const handleUpdatePaymentMethods = useCallback(
    (value: any, paymentMethodType: string) => {
      const newPaymentMethod: Record<any, any> =
        store?.setting?.paymentMethods?.find(
          (item) => item?.type === paymentMethodType
        );

      if (!newPaymentMethod) {
        return;
      }

      updatePaymentMethodsMutation.mutate({
        storeId: store?.id as string,
        payload: {
          ...newPaymentMethod,
          isEnabled: value,
        },
      });
    },
    [store?.id, store?.setting?.paymentMethods, updatePaymentMethodsMutation]
  );

  useEffect(() => {
    setPaymentMethods(store?.setting?.paymentMethods || []);
  }, [store?.setting?.paymentMethods]);

  return (
    <List
      dataSource={paymentMethods || []}
      renderItem={(item: any) => {
        return (
          <List.Item
            extra={
              <Switch
                checked={item?.isEnabled && !item?.isLocked}
                onChange={(value: boolean) => {
                  handleUpdatePaymentMethods(value, item?.type);
                }}
                disabled={
                  updatePaymentMethodsMutation.isPending || item?.isLocked
                }
              />
            }
          >
            <List.Item.Meta
              className="!items-center"
              avatar={
                <Image width={50} className="object-cover" src={item?.icon} />
              }
              title={
                <div className="flex gap-1">
                  <Typography.Text strong>{item?.title}</Typography.Text>
                  {item?.isLocked && <Tag color="red">Locked</Tag>}
                </div>
              }
              description={
                <div className="grid">
                  {store?.businessType === BUSINESS_TYPE.RETAIL && (
                    <div className="grid gap-1">
                      <Typography.Text>
                        Percent: {item?.fee?.percent}%
                      </Typography.Text>
                      <Typography.Text>
                        Fixed: {round(item?.fee?.amount / 100, 2)}
                      </Typography.Text>
                    </div>
                  )}

                  {store?.businessType === BUSINESS_TYPE.RESTAURANT && (
                    <div className="grid gap-1">
                      <Typography.Text>
                        Delivery: {item?.deliveryFee?.percent}%
                      </Typography.Text>
                      <Typography.Text>
                        Pickup: {item?.pickupFee?.percent}% +{" "}
                        {round(item?.pickupFee?.amount / 100, 2)}
                      </Typography.Text>
                    </div>
                  )}
                </div>
              }
            />
          </List.Item>
        );
      }}
    />
  );
};

export default PaymentMethodsSetting;
