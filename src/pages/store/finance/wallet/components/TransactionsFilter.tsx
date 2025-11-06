import { DatePicker, Modal } from "antd";
import { Dayjs } from "dayjs";
import { FC, useCallback, useRef } from "react";
import { Controller, useForm } from "react-hook-form";

const { RangePicker } = DatePicker;

interface TransactionsFilterProps {
  currency?: string;
  open: boolean;
  onClose: () => void;
  onOk?: (value: [Dayjs, Dayjs]) => void;
  name?: string;
}

const TransactionsFilter: FC<TransactionsFilterProps> = ({
  currency,
  open,
  onClose,
  onOk,
  name,
}) => {
  const { control, handleSubmit } = useForm();
  const submitRef = useRef<HTMLButtonElement>(null);

  const onSubmit = useCallback(
    (data: any) => {
      onOk?.(data?.dates || [null, null]);
    },
    [onOk]
  );

  return (
    <Modal
      open={open}
      onCancel={onClose}
      onOk={() => submitRef?.current?.click()}
      title={name || `${currency} transactions filter`}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        style={{ display: "flex", flexDirection: "column", gap: 20 }}
      >
        <div>
          <label htmlFor="date">Select date (DD/MM/YYYY)</label>
          <Controller
            control={control}
            name="dates"
            render={({ field }) => (
              <RangePicker
                format={"DD/MM/YYYY"}
                className="w-full"
                value={field.value}
                onChange={(data) => {
                  field.onChange(data);
                }}
              />
            )}
          />
        </div>

        <button className="hidden" ref={submitRef} />
      </form>
    </Modal>
  );
};

export default TransactionsFilter;
