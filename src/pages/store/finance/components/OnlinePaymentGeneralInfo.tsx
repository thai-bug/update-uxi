import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { dayjs } from "@/utils/dayjs";
import { MERCHANT_STATUS } from "@/utils/enums";
import { convertNumberWithCommas } from "@/utils/string";
import { ArrowRightOutlined } from "@ant-design/icons";
import { Typography } from "antd";
import { get, round } from "lodash";
import { FC, useMemo } from "react";

interface OnlinePaymentGeneralInfoProps {
  data?: any;
}

const OnlinePaymentGeneralInfo: FC<OnlinePaymentGeneralInfoProps> = ({
  data,
}) => {
  const amount = useMemo(() => {
    const origin = data?.amount;

    return {
      origin: round(origin / 100, data?.currency === "VND" ? 0 : 2),
      converted: round(
        get(data, "payment.providerData.amount", origin / data?.exchangeRate) /
          100,
        data?.destinationCurrency === "VND" ? 0 : 2
      ),
    };
  }, [data]);

  const fees = useMemo(() => {
    const origin = data?.applicationFees;

    return {
      origin: round(origin / 100, data?.currency === "VND" ? 0 : 2),
      converted: round(
        get(data, "payment.providerData.fees", origin / data?.exchangeRate) /
          100,
        data?.destinationCurrency === "VND" ? 0 : 2
      ),
    };
  }, [data]);

  const received = useMemo(() => {
    const origin =
      data?.status !== MERCHANT_STATUS.PAID
        ? 0
        : data?.amount - data?.applicationFees;

    return {
      origin: round(origin / 100, data?.currency === "VND" ? 0 : 2),
      converted: round(
        get(data, "payment.providerData.receivedAmount") / 100,
        data?.destinationCurrency === "VND" ? 0 : 2
      ),
    };
  }, [data]);

  return (
    <div className="grid gap-2 md:grid-cols-2 place-items-start">
      <div className="grid gap-2 ">
        <div className="flex gap-1  ">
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

        <div className="flex gap-1">
          <Typography.Text strong>Paid at:</Typography.Text>
          <Typography.Text>
            {data?.payment?.approvedAt
              ? dayjs(data?.payment?.approvedAt).format("HH:mm DD/MM/YYYY")
              : "-"}
          </Typography.Text>
        </div>
      </div>

      <div className="grid gap-2">
        <div className="flex gap-1">
          <Typography.Text strong>Amount:</Typography.Text>
          <Typography.Text>
            ${convertNumberWithCommas(amount?.converted)}
            {data?.destinationCurrency}
          </Typography.Text>
          {data?.destinationCurrency !== data?.currency && (
            <>
              <ArrowRightOutlined className="text-gray-400" />
              <Typography.Text>
                ${convertNumberWithCommas(amount?.origin)}
                {data?.currency}
              </Typography.Text>
            </>
          )}
        </div>

        <div className="flex gap-1">
          <div className="flex gap-1">
            <Typography.Text strong>Fees:</Typography.Text>
            <Typography.Text>
              ${convertNumberWithCommas(fees?.converted)}
              {data?.destinationCurrency}
            </Typography.Text>
            {data?.destinationCurrency !== data?.currency && (
              <>
                <ArrowRightOutlined className="text-gray-400" />
                <Typography.Text>
                  ${convertNumberWithCommas(fees?.origin)}
                  {data?.currency}
                </Typography.Text>
              </>
            )}
          </div>
        </div>

        <div className="flex gap-1">
          <Typography.Text strong>Received:</Typography.Text>
          <Typography.Text>
            ${convertNumberWithCommas(received?.converted)}
            {data?.destinationCurrency}
          </Typography.Text>
          {data?.destinationCurrency !== data?.currency && (
            <>
              <ArrowRightOutlined className="text-gray-400" />
              <Typography.Text>
                ${convertNumberWithCommas(received?.origin)}
                {data?.currency}
              </Typography.Text>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnlinePaymentGeneralInfo;
