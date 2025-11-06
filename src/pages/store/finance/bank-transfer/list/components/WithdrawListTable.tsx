import { useGetWithdrawListQuery } from "@/hooks/finance";
import { CurrentStoreState } from "@/services/store/store.state";
import { getRouteApi } from "@tanstack/react-router";
import { Table } from "antd";
import { useRecoilValue } from "recoil";

const routeApi = getRouteApi("/_authenticated/$slug/finance/bank-transfer/");

const WithdrawListTable = () => {
  routeApi.useNavigate();
  const store = useRecoilValue(CurrentStoreState);

  useGetWithdrawListQuery(
    {
      storeId: store.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store.id,
    }
  );

  return <Table />;
};

export default WithdrawListTable;
