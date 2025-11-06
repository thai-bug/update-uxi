import { Card, Tabs, TabsProps } from "antd";
import { useMemo } from "react";
import BalanceHistoriesList from "./components/BalanceHistoriesList";
import BalanceInfo from "./components/BalanceInfo";

const BalancePage = () => {
  const tabItems: TabsProps["items"] = useMemo(() => {
    const initItems: TabsProps["items"] = [
      // {
      //   label: "Transactions",
      //   children: <TransactionsList />,
      //   key: "1",
      // },
    ];

    initItems.push(
      {
        label: "Balance Histories",
        children: <BalanceHistoriesList />,
        key: "balance-histories",
      },
      {
        label: "Balance Info",
        children: <BalanceInfo />,
        key: "2",
      }
    );

    // if (store?.businessType === BUSINESS_TYPE.RESTAURANT) {
    //   initItems.push({
    //     label: "Balance",
    //     children: <BalanceInfo />,
    //     key: "2",
    //   });
    // }

    return initItems;
  }, []);
  return (
    <>
      <Card title="Balance">
        <Tabs items={tabItems} />
      </Card>
    </>
  );
};

export default BalancePage;
