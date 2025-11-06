import { useGetCurrentBalanceQuery } from "@/hooks/finance";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { Button, Divider, Typography } from "antd";
import { get, round } from "lodash";
import { useMemo } from "react";
import { useRecoilValue } from "recoil";
// import WithdrawListTable from "./WithdrawListTable";
// import CreateWithdrawModal from "./CreateWithdrawModal";

const BalanceInfo = () => {
  const store = useRecoilValue(CurrentStoreState);

  const { data } = useGetCurrentBalanceQuery(store?.id as string, {
    refetchOnWindowFocus: false,
    enabled: !!store?.id,
  });

  const currentBalance = useMemo(() => {
    return round(get(data, "data[0].ending_balance") / 100, 2);
  }, [data]);

  const lastUpdated = useMemo(() => {
    return dayjs(get(data, "data[0].created") * 1000).format(
      "HH:mm:ss DD/MM/YYYY"
    );
  }, [data]);

  return (
    <>
      <div>
        <div className="grid gap-2">
          <div className="">
            <Typography.Text strong>Balance: </Typography.Text>
            <Typography.Text>
              {currentBalance} {store?.setting?.currency}
            </Typography.Text>
          </div>

          <div className="">
            <Typography.Text strong>Last updated: </Typography.Text>
            <Typography.Text>{lastUpdated}</Typography.Text>
          </div>

          <div className="">
            <Button disabled={currentBalance === 0}>Create withdraw</Button>
          </div>

          <Divider />
          {/* 
          <WithdrawListTable /> */}
        </div>
      </div>
      {/* <CreateWithdrawModal /> */}
    </>
  );
};

export default BalanceInfo;
