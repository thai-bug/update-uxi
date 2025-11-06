import ErrorText from "@/components/helpers/ErrorText";
import {
  useGetBankAccountsListQuery,
  useGetExchangeRatesQuery,
  useGetStoreBalance,
  // useGetWalletsListQuery,
} from "@/hooks/finance";
import { createPayout } from "@/services/finance/payout/payout.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import {
  Alert,
  Divider,
  InputNumber,
  message,
  Modal,
  Select,
  Typography,
} from "antd";
import { get, omit, round } from "lodash";
import { FC, useCallback, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";

interface CreatePayoutModalProps {
  open?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

const CreatePayoutModal: FC<CreatePayoutModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const { handleSubmit, control, setValue, watch, reset } = useForm();
  const watchedValues = watch();

  const { data: balance } = useGetStoreBalance(store?.id as string, {
    refetchOnWindowFocus: false,
    enabled: !!store?.id,
  });

  const availableCurrency = useMemo(() => {
    return get(balance, "available.currency");
  }, [balance]);

  const { data: exchangeRates } = useGetExchangeRatesQuery(availableCurrency, {
    enabled: !!availableCurrency,
  });

  const availableAmountBalance = useMemo(() => {
    return get(balance, "available.amount");
  }, [balance]);

  const submitRef = useRef<HTMLButtonElement>(null);

  const exchangeRate = useMemo(() => {
    return (
      get(exchangeRates, watchedValues?.bankAccount?.currency, 0) *
      (watchedValues?.amount || 0)
    );
  }, [
    exchangeRates,
    watchedValues?.bankAccount?.currency,
    watchedValues?.amount,
  ]);

  // const [searchWallet, setSearchWallet] = useState("");
  // const searchWalletDebounce = useDebounceCallback(setSearchWallet, 800);

  const [searchBankAccount, setSearchBankAccount] = useState("");
  const searchBankAccountDebounce = useDebounceCallback(
    setSearchBankAccount,
    800
  );

  // const { data: wallets } = useGetWalletsListQuery(
  //   {
  //     storeId: store?.id,
  //     search: searchWallet,
  //   },
  //   {
  //     refetchOnWindowFocus: false,
  //   }
  // );

  const { data: bankAccounts } = useGetBankAccountsListQuery(
    {
      storeId: store?.id,
      search: searchBankAccount,
      currency: watchedValues?.wallet?.currency,
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  const createPayoutMutation = useMutation({
    mutationKey: ["createPayout"],
    mutationFn: createPayout,
    onSuccess: () => {
      message.success("Create payout successfully");
      reset();
      onSuccess?.();
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Create payout failed");
    },
  });

  const onSubmit = useCallback(
    (data: any) => {
      const request = omit(data, ["wallet", "bankAccount"]);
      createPayoutMutation.mutate({
        payload: { ...request, amount: data.amount * 100 },
        options: {
          storeId: store?.id,
        },
      });
    },
    [createPayoutMutation, store?.id]
  );

  return (
    <Modal
      title="Create Payout"
      open={open}
      onOk={() => submitRef?.current?.click()}
      onCancel={onClose}
      okText="Create"
      confirmLoading={createPayoutMutation.isPending}
      okButtonProps={{
        disabled: !availableAmountBalance,
      }}
    >
      {!availableAmountBalance && (
        <Alert
          type="error"
          showIcon
          description="You don't have enough balance to create a payout"
        />
      )}
      <Divider />
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          {/* <div className="grid gap-1">
            <Typography.Text strong>Wallet</Typography.Text>
            <Controller
              control={control}
              name="walletCode"
              rules={{
                required: "This field is required",
              }}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    onChange={(e, option) => {
                      field.onChange(e);
                      setValue("wallet", option);
                    }}
                    className="w-full"
                    placeholder="Select wallet"
                    showSearch
                    filterOption={false}
                    options={wallets?.data?.map((wallet) => ({
                      ...wallet,
                      label: wallet.name,
                      value: wallet.code,
                    }))}
                    onSearch={searchWalletDebounce}
                  />
                  <ErrorText
                    message={formState.errors.walletCode?.message?.toString()}
                  />
                </>
              )}
            />
          </div> */}

          <div className="grid gap-1">
            <Typography.Text strong>
              Bank Account<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="bankAccountCode"
              rules={{
                required: "This field is required",
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Select
                    {...field}
                    // disabled={!watchedValues?.walletCode}
                    onChange={(e, option) => {
                      field.onChange(e);
                      setValue("bankAccount", option);
                    }}
                    className="w-full"
                    placeholder="Select bank account"
                    showSearch
                    filterOption={false}
                    options={bankAccounts?.data?.map((bankAccount) => ({
                      ...bankAccount,
                      label: `${bankAccount.name} (${bankAccount?.currency})`,
                      value: bankAccount.code,
                    }))}
                    onSearch={searchBankAccountDebounce}
                    status={error && "error"}
                  />
                  <ErrorText message={error?.toString()} />
                </>
              )}
            />
          </div>

          {/* {!!fund && (
            <>
              <Divider className="mt-0" />
              <div className="flex gap-1">
                <Typography.Text strong>
                  Available Amount {watchedValues?.wallet?.currency}:
                </Typography.Text>
                <Typography.Text>
                  {convertNumberWithCommas((fund?.received || 0) / 100)}
                </Typography.Text>
              </div>
            </>
          )} */}

          <div className="grid gap-1">
            <Typography.Text strong>
              Amount<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="amount"
              rules={{
                required: "This field is required",
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <InputNumber
                    {...field}
                    disabled={
                      !availableAmountBalance || !(availableAmountBalance / 100)
                    }
                    controls={false}
                    className="w-full"
                    placeholder="Amount to withdraw"
                    min={1}
                    max={round((availableAmountBalance || 0) / 100, 2)}
                    suffix={availableCurrency}
                    status={error && "error"}
                  />
                  <ErrorText message={error?.toString()} />
                </>
              )}
            />
          </div>
          <div className="grid gap-1">
            <Typography.Text className="text-gray-400 italic">
              You will receive: ~ {round(exchangeRate, 2)}{" "}
              {watchedValues?.bankAccount?.currency || ""}
            </Typography.Text>
          </div>
        </div>

        <button ref={submitRef} />
      </form>
    </Modal>
  );
};

export default CreatePayoutModal;
