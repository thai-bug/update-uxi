import { useGetTransfersQuery } from "@/hooks/store";
import { createBankTransferTransaction } from "@/services/store/store.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { PlusOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import {
  Button,
  Divider,
  InputNumber,
  message,
  Modal,
  Select,
  Typography,
} from "antd";

import React, { FC, useCallback, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";
import AddTransferModal from "./AddTransferModal";
import TransferInfo from "./TransferInfo";

interface CreateBankTransferModalModalProps {
  open?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

const CreateBankTransferModalModal: FC<CreateBankTransferModalModalProps> = ({
  open,
  onClose,
}) => {
  const currentStore = useRecoilValue(CurrentStoreState);

  const {
    control,
    watch,
    formState: { errors },
    handleSubmit,
    reset,
    setValue,
  } = useForm<any>();
  const [transferInfo, setTransferInfo] = useState<any>(null);
  const [showAddTransfer, setShowAddTransfer] = useState<boolean>(false);
  const [searchTransfer, setSearchTransfer] = useState<string>("");
  const searchTransferDebounceCallback = useDebounceCallback(
    setSearchTransfer,
    800
  );

  const submitRef = useRef<HTMLButtonElement>(null);
  const values = watch();
  const errorsValue: any = useMemo(() => errors, [errors]);

  const {
    data: transfer,
    isLoading,
    refetch,
  } = useGetTransfersQuery(
    {
      storeId: currentStore?.id as string,
      email: searchTransfer,
      limit: 10,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!currentStore?.id,
    }
  );

  const createBankTransferTransactionMutation = useMutation({
    mutationFn: createBankTransferTransaction,
    onSuccess(result) {
      message.success("Create transaction successfully");
      setTransferInfo(result?.bank_transfer);
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Create transaction failed"
      );
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      const payload = {
        ...values,
        amount: values.amount * 100,
        discount: (values.discount || 0) * 100,
      };

      createBankTransferTransactionMutation.mutate({
        data: payload,
        storeId: currentStore?.id as string,
      });
    },

    [createBankTransferTransactionMutation, currentStore?.id]
  );

  return (
    <>
      <Modal
        open={open}
        title="Create transaction"
        onOk={() => submitRef?.current?.click()}
        okText="Create"
        onCancel={() => {
          setTransferInfo(null);
          onClose?.();
          reset();
        }}
        confirmLoading={createBankTransferTransactionMutation.isPending}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid ">
            <Typography.Text strong>Transfer</Typography.Text>
            <Controller
              control={control}
              name="transferId"
              rules={{
                validate: (value) => {
                  if (!value) {
                    return "This field is required";
                  }
                },
              }}
              render={({ field }) => (
                <>
                  <Select
                    disabled={!!transferInfo}
                    {...field}
                    placeholder="Select transfer"
                    status={errorsValue?.transferId ? "error" : ""}
                    loading={isLoading}
                    options={transfer?.data?.map((item: any) => ({
                      ...item,
                      value: item?.id,
                      label: `${item?.firstName} ${item?.lastName} (${item?.currency})`,
                    }))}
                    showSearch
                    filterOption={false}
                    onSearch={searchTransferDebounceCallback}
                    onSelect={(value, options) => {
                      field.onChange(value);
                      setValue("currency", options.currency);
                      setValue("country", options.country);
                      setTransferInfo(null);
                    }}
                    dropdownRender={(menu) => (
                      <>
                        {menu}
                        <Divider style={{ margin: "8px 0" }} />
                        <Button
                          block
                          type="primary"
                          icon={<PlusOutlined />}
                          onClick={() => {
                            setShowAddTransfer(true);
                          }}
                          size="middle"
                        >
                          Add customer transfer
                        </Button>
                      </>
                    )}
                  />
                  {errorsValue?.transferId && (
                    <span className="text-[10px] text-red-500">
                      {errorsValue?.transferId?.message}
                    </span>
                  )}
                </>
              )}
            />

            <div className="grid w-full">
              <Typography.Text strong>Amount</Typography.Text>
              <Controller
                control={control}
                disabled={!!transferInfo}
                name="amount"
                defaultValue={0}
                rules={{
                  validate: (value) => {
                    if (!value) {
                      return "This field is required";
                    }
                  },
                }}
                render={({ field }) => (
                  <>
                    <InputNumber
                      {...field}
                      controls={false}
                      disabled={!!transferInfo}
                      className="w-full"
                      min={0}
                      placeholder="Enter amount"
                      suffix={values.currency}
                      status={errorsValue?.amount ? "error" : ""}
                    />
                    {errorsValue?.amount && (
                      <span className="text-[10px] text-red-500">
                        {errorsValue?.amount?.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>
            {/* <div className="grid w-full">
            <Typography.Text strong>Discount</Typography.Text>
            <Controller
              control={control}
              name="discount"
              defaultValue={0}
              render={({ field }) => (
                <InputNumber
                  {...field}
                  controls={false}
                  className="w-full"
                  min={0}
                  placeholder="Enter discount"
                  suffix={values.currency}
                />
              )}
            />
          </div> */}
          </div>

          <button ref={submitRef} type="submit" hidden />
        </form>

        {!!transferInfo && (
          <TransferInfo
            data={{
              ...transferInfo,
              ...values,
            }}
          />
        )}

        {/* {!!transferInfo && (
          <>
            <Divider className="my-1" />
            <Typography.Title level={4}>Transfer info:</Typography.Title>
            <div className="grid gap-2 grid-cols-2">
              <div className="flex flex-col">
                {values?.country === "EU" && (
                  <>
                    <Typography.Text strong>IBan:</Typography.Text>
                    <Typography.Text copyable>
                      {get(transferInfo, "financial_addresses[0].iban.iban")}
                    </Typography.Text>
                  </>
                )}

                {values?.country === "US" && (
                  <>
                    <Typography.Text strong>Account number:</Typography.Text>
                    <Typography.Text copyable>
                      {get(
                        transferInfo,
                        "financial_addresses[0].aba.account_number"
                      )}
                    </Typography.Text>
                  </>
                )}
                {values?.country === "GB" && (
                  <>
                    <Typography.Text strong>Account number:</Typography.Text>
                    <Typography.Text copyable>
                      {get(
                        transferInfo,
                        "financial_addresses[0].sort_code.account_number"
                      )}
                    </Typography.Text>
                  </>
                )}
              </div>

              <div className="flex flex-col">
                <Typography.Text strong>Account holder name:</Typography.Text>
                <Typography.Text copyable>
                  {get(
                    transferInfo,
                    "financial_addresses[0].iban.account_holder_name"
                  ) ||
                    get(
                      transferInfo,
                      "financial_addresses[0].aba.account_holder_name"
                    ) ||
                    get(
                      transferInfo,
                      "financial_addresses[0].sort_code.account_holder_name"
                    )}
                </Typography.Text>
              </div>

              <div className="flex flex-col">
                <Typography.Text strong>Country:</Typography.Text>
                <Typography.Text copyable>
                  {get(
                    transferInfo,
                    "financial_addresses[0].iban.account_holder_address.country"
                  ) ||
                    get(
                      transferInfo,
                      "financial_addresses[0].aba.bank_address.country"
                    ) ||
                    get(
                      transferInfo,
                      "financial_addresses[0].sort_code.bank_address.country"
                    )}
                </Typography.Text>
              </div>
              <div className="flex flex-col">
                <Typography.Text strong>City:</Typography.Text>
                <Typography.Text copyable>
                  {get(
                    transferInfo,
                    "financial_addresses[0].iban.account_holder_address.city"
                  ) ||
                    get(
                      transferInfo,
                      "financial_addresses[0].aba.bank_address.city"
                    ) ||
                    get(
                      transferInfo,
                      "financial_addresses[0].sort_code.bank_address.city"
                    )}
                </Typography.Text>
              </div>
              <div className="flex flex-col">
                <Typography.Text strong>Line:</Typography.Text>
                <Typography.Text copyable>
                  {get(
                    transferInfo,
                    "financial_addresses[0].iban.account_holder_address.line1"
                  ) ||
                    get(
                      transferInfo,
                      "financial_addresses[0].aba.bank_address.line1"
                    ) ||
                    get(
                      transferInfo,
                      "financial_addresses[0].sort_code.bank_address.line1"
                    )}
                </Typography.Text>
              </div>
              <div className="flex flex-col">
                <Typography.Text strong>Postal code:</Typography.Text>
                <Typography.Text copyable>
                  {get(
                    transferInfo,
                    "financial_addresses[0].iban.account_holder_address.postal_code"
                  ) ||
                    get(
                      transferInfo,
                      "financial_addresses[0].aba.bank_address.postal_code"
                    ) ||
                    get(
                      transferInfo,
                      "financial_addresses[0].sort_code.bank_address.postal_code"
                    )}
                </Typography.Text>
              </div>
              <div className="flex flex-col">
                <Typography.Text strong>State:</Typography.Text>
                <Typography.Text copyable>
                  {get(
                    transferInfo,
                    "financial_addresses[0].iban.account_holder_address.state"
                  ) ||
                    get(
                      transferInfo,
                      "financial_addresses[0].aba.bank_address.state"
                    ) ||
                    get(
                      transferInfo,
                      "financial_addresses[0].sort_code.bank_address.state"
                    )}
                </Typography.Text>
              </div>

              <div className="flex flex-col">
                <Typography.Text strong>Account type:</Typography.Text>
                <Typography.Text copyable>
                  {get(transferInfo, "financial_addresses[0].type")}
                </Typography.Text>
              </div>

              {["US", "GB"].includes(values.country) && (
                <div className="flex flex-col">
                  <Typography.Text strong>
                    {values.country === "US" && "ABA"}
                    {values.country === "GB" && "Sort code"}
                  </Typography.Text>
                  <Typography.Text copyable>
                    {get(
                      transferInfo,
                      "financial_addresses[0].sort_code.sort_code"
                    ) ||
                      get(transferInfo, "financial_addresses[0].aba.sort_code")}
                  </Typography.Text>
                </div>
              )}
            </div>
          </>
        )} */}
      </Modal>

      <AddTransferModal
        open={showAddTransfer}
        onClose={() => setShowAddTransfer(false)}
        onSuccess={() => {
          refetch();
          setShowAddTransfer(false);
        }}
      />
    </>
  );
};

export default CreateBankTransferModalModal;
