import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { IDelivery } from "@/services/order/order.type";
import { Button, Typography } from "antd";
import { FC } from "react";

interface DeliveryOrderProps {
  delivery?: IDelivery;
}

const DeliveryOrder: FC<DeliveryOrderProps> = ({ delivery }) => {
  return (
    <div>
      <div className="grid gap-2">
        <Typography.Text strong className="text-lg">
          Receiver:
        </Typography.Text>

        <div>
          <Typography.Text strong>Address: </Typography.Text>
          <Typography.Text copyable>{delivery?.to?.address}</Typography.Text>
        </div>

        <div>
          <Typography.Text strong>Phone number: </Typography.Text>
          <Typography.Text copyable>
            {delivery?.to?.phoneNumber}
          </Typography.Text>
        </div>

        <div>
          <Typography.Text strong>Status: </Typography.Text>
          <MerchantStatusTag statusId={delivery?.status || 0} />
        </div>

        <div>
          <Button
            type="link"
            className="px-0"
            href={delivery?.metadata?.tracking_url}
            target="_blank"
          >
            Tracking URL
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeliveryOrder;
