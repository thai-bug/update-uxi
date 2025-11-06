import { useGetShippingRatesQuery } from "@/hooks/shipping";
import { CurrentStoreState } from "@/services/store/store.state";
import { PlusCircleOutlined } from "@ant-design/icons";
import { Button, List, Pagination, Tag, Typography } from "antd";
import { forwardRef, Ref, useImperativeHandle, useMemo, useState } from "react";
import { useRecoilValue } from "recoil";
import AddShippingRateModal from "./AddShippingRateModal";
import convert from "convert-units";
import { max, round } from "lodash";

interface ShippingZoneItemProps {
  data?: any;
}

const ShippingZoneItem = ({ data }: ShippingZoneItemProps, ref?: Ref<any>) => {
  const store = useRecoilValue(CurrentStoreState);

  const [openCreateModal, setOpenCreateModal] = useState(false);

  const [queries, setQueries] = useState<any>({
    page: 1,
    limit: 5,
    shippingZoneId: data?.id,
    storeId: store?.id,
  });

  const {
    data: shippingRates,
    isLoading,
    isFetching,
    isRefetching,
    refetch,
  } = useGetShippingRatesQuery(queries, {
    enabled: !!store?.id && !!data?.id,
    refetchOnWindowFocus: false,
  });

  const isEnabledCreateShippingRate = useMemo(() => {
    let isEnabled = true;

    if (data?.type === "INTERNATIONAL" && !!shippingRates?.data?.length) {
      isEnabled = false;
    }

    return isEnabled;
  }, [data?.type, shippingRates?.data?.length]);

  useImperativeHandle(ref, () => ({
    refetch: () => {
      refetch();
    },
    isLoading: isLoading || isRefetching || isFetching,
  }));

  return (
    <>
      <List
        loading={isLoading}
        dataSource={shippingRates?.data || []}
        rowKey={"id"}
        renderItem={(item) => {
          let conditionText = "";

          switch (item?.conditionType) {
            case "ITEM_WEIGHT":
              conditionText = ` • ${convert(item?.minCondition).from("g").to("kg")}kg ${
                item?.maxCondition
                  ? `- ${convert(item?.maxCondition).from("g").to("kg")}kg`
                  : " and up"
              }`;
              break;

            case "ITEM_PRICE": {
              const roundedMin = round(
                max([item?.minCondition, 0]) / 100,
                2
              ).toString();

              const roundedMax = item?.maxCondition
                ? `-$${round(item?.maxCondition / 100, 2)}`
                : " and up";

              conditionText = ` • $${roundedMin}${roundedMax}`;
              break;
            }
          }

          const shippingDate = `${item?.minExpectedDays || ""} - ${item?.maxExpectedDays || ""}`;

          return (
            <List.Item>
              <div className="flex justify-between items-center !w-full">
                <div className="flex flex-col gap-2">
                  <Typography.Text strong>
                    {item?.name}{" "}
                    <>
                      {shippingDate?.replace("-", "") &&
                        ` (${shippingDate} days) `}
                    </>
                  </Typography.Text>
                  <Typography.Text className="text-gray-400">
                    {item?.description}
                    {conditionText}
                  </Typography.Text>
                </div>

                {item?.type === "COURIER_APP" ? (
                  <Tag color="gray">Courier rate</Tag>
                ) : !item?.price ? (
                  <Tag color="green-inverse">Free</Tag>
                ) : (
                  <Tag color="blue-inverse">{`$${(item?.price / 100)?.toFixed(2)}`}</Tag>
                )}
              </div>
            </List.Item>
          );
        }}
        split
        footer={
          <div className="flex justify-between items-center">
            {isEnabledCreateShippingRate && (
              <Button
                size="small"
                type="link"
                icon={<PlusCircleOutlined />}
                onClick={() => setOpenCreateModal(true)}
              >
                Add shipping rate
              </Button>
            )}

            <Pagination
              size="small"
              current={queries.page}
              pageSize={queries.limit}
              total={shippingRates?.total}
              onChange={(page, limit) => {
                setQueries((prev: any) => ({ ...prev, page, limit }));
              }}
            />
          </div>
        }
      />

      <AddShippingRateModal
        open={openCreateModal}
        shippingZone={data}
        onClose={() => setOpenCreateModal(false)}
        onSuccess={() => {
          setOpenCreateModal(false);
          refetch();
        }}
      />
    </>
  );
};

export default forwardRef(ShippingZoneItem);
