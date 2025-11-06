import React, { FC, useCallback } from "react";
import { useFormContext } from "react-hook-form";
import RetailAUReceiverInfo from "./RetailAUReceiverInfo";
import { Card, Typography } from "antd";
import { IRetailOrderForm } from "@/services/order/order.type";

type RetailReceiverInfoProps = IRetailOrderForm;

const RetailReceiverInfo: FC<RetailReceiverInfoProps> = ({
  isCreate,
  isEdit,
}) => {
  const { watch } = useFormContext();

  const watchedValues = watch();

  const renderReceiverInfo = useCallback(() => {
    switch (watchedValues?.shippingZone?.country) {
      case "AU":
        return <RetailAUReceiverInfo isCreate={isCreate} isEdit={isEdit} />;

      default:
        return <div>Current shipping zone is not supported</div>;
    }
  }, [isCreate, isEdit, watchedValues?.shippingZone?.country]);

  return (
    <Card title={<Typography.Text strong>Receiver info</Typography.Text>}>
      {renderReceiverInfo()}
    </Card>
  );
};

export default RetailReceiverInfo;
