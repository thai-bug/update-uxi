import { Button, Card, Divider, List, Spin, Typography } from "antd";
import { useEffect, useState } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { useSetRecoilState } from "recoil";
import { useGetWalletsListQuery } from "@/hooks/finance";
import CreateWalletModal from "./components/CreateWalletModal";
import WalletItem from "./components/WalletItem";
import { RoutesState } from "@/states/route.state";
import { ReloadOutlined, WalletOutlined } from "@ant-design/icons";

const routeApi = getRouteApi("/_authenticated/$slug/finance/wallets/");

const WalletsListPage = () => {
  const setRoutesPath = useSetRecoilState(RoutesState);
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const [openCreateWallet, setOpenCreateWallet] = useState(false);

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const {
    data: walletsList,
    isLoading,
    refetch,
  } = useGetWalletsListQuery(
    {
      storeSlug: store?.slug,
      ...queries,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.slug,
    }
  );

  useEffect(() => {
    setRoutesPath([
      {
        name: "Wallets",
      },
    ]);
  }, [setRoutesPath, store?.slug]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center">
        <Spin />
      </div>
    );
  }

  return (
    <>
      <Card
        title={
          <div className="flex justify-between">
            <Typography.Text strong>Wallets</Typography.Text>
          </div>
        }
        loading={isLoading}
      >
        <div className="flex justify-between">
          <Button
            icon={<WalletOutlined />}
            onClick={() => {
              setOpenCreateWallet(true);
            }}
          >
            Create Wallet
          </Button>

          <Button icon={<ReloadOutlined />} onClick={() => refetch()} />
        </div>

        <Divider />
        <List
          grid={{ gutter: 16, xs: 1, sm: 2, lg: 3, xl: 3 }}
          dataSource={walletsList?.data || []}
          loading={isLoading}
          pagination={{
            onChange: (page) => {
              navigate({
                search: {
                  ...queries,
                  page,
                },
              });
            },
            pageSize: 3,
            total: walletsList?.total,
          }}
          renderItem={(data) => (
            <List.Item className="!p-0">
              <WalletItem data={data} />
            </List.Item>
          )}
        />
      </Card>

      <CreateWalletModal
        open={openCreateWallet}
        onClose={() => setOpenCreateWallet(false)}
        onSuccess={() => {
          setOpenCreateWallet(false);
          refetch();
        }}
      />
    </>
  );
};

export default WalletsListPage;
