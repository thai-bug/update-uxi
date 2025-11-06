import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetPayoutHistoriesQuery } from "@/hooks/finance";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { Skeleton, Timeline } from "antd";
import { FC } from "react";
import { useRecoilValue } from "recoil";

interface PayoutHistoriesListProps {
  payoutCode: string;
}

const PayoutHistoriesList: FC<PayoutHistoriesListProps> = ({ payoutCode }) => {
  const store = useRecoilValue(CurrentStoreState);

  const { data: payoutHistories, isLoading } = useGetPayoutHistoriesQuery(
    payoutCode,
    {
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id && !!payoutCode,
    }
  );

  if (isLoading) {
    return <Skeleton />;
  }

  return (
    <div>
      <Timeline
        mode={"left"}
        items={payoutHistories?.data?.map((item) => ({
          children: (
            <div className="">
              <MerchantStatusTag statusId={item?.status} />
              <div>{item?.description}</div>
            </div>
          ),
          label: dayjs(item?.createdAt).format("MM/DD/YYYY HH:mm"),
          key: item?._id,
        }))}
      />
    </div>
  );
};

export default PayoutHistoriesList;
