import { useGetStoreDetailQuery } from "@/hooks/store";
import { useGetSlidersQuery } from "@/hooks/theme";
import { RoutesState } from "@/states/route.state";
import { dayjs } from "@/utils/dayjs";
import { PlusCircleOutlined, ReloadOutlined } from "@ant-design/icons";
import { getRouteApi, Link } from "@tanstack/react-router";
import {
  Button,
  Card,
  Divider,
  Input,
  Table,
  TableProps,
  Tag,
  Typography,
} from "antd";
import { useEffect, useMemo } from "react";
import { useSetRecoilState } from "recoil";

const routeApi = getRouteApi("/_authenticated/$slug/online-store/sliders/");

const SlidersListPage = () => {
  const setRoutesPath = useSetRecoilState(RoutesState);

  const { slug } = routeApi.useParams();
  const search = routeApi.useSearch();

  const navigate = routeApi.useNavigate();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const {
    data: sliders,
    isLoading,
    isRefetching,
    isFetching,
    refetch,
  } = useGetSlidersQuery(
    {
      ...search,
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "Code",
        dataIndex: "code",
        render(value: string) {
          return (
            <Link to={`/$slug/online-store/sliders/${value}`}>
              <Typography.Link copyable>{value}</Typography.Link>
            </Link>
          );
        },
      },
      {
        title: "Name",
        dataIndex: "name",
      },
      {
        title: "status",
        dataIndex: "status",
        render(value: number) {
          switch (value) {
            case 0:
              return <Tag color="yellow">Inactive</Tag>;

            case 1:
              return <Tag color="green">Active</Tag>;
          }
        },
      },
      {
        title: "URL",
        dataIndex: "url",
      },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render(value: string) {
          return dayjs(value).format("DD/MM/YYYY HH:mm:ss");
        },
      },
    ];
  }, []);

  useEffect(() => {
    setRoutesPath([
      {
        name: "Sliders",
      },
    ]);
  }, [setRoutesPath]);

  return (
    <Card title={"Sliders"}>
      <div className="flex items-center justify-between">
        <Link to={`/$slug/online-store/sliders/create`}>
          <Button icon={<PlusCircleOutlined />}>Create</Button>
        </Link>

        <div className="flex gap-2">
          <Input.Search
            placeholder="Search"
            onSearch={(value) => {
              navigate({
                search: {
                  ...search,
                  search: value,
                },
              });
            }}
            allowClear
          />
          <Button icon={<ReloadOutlined />} onClick={() => refetch()} />
        </div>
      </div>

      <Divider />

      <Table
        rowKey={"code"}
        loading={isLoading || isRefetching || isFetching}
        columns={columns}
        dataSource={sliders?.data || []}
        pagination={{
          pageSize: search?.limit || 10,
          total: sliders?.total,
          onChange: (page, pageSize) => {
            navigate({
              ...search,
              page,
              limit: pageSize,
            });
          },
        }}
      />
    </Card>
  );
};

export default SlidersListPage;
