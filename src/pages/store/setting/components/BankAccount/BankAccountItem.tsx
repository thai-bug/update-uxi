import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetBankAccountDetailQuery } from "@/hooks/finance";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { List, Skeleton, Typography } from "antd";
import { FC } from "react";
import { useRecoilValue } from "recoil";

interface BankAccountItemProps {
  data: any;
}

const BankAccountItem: FC<BankAccountItemProps> = ({ data }) => {
  const store = useRecoilValue(CurrentStoreState);
  const { data: bankAccount, isLoading } = useGetBankAccountDetailQuery(
    data?.code,
    {
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id && !!data?.code,
      retry: 1,
    }
  );

  if (isLoading) {
    return <Skeleton active />;
  }

  return (
    <List.Item.Meta
      title={<Typography.Text strong>{bankAccount?.name}</Typography.Text>}
      description={
        <div className="grid gap-2">
          <div className="flex gap-1">
            <Typography.Text strong>Code:</Typography.Text>
            <Typography.Text copyable>{bankAccount?.code}</Typography.Text>
          </div>

          {!!bankAccount?.metadata?.routingNumber && (
            <div className="flex gap-1">
              <Typography.Text strong>Routing number:</Typography.Text>
              <Typography.Text copyable>
                {bankAccount?.metadata?.routingNumber}
              </Typography.Text>
            </div>
          )}

          {!!bankAccount?.metadata?.swiftCode && (
            <div className="flex gap-1">
              <Typography.Text strong>Swift code:</Typography.Text>
              <Typography.Text copyable>
                {bankAccount?.metadata?.swiftCode}
              </Typography.Text>
            </div>
          )}

          <div className="flex gap-1">
            <Typography.Text strong>Account number:</Typography.Text>
            <Typography.Text copyable>
              {bankAccount?.metadata?.accountNumber}
            </Typography.Text>
          </div>

          <div className="flex gap-1">
            <Typography.Text strong>Account holder name:</Typography.Text>
            <Typography.Text copyable>
              {bankAccount?.metadata?.accountHolderName}
            </Typography.Text>
          </div>

          <div className="flex gap-1">
            <Typography.Text strong>Currency:</Typography.Text>
            <Typography.Text>{bankAccount?.currency}</Typography.Text>
          </div>

          <div className="flex gap-1">
            <Typography.Text strong>Status:</Typography.Text>
            <MerchantStatusTag statusId={bankAccount?.status} />
          </div>

          <div className="flex gap-1">
            <Typography.Text strong>Created at:</Typography.Text>
            <Typography.Text>
              {dayjs(bankAccount?.createdAt).format("HH:mm DD/MM/YYYY")}
            </Typography.Text>
          </div>

          <div className="flex gap-1">
            <span> {bankAccount?.description}</span>
          </div>
        </div>
      }
    />
  );
};

export default BankAccountItem;
