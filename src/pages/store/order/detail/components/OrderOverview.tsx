import { convertNumberWithCommas } from "@/utils/string";
import { CheckCircleOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Button, Typography } from "antd";
import { AxiosError } from "axios";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import ShippingStatusTag from "@/components/helpers/ShippingStatusTag";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import { confirmOrder } from "@/services/order/order.api";
import { IOrder } from "@/services/order/order.type";
import { MERCHANT_STATUS } from "@/utils/enums";
import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useCallback } from "react";
import { ORDER_TYPE } from "@/services/order/order.enum";
import RetailStatusTag from "@/components/helpers/RetailStatusTag";
import RetailOrderAction from "./retail/RetailOrderAction";

interface IProps {
  order?: IOrder;
  refetch: () => void;
}

function OrderOverview({ order, refetch }: IProps) {
  const store = useRecoilValue(CurrentStoreState);

  const confirmOrderMutate = useMutation({
    mutationFn: confirmOrder,
    onSuccess: () => {
      toast.success("Confirm order successfully");
      refetch();
    },
    onError: (e: AxiosError<{ message: string }>) => {
      toast.error(e.response?.data?.message || "Confirm order failed");
    },
  });

  // const readyToDeliverMutate = useMutation({
  //   mutationFn: readyToDelivery,onSuccess: () => {
  //     toast.success(<Text id="ready.to.deliver.successfully" />);
  //     refetch();
  //   },
  //   onError: (e: AxiosError<{ message: string }>) => {
  //     toast.error(
  //       e.response?.data?.message || <Text id="ready.to.deliver.failed" />
  //     );
  //   },
  // });

  // const readyToPickUpMutate = useMutation({
  //   mutationFn: readyToPickUp,
  //   onSuccess: () => {
  //     toast.success(<Text id="ready.to.pick.up.successfully" />);
  //     refetch();
  //   },
  //   onError: (e: AxiosError<{ message: string }>) => {
  //     toast.error(
  //       e.response?.data?.message || <Text id="ready.to.pick.up.failed" />
  //     );
  //   },
  // });

  // const completeOrderMutate = useMutation({
  //   mutationFn: completeOrder,
  //   onSuccess: () => {
  //     toast.success(<Text id="complete.successfully" />);
  //     refetch();
  //   },
  //   onError: (e: AxiosError<{ message: string }>) => {
  //     toast.error(e.response?.data?.message || <Text id="complete.failed" />);
  //   },
  // });

  const renderStatusTag = useCallback(() => {
    switch (order?.type) {
      case ORDER_TYPE.SHIPPING:
        if (order?.shipping?.status) {
          return <ShippingStatusTag status={order?.shipping?.status} />;
        }

        break;

      case ORDER_TYPE.RETAIL: {
        if (order?.retail?.status) {
          return <RetailStatusTag status={order?.retail?.status} />;
        }
      }
    }

    return <MerchantStatusTag statusId={order?.status || 0} />;
  }, [
    order?.retail?.status,
    order?.shipping?.status,
    order?.status,
    order?.type,
  ]);

  return (
    <div className="grid gap-2">
      <div className="flex gap-1">
        <Typography.Text strong>Code:</Typography.Text>
        <Typography.Text copyable>{order?.code}</Typography.Text>
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>Type:</Typography.Text>{" "}
        <Typography.Text>{order?.type}</Typography.Text>
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>Status:</Typography.Text>
        {renderStatusTag()}
        {/* {[BUSINESS_TYPE.RESTAURANT, BUSINESS_TYPE.RETAIL].includes(
          store?.businessType
        ) && <MerchantStatusTag statusId={order?.status || 0} />}
        {store?.businessType === BUSINESS_TYPE.FULFILLMENT && (
          <ShippingStatusTag status={order?.shipping?.status} />
        )} */}
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>Created at:</Typography.Text>
        <Typography.Text>
          {dayjs(order?.createdAt).format("DD/MM/YYYY HH:mm:ss")}
        </Typography.Text>
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>
          Total ({store?.currency || "AUD"}):
        </Typography.Text>
        <Typography.Text>
          {order?.total
            ? `${convertNumberWithCommas(+(order?.total / 100))}`
            : "-"}
        </Typography.Text>
      </div>
      {order?.retail?.status && (
        <div className="w-full">
          <RetailOrderAction order={order} />
        </div>
      )}
      {order?.status === MERCHANT_STATUS.WAITING_CONFIRM && (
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
      )}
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
    </div>
  );
}

export default OrderOverview;
