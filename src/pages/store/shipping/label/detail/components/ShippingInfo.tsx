import { useGetHsCodesQuery } from "@/hooks/setting";
import { AUS_STATES } from "@/services/base/base.enum";
import { createLabelShipment } from "@/services/shipping/shipping.api";
import { IShippingPackageItem } from "@/services/shipping/shipping.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { EyeOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button, Card, Divider, message, Typography } from "antd";
import { FC, Fragment, useCallback } from "react";
import { useRecoilValue } from "recoil";

interface ShippingInfoProps {
  data?: any;
}

const ShippingInfo: FC<ShippingInfoProps> = ({ data }) => {
  const store = useRecoilValue(CurrentStoreState);
  const navigate = useNavigate({ from: "/_authenticated/$slug/orders" });
  const { data: hsCodes } = useGetHsCodesQuery({
    refetchOnWindowFocus: false,
  });

  const handleCreateShipmentMutate = useMutation({
    mutationFn: createLabelShipment,
    onSuccess: () => {
      message.success("Create shipment success");
      navigate({
        to: `/$slug/shipping/labels/${data?.code}`,
      });
    },
    onError: () => {
      message.error("Create shipment failed");
    },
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
          <div className="col-span-2">
            <Typography.Text strong>Tracking code:</Typography.Text>
            <Typography.Text copyable> {data?.code}</Typography.Text>
          </div>
          <div className="flex gap-1">
            <Typography.Text strong>Direct type: </Typography.Text>
            <Typography.Text>{data?.directType}</Typography.Text>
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
                {data?.packages?.map((packageInfo: any, index: number) => (
                  <Fragment key={index}>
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
                      {packageInfo?.items?.map(
                        (itemInfo: any, index: number) => (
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
                        )
                      )}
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
                  {
                    AUS_STATES?.find(
                      (item) => item.value === data?.sender?.state
                    )?.label
                  }
                </div>
                <div>
                  <Typography.Text strong>Phone number: </Typography.Text>
                  +61 {data?.sender?.phoneNumber}
                </div>
                <div>
                  <Typography.Text strong>Postal code: </Typography.Text>
                  {data?.sender?.postalCode || data?.sender?.postCode}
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
                  {
                    AUS_STATES?.find(
                      (item) => item.value === data?.receiver?.state
                    )?.label
                  }
                </div>
                <div>
                  <Typography.Text strong>Phone number: </Typography.Text>
                  <Typography.Text copyable>
                    +61 {data?.receiver?.phoneNumber}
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
              title={<Typography.Text strong>Shipping Info</Typography.Text>}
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

              <Divider className="my-5" />
              {data?.directType === "EU-EU" &&
                data?.rate &&
                !data?.shipment && (
                  <Button
                    loading={handleCreateShipmentMutate.isPending}
                    onClick={() =>
                      handleCreateShipmentMutate.mutate({
                        code: data?.code,
                        options: {
                          storeId: store?.id,
                        },
                      })
                    }
                  >
                    Create shipment
                  </Button>
                )}
              {data?.directType === "EU-EU" && data?.shippingLabel?.url && (
                <Link to={`${data?.shippingLabel?.url}`} target="_blank">
                  <div className="flex items-center gap-x-1">
                    <EyeOutlined />
                    <span>Print label</span>
                  </div>
                </Link>
              )}
            </Card>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ShippingInfo;
