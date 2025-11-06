import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetSettingValueByKeyQuery } from "@/hooks/setting";
import { dayjs } from "@/utils/dayjs";
import { Typography } from "antd";
import { round, startCase, toLower } from "lodash";
import { FC, useMemo } from "react";

interface PromotionGeneralInfoProps {
  data?: any;
}

const PromotionGeneralInfo: FC<PromotionGeneralInfoProps> = ({ data }) => {
  const { data: promotionTypes } = useGetSettingValueByKeyQuery(
    "discount.promotion.promotionTypes",
    {
      refetchOnWindowFocus: false,
    }
  );

  const promotionType = useMemo(() => {
    return promotionTypes?.find((item: any) => item.value === data?.type);
  }, [data?.type, promotionTypes]);

  return (
    <div className="grid md:grid-cols-2 gap-2">
      <div className="flex gap-1">
        <Typography.Text strong>Code:</Typography.Text>
        <Typography.Text copyable> {data?.code}</Typography.Text>
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>Name:</Typography.Text>
        <Typography.Text> {data?.name}</Typography.Text>
      </div>

      <div className="flex gap-1">
        <Typography.Text strong>Type:</Typography.Text>
        <Typography.Text>{promotionType?.label}</Typography.Text>
      </div>

      <div className="flex gap-1">
        <Typography.Text strong>Length of code:</Typography.Text>
        <Typography.Text>{data?.length}</Typography.Text>
      </div>

      <div className="flex gap-1">
        <Typography.Text strong>Discount type:</Typography.Text>
        <Typography.Text>
          {startCase(toLower(data?.discountType))}
        </Typography.Text>
      </div>

      <div className="flex gap-1">
        <Typography.Text strong>Value:</Typography.Text>
        <Typography.Text>
          {round(
            data?.discountValue /
              (data?.discountType === "FIXED_AMOUNT" ? 100 : 1),
            2
          )}
          {data?.discountType === "FIXED_AMOUNT" ? "" : "%"}
        </Typography.Text>
      </div>

      <div className="flex gap-1">
        <Typography.Text strong>Started date:</Typography.Text>
        <Typography.Text>
          {data?.startedDate
            ? dayjs(data?.startedDate).format("DD/MM/YYYY HH:mm:ss")
            : "-"}
        </Typography.Text>
      </div>

      <div className="flex gap-1">
        <Typography.Text strong>Ended date:</Typography.Text>
        <Typography.Text>
          {data?.endedDate
            ? dayjs(data?.endedDate).format("DD/MM/YYYY HH:mm:ss")
            : "-"}
        </Typography.Text>
      </div>

      <div className="flex gap-1">
        <Typography.Text strong>Status:</Typography.Text>
        <MerchantStatusTag statusId={data?.status} />
      </div>
      <div className="flex gap-1">
        <Typography.Text strong>Created at:</Typography.Text>
        <Typography.Text>
          {dayjs(data?.createdAt).format("DD/MM/YYYY HH:mm:ss")}
        </Typography.Text>
      </div>
    </div>
  );
};

export default PromotionGeneralInfo;
