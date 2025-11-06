import { useGetStoreBalance } from "@/hooks/finance";
import { CurrentStoreState } from "@/services/store/store.state";
import { convertNumberWithCommas } from "@/utils/string";
import { Card, Typography } from "antd";
import { get, round } from "lodash";
import { useMemo } from "react";
import { useRecoilValue } from "recoil";

const CurrentBalance = () => {
  const store = useRecoilValue(CurrentStoreState);

  const { data, isLoading } = useGetStoreBalance(store?.id as string, {
    refetchOnWindowFocus: false,
    enabled: !!store?.id,
  });

  const availableBalance = useMemo(() => {
    return get(data, "available");
  }, [data]);

  const pendingBalance = useMemo(() => {
    return get(data, "pending");
  }, [data]);

  const instantBalance = useMemo(() => {
    return (
      get(data, "instant_available.0") || {
        amount: 0,
        currency: get(data, "currency"),
      }
    );
  }, [data]);

  return (
    <div className="grid gap-2 lg:grid-cols-3">
      <Card
        loading={isLoading}
        title="Available balance"
        variant="outlined"
        hoverable
      >
        <div className="text-lg font-semibold">
          ${convertNumberWithCommas(round(availableBalance?.amount / 100, 2))}{" "}
          {availableBalance?.currency?.toUpperCase()}
        </div>
      </Card>

      <Card
        loading={isLoading}
        title="Available soon"
        variant="outlined"
        hoverable
        extra={
          <div>
            <Typography.Text>
              Delay days:{" "}
              {get(data, "balanceSetting.settlementTiming.delay_days")}
            </Typography.Text>
          </div>
        }
      >
        <div className="text-lg font-semibold">
          ${convertNumberWithCommas(round(pendingBalance?.amount / 100, 2))}{" "}
          {pendingBalance?.currency?.toUpperCase()}
        </div>
      </Card>

      <Card
        loading={isLoading}
        title="Instant payout"
        variant="outlined"
        hoverable
      >
        <div className="text-lg font-semibold">
          ${convertNumberWithCommas(round(instantBalance?.amount / 100, 2))}{" "}
          {instantBalance?.currency?.toUpperCase()}
        </div>
      </Card>
    </div>
  );
};

export default CurrentBalance;
