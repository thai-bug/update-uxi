import { FormController } from "@/components/helpers/FormController";
import { IShippingOrderForm } from "@/services/order/order.type";
import { Card } from "antd";
import TextArea from "antd/es/input/TextArea";
import { FC } from "react";
import { useFormContext } from "react-hook-form";

type OrderNoteProps = IShippingOrderForm;

const OrderNote: FC<OrderNoteProps> = ({ isEdit, isCreate }) => {
  const { control } = useFormContext();

  return (
    <Card title={<div className="text-lg">Order note</div>}>
      <FormController
        name="note"
        control={control}
        render={({ field }) => (
          <TextArea
            disabled={!isEdit && !isCreate}
            {...field}
            placeholder="Enter note"
          />
        )}
      />
    </Card>
  );
};

export default OrderNote;
