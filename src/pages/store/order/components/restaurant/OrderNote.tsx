import { Card, Input, Typography } from "antd";
import { Controller, useFormContext } from "react-hook-form";

const OrderNote = () => {
  const { control }: any = useFormContext();

  return (
    <Card title="Delivery">
      <div className="grid w-full h-full">
        <Typography.Text strong>Note</Typography.Text>
        <Controller
          control={control}
          name="note"
          render={({ field }) => (
            <>
              <Input.TextArea {...field} placeholder="Note..." />
            </>
          )}
        />
      </div>
    </Card>
  );
};

export default OrderNote;
