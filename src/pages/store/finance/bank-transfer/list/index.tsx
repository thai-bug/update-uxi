import { useGetStoreDetailQuery } from "@/hooks/store";
import { getRouteApi } from "@tanstack/react-router";
import { Card, Tabs, TabsProps } from "antd";
import { TransactionsList } from "./components/TransactionsList";
import { TransferList } from "./components/TransferList";
import { BUSINESS_TYPE } from "@/utils/enums";
import { useMemo } from "react";

const routeApi = getRouteApi("/_authenticated/$slug/finance/bank-transfer/");

export const BankTransferListPage = () => {
  const { slug } = routeApi.useParams();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
    enabled: !!slug,
  });

  const tabItems: TabsProps["items"] = useMemo(() => {
    const initItems: TabsProps["items"] = [
      // {
      //   label: "Transactions",
      //   children: <TransactionsList />,
      //   key: "1",
      // },
    ];

    if (store?.businessType === BUSINESS_TYPE.FULFILLMENT) {
      initItems.push(
        {
          label: "Transactions",
          children: <TransactionsList />,
          key: "1",
        },
        {
          label: "Customer transfer info",
          children: <TransferList />,
          key: "2",
        }
      );
    }

    // if (store?.businessType === BUSINESS_TYPE.RESTAURANT) {
    //   initItems.push({
    //     label: "Balance",
    //     children: <BalanceInfo />,
    //     key: "2",
    //   });
    // }

    return initItems;
  }, [store?.businessType]);

  return (
    <>
      <Card title="Bank transfer">
        <Tabs items={tabItems} />
      </Card>
    </>
  );
};
