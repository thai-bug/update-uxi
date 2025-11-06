import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { dayjs } from "@/utils/dayjs";
import { convertNumberWithCommas } from "@/utils/string";
import { Typography } from "antd";
import { FC } from "react";

interface PayoutGeneralInfoProps {
  data?: any;
}

const PayoutGeneralInfo: FC<PayoutGeneralInfoProps> = ({ data }) => {
  return (
    <div className="flex gap-2 flex-col md:justify-between md:flex-row">
      <div className="flex gap-2 flex-col">
        <div className="flex gap-1">
          <Typography.Text strong>Code:</Typography.Text>
          <Typography.Text copyable>{data?.code}</Typography.Text>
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

      <div className="flex gap-2 flex-col">
        <div className="flex gap-1">
          <Typography.Text strong>Amount:</Typography.Text>
          <Typography.Text>
            {convertNumberWithCommas((data?.amount || 0) / 100)}
          </Typography.Text>
        </div>

        <div className="flex gap-1">
          <Typography.Text strong>Fees:</Typography.Text>
          <Typography.Text>
            {convertNumberWithCommas((data?.fees || 0) / 100)}
          </Typography.Text>
        </div>

        <div className="flex gap-1">
          <Typography.Text strong>Wallet:</Typography.Text>
          <Typography.Text>
            {data?.wallet?.name} ({data?.wallet?.currency})
          </Typography.Text>
        </div>

        <div className="flex gap-1">
          <Typography.Text strong>Bank account:</Typography.Text>
          <Typography.Text>{data?.bankAccount?.name}</Typography.Text>
        </div>

        <div className="flex gap-1">
          <Typography.Text strong>Reject reason:</Typography.Text>
          <Typography.Text>{data?.reason || "-"}</Typography.Text>
        </div>
      </div>
    </div>
  );
};

export default PayoutGeneralInfo;
