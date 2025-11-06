import { convertNumberWithCommas } from "@/utils/string";
import { Space, Typography } from "antd";
import dayjs from "dayjs";
import ShippingStatusTag from "@/components/helpers/ShippingStatusTag";
import { FC } from "react";

interface ShippingLabelGeneralInfoProps {
  data?: any;
  refetch: () => void;
}

const ShippingLabelGeneralInfo: FC<ShippingLabelGeneralInfoProps> = ({
  data,
}) => {
  return (
    <Space direction="vertical">
      <div className="flex gap-1">
        <Typography.Text strong>Code:</Typography.Text>
        <Typography.Text copyable>{data?.code}</Typography.Text>
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>Direct type:</Typography.Text>{" "}
        <Typography.Text>{data?.directType}</Typography.Text>
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>Status:</Typography.Text>
        <ShippingStatusTag status={data?.status} />
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>Created at:</Typography.Text>
        <Typography.Text>
          {dayjs(data?.createdAt).format("DD/MM/YYYY HH:mm:ss")}
        </Typography.Text>
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>
          Total ({data?.rate?.currency || "AUD"}):
        </Typography.Text>
        <Typography.Text>
          {data?.rate?.total_charge
            ? `${convertNumberWithCommas(+data?.rate?.total_charge)}`
            : "-"}
        </Typography.Text>
      </div>
      {/* {order?.status === MERCHANT_STATUS.WAITING_CONFIRM && (
        <Button
          type="primary"
          loading={confirmOrderMutate.isPending}
          icon={<CheckCircleOutlined />}
          onClick={() =>
            confirmOrderMutate.mutate({
              orderCode: order.code || "",
              storeSlug: store?.slug || "",
            })
          }
        >
          Confirm order
        </Button>
      )} */}
      {/* {order?.status === STATUS.PROCESSING &&
        order.type === ORDER_TYPE.DELIVERY && (
          <Button
            type="primary"
            loading={readyToDeliverMutate.isPending}
            icon={<CheckCircleOutlined />}
            onClick={() =>
              readyToDeliverMutate.mutate({
                orderCode: order.code || "",
                storeSlug: store?.slug || "",
              })
            }
          >
            <Text id="ready.to.deliver" />
          </Button>
        )} */}
      {/* {order?.status === STATUS.PROCESSING &&
        order.type === ORDER_TYPE.PICK_UP && (
          <Button
            type="primary"
            loading={readyToPickUpMutate.isPending}
            icon={<CheckCircleOutlined />}
            onClick={() =>
              readyToPickUpMutate.mutate({
                orderCode: order.code || "",
                storeSlug: store?.slug || "",
              })
            }
          >
            <Text id="ready.to.pick.up" />
          </Button>
        )} */}
      {/* {(order?.status === STATUS.READY_FOR_PICKUP ||
        (order?.status === STATUS.PROCESSING &&
          order?.type === ORDER_TYPE.DINE_IN)) && (
        <Button
          type="primary"
          loading={completeOrderMutate.isPending}
          icon={<CheckCircleOutlined />}
          onClick={() =>
            completeOrderMutate.mutate({
              orderCode: order.code || "",
              storeSlug: store?.slug || "",
            })
          }
        >
          <Text id="complete.order" />
        </Button>
      )} */}
    </Space>
  );
};

export default ShippingLabelGeneralInfo;
