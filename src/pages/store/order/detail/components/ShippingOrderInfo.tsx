import { useGetHsCodesQuery } from "@/hooks/setting";
import { AUS_STATES } from "@/services/base/base.enum";
import { IShipping } from "@/services/order/order.type";
import { IShippingPackageItem } from "@/services/shipping/shipping.type";
import { dayjs } from "@/utils/dayjs";
import { Card, Divider, Typography } from "antd";
import { FC, Fragment, useCallback } from "react";

interface OrderShippingInfoProps {
  data?: IShipping;
}

const OrderShippingInfo: FC<OrderShippingInfoProps> = ({ data }) => {
  const { data: hsCodes } = useGetHsCodesQuery({
    refetchOnWindowFocus: false,
  });

  const getHsCode = useCallback(
    (item: IShippingPackageItem) => {
      const hsCode = hsCodes?.find((item: any) => item?.id === item.hsCodeId);
      return `${hsCode?.name || item?.code} (${
        hsCode?.hs_code || item?.code
      } )`;
    },
    [hsCodes]
  );

  return (
    <div>
      <Card
        title={<Typography.Text strong>Shipping Information</Typography.Text>}
      >
        <div className="grid md:grid-cols-2 gap-2">
          <div className="flex gap-1 col-span-2">
            <Typography.Text strong>Tracking code:</Typography.Text>
            <Typography.Text copyable>{data?.code}</Typography.Text>
          </div>
          <div className="flex gap-1">
            <Typography.Text strong>Direct type: </Typography.Text>
            <Typography.Text>{data?.directType}</Typography.Text>
          </div>
          <div>
            <Typography.Text strong>Note: </Typography.Text>
            {data?.note}
          </div>
          <div>
            <Typography.Text strong>Client code: </Typography.Text>
            {data?.clientOrderCode}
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

          {!!data?.packages?.length && (
            <div className="col-span-2 ">
              <Card
                title={<Typography.Text strong>Package info</Typography.Text>}
              >
                {data?.packages?.map((packageInfo) => (
                  <Fragment key={packageInfo?.code}>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Typography.Text strong>Code: </Typography.Text>
                        {packageInfo?.code}
                      </div>
                      <div>
                        <Typography.Text strong>
                          Total weight (Kg):{" "}
                        </Typography.Text>
                        {packageInfo?.weight}
                      </div>
                      <div className="col-span-2 ">
                        <Typography.Text strong>Width (cm):</Typography.Text>{" "}
                        {packageInfo?.width}
                      </div>
                      <div className="col-span-2 ">
                        <Typography.Text strong>Height (cm):</Typography.Text>{" "}
                        {packageInfo?.height}
                      </div>
                      <div className="col-span-2 ">
                        <Typography.Text strong>Length (cm):</Typography.Text>{" "}
                        {packageInfo?.length}
                      </div>
                    </div>
                    <Divider />

                    <Card
                      title={
                        <Typography.Text strong>
                          Items ({packageInfo?.items?.length})
                        </Typography.Text>
                      }
                    >
                      {packageInfo?.items?.map((itemInfo, index) => (
                        <Fragment key={index}>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Typography.Text strong>Name:</Typography.Text>{" "}
                              {itemInfo?.name}
                            </div>

                            <div>
                              <Typography.Text strong>Code:</Typography.Text>{" "}
                              {getHsCode(itemInfo)}
                            </div>

                            <div>
                              <Typography.Text strong>
                                Weight (Kg):
                              </Typography.Text>{" "}
                              {itemInfo?.weight}
                            </div>

                            <div>
                              <Typography.Text strong>
                                Quantity:
                              </Typography.Text>{" "}
                              {itemInfo?.quantity}
                            </div>
                          </div>
                        </Fragment>
                      ))}
                    </Card>
                  </Fragment>
                ))}
              </Card>
            </div>
          )}

          <div className="col-span-2 lg:col-span-1">
            <Card title={<Typography.Text strong>Sender</Typography.Text>}>
              <div className="flex flex-col gap-1">
                <div>
                  <Typography.Text strong>Name: </Typography.Text>
                  {data?.sender?.name}
                </div>
                <div>
                  <Typography.Text strong>State: </Typography.Text>
                  {AUS_STATES?.find(
                    (item) => item.value === data?.sender?.state
                  )?.label || data?.sender?.state}
                </div>
                <div>
                  <Typography.Text strong>Phone number: </Typography.Text>
                  {data?.sender?.dialCode
                    ? `${data?.sender?.dialCode}${data?.sender?.phoneNumber}`
                    : `+61${data?.sender?.phoneNumber}`}
                </div>
                <div>
                  <Typography.Text strong>Postal code: </Typography.Text>
                  {data?.sender?.postalCode || data?.sender?.postCode}
                </div>
                <div>
                  <Typography.Text strong>Email: </Typography.Text>
                  {data?.sender?.email}
                </div>
                <div>
                  <Typography.Text strong>Suburb: </Typography.Text>
                  {data?.sender?.suburb}
                </div>
                <div>
                  <Typography.Text strong>Address: </Typography.Text>
                  {data?.sender?.address}
                </div>
              </div>
            </Card>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <Card title={<Typography.Text strong>Receiver</Typography.Text>}>
              <div className="flex flex-col gap-1">
                <div>
                  <Typography.Text strong>Name: </Typography.Text>
                  {data?.receiver?.name}
                </div>
                <div>
                  <Typography.Text strong>State: </Typography.Text>
                  {AUS_STATES?.find(
                    (item) => item.value === data?.receiver?.state
                  )?.label || data?.receiver?.state}
                </div>
                <div>
                  <Typography.Text strong>Phone number: </Typography.Text>
                  <Typography.Text copyable>
                    {data?.receiver?.dialCode
                      ? `${data?.receiver?.dialCode}${data?.receiver?.phoneNumber}`
                      : `+61${data?.receiver?.phoneNumber}`}
                  </Typography.Text>
                </div>
                <div>
                  <Typography.Text strong>Postal code: </Typography.Text>
                  {data?.receiver?.postalCode || data?.receiver?.postCode}
                </div>
                <div>
                  <Typography.Text strong>Email: </Typography.Text>
                  <Typography.Text copyable>
                    {data?.receiver?.email}
                  </Typography.Text>
                </div>
                <div>
                  <Typography.Text strong>Suburb: </Typography.Text>
                  {data?.receiver?.suburb}
                </div>
                <div>
                  <Typography.Text strong>Address: </Typography.Text>
                  <Typography.Text copyable>
                    {data?.receiver?.address}
                  </Typography.Text>
                </div>
              </div>
            </Card>
          </div>

          <div className="col-span-2">
            <Card
              title={<Typography.Text strong>Courier Info</Typography.Text>}
            >
              <div className="flex flex-col gap-1">
                <div>
                  <Typography.Text strong>Courier name: </Typography.Text>
                  {data?.rate?.courier_name}
                </div>
                <div>
                  <Typography.Text strong>Service name: </Typography.Text>
                  {data?.rate?.service_name}
                </div>
                <div>
                  <Typography.Text strong>Shipping fees: </Typography.Text>
                  {data?.rate?.total_charge}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default OrderShippingInfo;
