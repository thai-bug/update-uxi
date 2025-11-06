import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetWalletFundQuery } from "@/hooks/finance";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { convertNumberWithCommas } from "@/utils/string";
import { IconEye } from "@tabler/icons-react";
import { Button, Card, Skeleton, Typography } from "antd";
import { FC } from "react";
import { useRecoilValue } from "recoil";

interface WalletItemProps {
  data?: any;
}

const WalletItem: FC<WalletItemProps> = ({ data }) => {
  const store = useRecoilValue(CurrentStoreState);

  const { data: fund, isLoading } = useGetWalletFundQuery(
    data?.code,
    {
      storeId: data?.entityId,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!data?.code,
    }
  );

  return (
    <Card
      title={data?.name}
      extra={
        <Button
          icon={<IconEye />}
          type="link"
          href={`/${store?.slug}/finance/wallets/${data?.code}`}
        />
      }
    >
      <div className="grid gap-1">
        <div className="flex gap-2">
          <Typography.Text strong>Currency:</Typography.Text>
          <Typography.Text>{data?.currency}</Typography.Text>
        </div>

        <div className="flex gap-1">
          <Typography.Text strong>Status:</Typography.Text>
          <MerchantStatusTag statusId={data?.status} />
        </div>

        <div className="flex gap-1">
          <Typography.Text strong>Created at:</Typography.Text>
          <Typography.Text>
            {dayjs(data?.createdAt).format("HH:mm DD/MM/YYYY")}
          </Typography.Text>
        </div>

        {isLoading ? (
          <Skeleton active />
        ) : (
          <div className="flex gap-1 justify-between">
            <div className="grid gap-2">
              <Typography.Text strong>Received:</Typography.Text>
              <Typography.Text>
                {convertNumberWithCommas(fund?.received / 100)}
              </Typography.Text>
            </div>

            <div className="grid gap-2 text-right">
              <Typography.Text strong>Holding:</Typography.Text>
              <Typography.Text>
                {convertNumberWithCommas(fund?.holding / 100)}
              </Typography.Text>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default WalletItem;
