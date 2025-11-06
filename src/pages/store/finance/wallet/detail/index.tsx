import { useGetWalletDetailQuery } from "@/hooks/finance";
import { getRouteApi } from "@tanstack/react-router";
import {
  Button,
  Card,
  Collapse,
  CollapseProps,
  Divider,
  Typography,
} from "antd";
import { useEffect, useMemo } from "react";
import WalletGeneralInfo from "./components/WalletGeneralInfo";
import VirtualAccountInfo from "./components/VirtualAccountInfo";
import { RoutesState } from "@/states/route.state";
import { useSetRecoilState } from "recoil";
import { useGetStoreDetailQuery } from "@/hooks/store";
import WalletTransactionsList from "./components/WalletTransactionsList";
import { ReloadOutlined } from "@ant-design/icons";

const routeApi = getRouteApi("/_authenticated/$slug/finance/wallets/$code/");

const WalletDetailPage = () => {
  const setRoutesPath = useSetRecoilState(RoutesState);
  const { code, slug } = routeApi.useParams();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const { data, isLoading, refetch } = useGetWalletDetailQuery(
    code as string,
    {
      storeSlug: slug,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!code,
    }
  );

  useEffect(() => {
    setRoutesPath([
      {
        path: `/${store?.slug}/finance/wallets`,
        name: "Wallets",
      },
      {
        name: `${data?.code || ""} - ${data?.name || ""}`,
        active: true,
      },
    ]);
  }, [code, data?.code, data?.name, setRoutesPath, store?.slug]);

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    return [
      {
        key: "general-info",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: <WalletGeneralInfo data={data} />,
      },
      {
        key: "virtual-account",
        label: <Typography.Text strong>Virtual account</Typography.Text>,
        children: (
          <VirtualAccountInfo wallet={data} refetch={() => refetch()} />
        ),
      },
    ];
  }, [data, refetch]);

  return (
    <Card
      loading={isLoading}
      title={`Wallet ${data?.name || ""}`}
      extra={<Button icon={<ReloadOutlined />} onClick={() => refetch()} />}
    >
      <Collapse
        items={collapseItems}
        defaultActiveKey={["general-info", "virtual-account"]}
      />

      <Divider />

      <Typography.Text strong>Transactions</Typography.Text>

      <br />

      <WalletTransactionsList wallet={data} />
    </Card>
  );
};

export default WalletDetailPage;
