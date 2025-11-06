import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import ShippingStatusTag from "@/components/helpers/ShippingStatusTag";
import { IOrderHistory } from "@/services/order/order.type";
import { MERCHANT_STATUS } from "@/utils/enums";
import { SHIPPING_STATUS } from "@/utils/enums/shipping";
import { Timeline } from "antd";
import dayjs from "dayjs";

interface IProps {
  histories?: IOrderHistory[];
  type?: string;
}

function OrderHistories({ histories, type = "normal" }: IProps) {
  return (
    <Timeline
      mode="right"
      items={histories?.map(
        (item: {
          status: MERCHANT_STATUS | SHIPPING_STATUS;
          changedAt: string | number | Date | dayjs.Dayjs | null | undefined;
          _id: string;
        }) => ({
          children:
            type === "normal" ? (
              <MerchantStatusTag statusId={item.status as MERCHANT_STATUS} />
            ) : (
              <ShippingStatusTag status={item.status as SHIPPING_STATUS} />
            ),
          label: dayjs(item.changedAt).format("MM/DD/YYYY HH:mm:ss"),
          key: item._id,
        })
      )}
      reverse
    />
  );
}

export default OrderHistories;
