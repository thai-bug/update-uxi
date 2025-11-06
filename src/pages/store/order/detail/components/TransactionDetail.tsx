import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { ITransaction } from "@/services/order/order.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { BUSINESS_TYPE } from "@/utils/enums";
import { convertNumberWithCommas } from "@/utils/string";
import { Space, Typography } from "antd";
import dayjs from "dayjs";
import { round } from "lodash";
import { FC, useMemo } from "react";
import { useRecoilValue } from "recoil";

interface TransactionDetailProps {
  transaction?: ITransaction;
}

const TransactionDetail: FC<TransactionDetailProps> = ({ transaction }) => {
  const store = useRecoilValue(CurrentStoreState);

  const total = useMemo(() => {
    const orderAmount = transaction?.amount || 0;
    const paymentFees = transaction?.paymentFees || 0;
    const serviceFees = transaction?.serviceFees || 0;
    const deliveryFees = transaction?.deliveryFees || 0;
    const shippingFees = transaction?.shippingFees || 0;

    return round(
      (orderAmount + paymentFees + serviceFees + deliveryFees + shippingFees) /
        100,
      store?.setting?.country === "VN" ? 0 : 2
    );
  }, [
    store?.setting?.country,
    transaction?.amount,
    transaction?.deliveryFees,
    transaction?.paymentFees,
    transaction?.serviceFees,
    transaction?.shippingFees,
  ]);

  return (
    <Space direction="vertical">
      <div className="flex gap-1">
        <Typography.Text strong>Code:</Typography.Text>
        <Typography.Text> {transaction?.code}</Typography.Text>
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>Type:</Typography.Text>
        <Typography.Text> {transaction?.paymentType}</Typography.Text>
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>Status:</Typography.Text>
        <MerchantStatusTag statusId={transaction?.statusId || 0} />
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>Created at:</Typography.Text>
        <Typography.Text>
          {dayjs(transaction?.createdAt).format("DD/MM/YYYY HH:mm:ss")}
        </Typography.Text>
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>Order amount:</Typography.Text>
        <Typography.Text>
          {transaction?.amount
            ? `${convertNumberWithCommas(+(transaction?.amount / 100))}`
            : "-"}
        </Typography.Text>
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>Application fees:</Typography.Text>
        <Typography.Text>
          {transaction?.applicationFees
            ? `${convertNumberWithCommas(
                +(transaction?.applicationFees / 100)
              )}`
            : "-"}
        </Typography.Text>
      </div>
      {/* <div className="flex gap-1">
        <Typography.Text strong>Service fees:</Typography.Text>
        <Typography.Text>
          {transaction?.serviceFees
            ? `${convertNumberWithCommas(+(transaction?.serviceFees / 100))}`
            : "-"}
        </Typography.Text>
      </div> */}
      {/* {store?.businessType === BUSINESS_TYPE.RESTAURANT && (
        <div className="flex gap-1">
          <Typography.Text strong>Delivery fees:</Typography.Text>
          <Typography.Text>
            {transaction?.deliveryFees
              ? `${convertNumberWithCommas(+(transaction?.deliveryFees / 100))}`
              : "-"}
          </Typography.Text>
        </div>
      )} */}

      {store?.businessType === BUSINESS_TYPE.FULFILLMENT && (
        <div className="flex gap-1">
          <Typography.Text strong>Shipping fees:</Typography.Text>
          <Typography.Text>
            {transaction?.shippingFees
              ? `${convertNumberWithCommas(+(transaction?.shippingFees / 100))}`
              : "-"}
          </Typography.Text>
        </div>
      )}

      {/* <div className="flex gap-1">
        <Typography.Text strong>Delivery fees:</Typography.Text>
        <Typography.Text>
          {transaction?.deliveryFees
            ? `${convertNumberWithCommas(+(transaction?.deliveryFees / 100))}`
            : "-"}
        </Typography.Text>
      </div> */}
      <div className="flex gap-1">
        <Typography.Text strong>
          Total ({store?.setting?.currency || "AUD"}):{" "}
        </Typography.Text>
        <Typography.Text>{`${convertNumberWithCommas(total)}`}</Typography.Text>
      </div>

      <div className="flex gap-1">
        <Typography.Text strong>
          Total Received ({store?.setting?.currency || "AUD"}): :
        </Typography.Text>
        <Typography.Text>
          {`${convertNumberWithCommas(
            total - (transaction?.applicationFees || 0) / 100
          )}`}
        </Typography.Text>
      </div>
    </Space>
  );
};

export default TransactionDetail;
