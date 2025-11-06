import { FC, useCallback } from "react";
import { useFormContext } from "react-hook-form";
import { Card } from "antd";
import { IShippingOrderForm } from "@/services/order/order.type";
import EUSender from "./EUSender";

type SenderProps = IShippingOrderForm;

const SenderInfo: FC<SenderProps> = ({ isEdit, isCreate }) => {
  const { watch } = useFormContext();
  const values = watch();

  const renderSenderInfo = useCallback(() => {
    const firstPlace = values?.directType?.split("-")[0];

    switch (firstPlace) {
      case "EU":
        return <EUSender isEdit={isEdit} isCreate={isCreate} />;

      default:
        return <></>;
    }
  }, [values?.directType, isEdit, isCreate]);

  return (
    <>
      <Card title={<div className="text-lg">Sender</div>}>
        {renderSenderInfo()}
      </Card>
    </>
  );
};

export default SenderInfo;
