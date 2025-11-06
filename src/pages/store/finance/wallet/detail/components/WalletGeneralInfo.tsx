import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetWalletFundQuery } from "@/hooks/finance";
import { dayjs } from "@/utils/dayjs";
import { convertNumberWithCommas } from "@/utils/string";
import { Skeleton, Typography } from "antd";
import { FC } from "react";

interface WalletGeneralInfoProps {
  data?: any;
}

const WalletGeneralInfo: FC<WalletGeneralInfoProps> = ({ data }) => {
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
    <div className="md:flex gap-2 justify-between self-start">
      <div className="grid gap-2">
        <div className="flex gap-1">
          <Typography.Text strong>Code:</Typography.Text>
          <Typography.Text copyable>{data?.code}</Typography.Text>
        </div>

        <div className="flex gap-1">
          <Typography.Text strong>Name:</Typography.Text>
          <Typography.Text>{data?.name}</Typography.Text>
        </div>

        <div className="flex gap-1">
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
      </div>
      <div className="flex flex-col gap-2">
        {isLoading ? (
          <Skeleton />
        ) : (
          <>
            <div className="flex gap-1">
              <Typography.Text strong>Received:</Typography.Text>
              <Typography.Text>
                {convertNumberWithCommas(fund?.received / 100)}
              </Typography.Text>
            </div>
            <div className="flex gap-1">
              <Typography.Text strong>Holding:</Typography.Text>
              <Typography.Text>
                {convertNumberWithCommas(fund?.holding / 100)}
              </Typography.Text>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default WalletGeneralInfo;
