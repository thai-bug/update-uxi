import { FC, useCallback } from "react";

import { useFormContext } from "react-hook-form";
import { Card } from "antd";
import { IShippingOrderForm } from "@/services/order/order.type";
import EUReceiver from "./EUReceiver";

type ReceiverInfoProps = IShippingOrderForm;

const ReceiverInfo: FC<ReceiverInfoProps> = ({ isEdit, order, isCreate }) => {
  const { watch } = useFormContext();
  const values = watch();

  const renderReceiverInfo = useCallback(() => {
    const secondPlace = values?.directType?.split("-")[1];

    switch (secondPlace) {
      case "EU":
        return <EUReceiver isEdit={isEdit} order={order} isCreate={isCreate} />;

      default:
        return <></>;
    }
  }, [values?.directType, isEdit, order, isCreate]);

  return (
    <>
      <Card title={<div className="text-lg">Receiver</div>}>
        {renderReceiverInfo()}
      </Card>
    </>
  );
};

export default ReceiverInfo;
