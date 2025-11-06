import { useGetMonmiCatalogsQuery } from "@/hooks/monmi-pod";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { RoutesState } from "@/states/route.state";
import { EyeOutlined } from "@ant-design/icons";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Button, Card, Divider, Image, Input, List, Typography } from "antd";
import { useCallback, useEffect, useState } from "react";
import { useSetRecoilState } from "recoil";

const routeApi = getRouteApi("/_authenticated/$slug/integrations/monmi-pod/");

const MonmiPODPage = () => {
  const { slug } = routeApi.useParams();
  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const setRoutesPath = useSetRecoilState(RoutesState);

  const { data: catalogs, isLoading } = useGetMonmiCatalogsQuery(
    {},
    {
      refetchOnWindowFocus: false,
    }
  );

  const [isLoadingFiltered, setIsLoadingFiltered] = useState(false);
  const [filteredCatalogs, setFilteredCatalogs] = useState(catalogs);

  const handleFilter = useCallback(
    (e: string) => {
      try {
        setIsLoadingFiltered(true);
        const filtered = catalogs?.filter((item) => {
          return (
            item?.title?.toLowerCase()?.includes(e?.toLowerCase()) ||
            item?.brand?.toLowerCase()?.includes(e?.toLowerCase())
          );
        });

        setFilteredCatalogs(filtered);
      } finally {
        setIsLoadingFiltered(false);
      }
    },
    [catalogs]
  );

  useEffect(() => {
    setFilteredCatalogs(catalogs);
  }, [catalogs]);

  useEffect(() => {
    setRoutesPath([
      {
        name: "Catalogs",
      },
    ]);
  }, [setRoutesPath, store?.slug]);

  return (
    <Card title="Catalogs" loading={isLoading}>
      <Input.Search
        onSearch={handleFilter}
        placeholder="Search..."
        allowClear
      />

      <Divider />

      <List
        grid={{
          gutter: 16,
          xs: 1,
          sm: 2,
          md: 3,
          lg: 4,
          xl: 5,
          xxl: 5,
        }}
        loading={isLoadingFiltered}
        dataSource={filteredCatalogs}
        pagination={{
          pageSize: 30,
        }}
        renderItem={(item) => (
          <List.Item>
            <List.Item.Meta />
            <div key={item?.id} className="grid gap-1">
              <Image
                preview={false}
                src={item?.images?.[0]}
                className="border rounded-md"
              />

              <Typography.Text strong>{item?.title}</Typography.Text>

              <Typography.Text className="text-gray-500">
                Brand: {item?.brand}
              </Typography.Text>

              <Link
                to={`/$slug/integrations/monmi-pod/catalogs/${item?.id}`}
                target="_blank"
              >
                <Button block icon={<EyeOutlined />}>
                  View detail
                </Button>
              </Link>
            </div>
          </List.Item>
        )}
      />
    </Card>
  );
};

export default MonmiPODPage;
