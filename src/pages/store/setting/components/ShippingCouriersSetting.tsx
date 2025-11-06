import { useGetShippingCouriersQuery } from "@/hooks/shipping";
import { updateExcludedCouriers } from "@/services/store/store.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import { Image, List, message, Switch, Typography } from "antd";
import { get, uniq } from "lodash";
import React, { useCallback, useEffect, useState } from "react";
import { useRecoilValue } from "recoil";

const ShippingCouriersSetting = () => {
  const store = useRecoilValue(CurrentStoreState);

  const [excludedCouriers, setExcludedCouriers] = useState<any>([]);

  const { data: couriers, isLoading } = useGetShippingCouriersQuery(
    { country: store?.setting?.country },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.setting?.country,
    }
  );

  const updateExcludedCouriersMutation = useMutation({
    mutationFn: updateExcludedCouriers,
    onSuccess: (_, { payload }) => {
      const excludedCouriers = get(payload, "excludedCouriers");
      setExcludedCouriers(excludedCouriers);
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Update payment failed");
    },
  });

  const handleUpdateExcludedCouriers = useCallback(
    (value: boolean, courierId: string) => {
      const temp = excludedCouriers?.filter((id: string) => id !== courierId);
      if (!value) {
        temp.push(courierId);
      }

      const request = {
        excludedCouriers: uniq(temp),
      };
      updateExcludedCouriersMutation.mutate({
        storeId: store?.id as string,
        payload: {
          ...request,
        },
      });
    },
    [excludedCouriers, store?.id, updateExcludedCouriersMutation]
  );

  useEffect(() => {
    setExcludedCouriers(store?.setting?.excludedCouriers || []);
  }, [store?.setting?.excludedCouriers]);

  return (
    <div>
      <List
        dataSource={couriers?.data || []}
        loading={isLoading}
        renderItem={(item: any) => {
          return (
            <List.Item
              extra={
                <Switch
                  checked={!excludedCouriers?.includes(item?.id)}
                  onChange={(value: boolean) => {
                    handleUpdateExcludedCouriers(value, item?.id);
                  }}
                  loading={updateExcludedCouriersMutation.isPending}
                />
              }
            >
              <List.Item.Meta
                className="!items-center"
                avatar={
                  <Image
                    width={50}
                    className="object-cover"
                    src={item?.logo_url}
                  />
                }
                title={
                  <div className="flex gap-1">
                    <Typography.Text strong>
                      {item?.umbrella_name}
                    </Typography.Text>
                  </div>
                }
              />
            </List.Item>
          );
        }}
      />
    </div>
  );
};

export default ShippingCouriersSetting;
