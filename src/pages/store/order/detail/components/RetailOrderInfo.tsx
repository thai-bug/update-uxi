import { useGetShippingRateDetailQuery } from "@/hooks/shipping";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { convertNumber } from "@/utils/number";
import { convertNumberWithCommas } from "@/utils/string";
import { Card, Divider, Image, InputNumber, List, Tag, Typography } from "antd";
import convert from "convert-units";
import { max, round } from "lodash";
import { FC, useCallback, useMemo } from "react";
import { useRecoilValue } from "recoil";

interface RetailOrderInfoProps {
  data?: any;
}

const RetailOrderInfo: FC<RetailOrderInfoProps> = ({ data }) => {
  const store = useRecoilValue(CurrentStoreState);
  const totalPrice = useMemo(() => {
    return data?.products?.reduce(
      (total: number, item: any) => total + item?.price,
      0
    );
  }, [data?.products]);

  const totalWeight = useMemo(() => {
    return data?.products?.reduce(
      (total: number, item: any) => total + item?.weight,
      0
    );
  }, [data?.products]);

  const { data: shippingRate } = useGetShippingRateDetailQuery(
    data?.shippingRateCode,
    {
      storeId: store?.id,
      isGettingShippingZone: true,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!data?.shippingRateCode && !!store?.id,
    }
  );

  const renderConditionValueShippingRate = useCallback((data: any) => {
    let conditionText = "";

    switch (data?.conditionType) {
      case "ITEM_WEIGHT": {
        conditionText = `${convert(data?.minCondition).from("g").to("kg")}kg ${
          data?.maxCondition
            ? `- ${convert(data?.maxCondition).from("g").to("kg")}kg`
            : " and up"
        }`;

        break;
      }

      case "ITEM_PRICE": {
        const roundedMin = round(
          max([data?.minCondition, 0]) / 100,
          2
        ).toString();

        const roundedMax = data?.maxCondition
          ? `-$${round(data?.maxCondition / 100, 2)}`
          : " and up";

        conditionText = `$${roundedMin}${roundedMax}`;

        break;
      }
    }

    return conditionText;
  }, []);

  return (
    <div className="grid gap-2">
      <Card title="Buyer info">
        <div className="flex flex-col lg:flex-row  lg:justify-between">
          <div className="flex gap-1">
            <Typography.Text strong>Name:</Typography.Text>
            <Typography.Text>{data?.buyer?.name}</Typography.Text>
            //{" "}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-1 lg:justify-between">
          <div className="flex gap-1">
            <Typography.Text strong>Email:</Typography.Text>
            {data?.buyer?.email && (
              <Typography.Text copyable>{data?.buyer?.email}</Typography.Text>
            )}
          </div>

          <div className="flex gap-1">
            <Typography.Text strong>Phone number:</Typography.Text>
            <Typography.Text copyable>
              {data?.buyer?.phoneNumber}
            </Typography.Text>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-1 lg:justify-between">
          <div className="flex gap-1">
            <Typography.Text strong>Address:</Typography.Text>
            <Typography.Text copyable>
              {data?.buyer?.address?.address}
            </Typography.Text>
          </div>

          <div className="flex  gap-1">
            <Typography.Text strong>State:</Typography.Text>
            <Typography.Text>{data?.buyer?.address?.state}</Typography.Text>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-1 lg:justify-between">
          <div className="flex gap-1">
            <Typography.Text strong>Suburb:</Typography.Text>
            <Typography.Text>{data?.buyer?.address?.suburb}</Typography.Text>
          </div>

          <div className="flex  gap-1">
            <Typography.Text strong>Postal code:</Typography.Text>
            <Typography.Text>
              {data?.buyer?.address?.postalCode}
            </Typography.Text>
          </div>
        </div>

        {data?.minExpectedDate && (
          <div className="col-span-2 ">
            <Typography.Text strong>Expected Delivery date: </Typography.Text>
            <Typography.Text italic>
              {dayjs(data?.minExpectedDate).format("DD/MM")} -{" "}
              {dayjs(data?.maxExpectedDate).format("DD/MM/YYYY")}
            </Typography.Text>
          </div>
        )}
      </Card>

      <Card title="Products">
        <List
          dataSource={data?.products || []}
          renderItem={(item: any) => {
            return (
              <List.Item
                actions={[
                  <InputNumber
                    disabled
                    min={1}
                    value={item?.quantity}
                    controls={false}
                    placeholder="Quantity"
                    size="middle"
                  />,
                  <div className="min-w-20">
                    <Typography.Text>
                      $
                      {convertNumberWithCommas(
                        ((item?.price || 0) * item?.quantity) / 100
                      )}
                    </Typography.Text>
                  </div>,
                  <div className="min-w-20">
                    <Typography.Text>
                      {convertNumberWithCommas(
                        convert((item?.model?.weight || 0) * item?.quantity)
                          .from("g")
                          .to("kg")
                      )}
                      kg
                    </Typography.Text>
                  </div>,
                ]}
                // extra={
                //   <div className="flex items-center gap-1">
                //     <Button
                //       onClick={() => {
                //         const currentQuantity = get(fields[index], "quantity", 1);
                //         update(
                //           index,
                //           set(fields[index], "quantity", currentQuantity - 1)
                //         );
                //       }}
                //       icon={<CloseCircleFilled />}
                //     />
                //     {item?.quantity}
                //   </div>
                // }
              >
                <List.Item.Meta
                  avatar={
                    <Image
                      preview={false}
                      src={item?.image || "/images/product-placeholder.png"}
                      width={50}
                    />
                  }
                  title={<Typography.Text strong>{item?.name}</Typography.Text>}
                  description={
                    <div>
                      <Tag>{item?.model?.name}</Tag>
                    </div>
                  }
                />
              </List.Item>
            );
          }}
        />

        <Divider />

        <div className="flex flex-col lg:flex-row gap-1 lg:justify-between">
          <div className="flex gap-1">
            <Typography.Text strong>Total Weight:</Typography.Text>
            <Typography.Text>
              {convertNumberWithCommas(convert(totalWeight).from("g").to("kg"))}
              kg
            </Typography.Text>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-1 lg:justify-between">
          <div className="flex gap-1">
            <Typography.Text strong>Total:</Typography.Text>
            <Typography.Text>
              ${convertNumberWithCommas(convertNumber(totalPrice))}
            </Typography.Text>
          </div>
        </div>

        <Divider />

        <div className="flex flex-col lg:flex-row gap-1 lg:justify-between">
          <div className="flex gap-1">
            <Typography.Text strong>Note:</Typography.Text>
            <Typography.Text className="text-gray-500">
              {data?.note}
            </Typography.Text>
          </div>
        </div>
      </Card>

      {!!shippingRate && (
        <Card title={<Typography.Text strong>Shipping Rate</Typography.Text>}>
          <div className="grid gap-1">
            <div className="flex flex-col md:justify-between md:flex-row gap-1">
              <div>
                <Typography.Text strong>Name: </Typography.Text>
                <Typography.Text>{shippingRate?.name}</Typography.Text>
              </div>

              <div>
                <Typography.Text strong>Type: </Typography.Text>
                <Typography.Text>
                  {shippingRate?.type === "FLAT" ? "Flat Rate" : "Courier App"}
                </Typography.Text>
              </div>
            </div>

            <div className="flex flex-col md:justify-between md:flex-row gap-1">
              <div>
                <Typography.Text strong>Condition type: </Typography.Text>
                <Typography.Text>
                  {shippingRate?.conditionType === "ITEM_PRICE"
                    ? "Item Price"
                    : "Item Weight"}
                </Typography.Text>
              </div>

              <div>
                <Typography.Text strong>Condition: </Typography.Text>
                <Typography.Text>
                  {renderConditionValueShippingRate(shippingRate)}
                </Typography.Text>
              </div>
            </div>

            <div className="flex flex-col md:justify-between md:flex-row gap-1">
              <div>
                <Typography.Text strong>Price: </Typography.Text>
                <Typography.Text>
                  $
                  {convertNumberWithCommas(
                    convertNumber(shippingRate?.price || 0)
                  )}
                </Typography.Text>
              </div>

              <div>
                <Typography.Text strong>
                  Expected Delivery Days:{" "}
                </Typography.Text>
                <Typography.Text>
                  {shippingRate?.minExpectedDays} -{" "}
                  {shippingRate?.maxExpectedDays} days
                </Typography.Text>
              </div>
            </div>

            <div className="flex flex-col md:justify-between md:flex-row gap-1">
              <div>
                <Typography.Text strong>
                  Shipping zone country:{" "}
                </Typography.Text>
                <Typography.Text>
                  {shippingRate?.shippingZone?.country}
                </Typography.Text>
              </div>
              <div>
                <Typography.Text strong>Shipping zone name: </Typography.Text>
                <Typography.Text>
                  {shippingRate?.shippingZone?.name}
                </Typography.Text>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default RetailOrderInfo;
