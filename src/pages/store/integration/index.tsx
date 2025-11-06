import { useGetSystemIntegrationsQuery } from "@/hooks/setting";
import {
  useGetStoreDetailQuery,
  useGetStoreIntegrationsQuery,
} from "@/hooks/store";
import { getRouteApi } from "@tanstack/react-router";
import { Button, Card, Image, message, Tag, Typography } from "antd";
import ShopifyIntegrationModal from "./components/ShopifyIntegrationModal";
import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { getEBayAuthURL } from "@/services/store/store.api";
import { dayjs } from "@/utils/dayjs";
import {
  ApiOutlined,
  DisconnectOutlined,
  ReloadOutlined,
} from "@ant-design/icons";

const routeApi = getRouteApi("/_authenticated/$slug/integrations/");

const StoreIntegrationsPage = () => {
  const { slug } = routeApi.useParams();
  const navigate = routeApi.useNavigate();
  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const [isShopifyIntegrationOpen, setIsShopifyIntegrationOpen] =
    useState(false);

  const { data: systemIntegrations, isLoading } = useGetSystemIntegrationsQuery(
    {
      refetchOnWindowFocus: false,
    }
  );

  const availableSystemIntegrations = useMemo(() => {
    return systemIntegrations?.filter((item: any) => item?.enabled);
  }, [systemIntegrations]);

  const { data: integrationPlatform, refetch } = useGetStoreIntegrationsQuery(
    { storeId: store?.id },
    {
      enabled: !!store?.id,
      refetchOnWindowFocus: false,
    }
  );

  const integratePlatforms = useMemo(() => {
    return integrationPlatform?.map((item) => ({
      ...item,
      platform: item?.platform,
      id: item?.id,
    }));
  }, [integrationPlatform]);

  const handleGetEBayAuthURLMutation = useMutation({
    mutationFn: getEBayAuthURL,
    onSuccess(data) {
      window.open(data, "_blank", "noopener,noreferrer");
      localStorage.setItem(`eBayIntegration`, store?.id as string);
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Get eBay auth url failed"
      );
    },
  });

  return (
    <>
      <Card title="Integrations" loading={isLoading}>
        <div className="md:grid grid-cols-5 gap-3">
          {availableSystemIntegrations?.map((item: any, index: number) => {
            const currentIntegration = integratePlatforms?.find(
              (i) => i?.platform === item?.type
            );
            let status = "";

            const currentDate = dayjs();
            const expDate = dayjs(currentIntegration?.expiredAt);
            if (expDate.isBefore(currentDate)) {
              return (status = "EXPIRED");
            }

            switch (currentIntegration?.status) {
              case "CONNECTED": {
                status = "CONNECTED";

                break;
              }

              case "FAILED": {
                status = "FAILED";

                break;
              }
            }

            return (
              <div
                key={index}
                className="grid gap-2 border cursor-pointer rounded-md p-2"
              >
                <div className="flex items-center gap-2 " key={index}>
                  {item?.image ? (
                    <Image
                      src={item?.image}
                      width={80}
                      height={80}
                      preview={false}
                    />
                  ) : (
                    <div className="w-20 h-20"></div>
                  )}

                  <Typography.Title level={5} className="!mb-0">
                    {item.name}
                  </Typography.Title>
                </div>

                {status === "EXPIRED" && (
                  <div className="flex justify-between items-center">
                    <Tag color="red-inverse">Expired</Tag>
                    <Button icon={<ReloadOutlined />}>Reconnect</Button>
                  </div>
                )}

                {status === "CONNECTED" && (
                  <div className="flex justify-between items-center">
                    <Button icon={<DisconnectOutlined />} onClick={() => {}}>
                      Disconnect
                    </Button>
                    <Tag color="green">Connected</Tag>
                  </div>
                )}

                {status === "FAILED" && (
                  <div className="flex justify-between items-center">
                    <Button icon={<ReloadOutlined />}>Reconnect</Button>
                    <Tag color="red">Failed</Tag>
                  </div>
                )}

                {!status && (
                  <div>
                    <Button
                      icon={<ApiOutlined />}
                      onClick={() => {
                        switch (item?.type) {
                          case "SHOPIFY": {
                            setIsShopifyIntegrationOpen(true);

                            break;
                          }

                          case "E_BAY": {
                            handleGetEBayAuthURLMutation.mutate({
                              storeId: store?.id as string,
                            });

                            break;
                          }

                          case "MONMI_POD": {
                            navigate({
                              to: "/$slug/integrations/monmi-pod",
                            });

                            break;
                          }
                        }
                      }}
                      loading={handleGetEBayAuthURLMutation.isPending}
                    >
                      Connect
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <ShopifyIntegrationModal
        open={isShopifyIntegrationOpen}
        onClose={() => setIsShopifyIntegrationOpen(false)}
        onSuccess={() => {
          setIsShopifyIntegrationOpen(false);
          refetch();
        }}
        isIntegrated={integratePlatforms
          ?.map((item) => item?.platform)
          ?.includes("SHOPIFY")}
        integrationId={
          integratePlatforms?.find((item) => item?.platform === "SHOPIFY")?.id
        }
      />
    </>
  );
};

export default StoreIntegrationsPage;
