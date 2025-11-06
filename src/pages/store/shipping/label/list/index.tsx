import ShippingStatusTag from "@/components/helpers/ShippingStatusTag";
import { useGetShippingLabelsListQuery } from "@/hooks/shipping";
import { useGetStoreDetailQuery } from "@/hooks/store";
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
  Typography,
} from "antd";
import { get } from "lodash";
import { useEffect, useMemo } from "react";
import { useSetRecoilState } from "recoil";

const routeApi = getRouteApi("/_authenticated/$slug/shipping/labels/");

const ShippingLabelsListPage = () => {
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const setRoutesPath = useSetRecoilState(RoutesState);

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const {
    data: labels,
    isLoading,
    refetch,
  } = useGetShippingLabelsListQuery(
    {
      storeSlug: store?.slug,
      ...queries,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const columns: TableProps["columns"] = useMemo(() => {
    const initColumns: TableProps["columns"] = [
      {
        title: "code",
        dataIndex: "code",
        render(value: string) {
          return (
            <Link to={`/$slug/shipping/labels/${value}`}>
              <Typography.Link copyable>{value}</Typography.Link>
            </Link>
          );
        },
      },
      {
        title: "Status",
        dataIndex: "status",
        render(value: number) {
          return <ShippingStatusTag status={value} />;
        },
      },
      {
        title: "Sender",
        dataIndex: "sender",
        render(value: any) {
          return <Typography.Text>{value?.name}</Typography.Text>;
        },
      },
      {
        title: "Receiver",
        dataIndex: "receiver",
        render(value: any) {
          return <Typography.Text>{value?.name}</Typography.Text>;
        },
      },
      {
        title: "Total",
        dataIndex: "rate",
        key: "total",
        render(value: any) {
          return (
            <Typography.Text>
              {value?.total_charge} ({value?.currency})
            </Typography.Text>
          );
        },
      },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render(value: string) {
          return (
            <Typography.Text>
              {dayjs(value).format("HH:mm DD/MM/YYYY")}
            </Typography.Text>
          );
        },
      },
    ];

    return initColumns;
  }, []);

  useEffect(() => {
    setRoutesPath([
      {
        name: "Shipping",
      },
      {
        name: "Labels",
      },
    ]);
  }, [setRoutesPath]);

  return (
    <Card title="Shipping labels list">
      <div className="flex gap-1 flex-col md:justify-between md:flex-row">
        <Link to={`/${slug}/shipping/labels/create`}>
          <Button icon={<PlusCircleOutlined />}>Create label</Button>
        </Link>

        <div className="flex flex-col md:flex-row md:justify-end gap-2">
          <Input.Search
            placeholder="Search ..."
            onSearch={(value) =>
              navigate({
                search: {
                  ...queries,
                  search: value,
                },
              })
            }
          />
          <Button icon={<ReloadOutlined />} onClick={() => refetch()} />
        </div>
      </div>

      <Divider />

      <Table
        rowKey={"code"}
        columns={columns}
        dataSource={labels?.data}
        loading={isLoading}
        bordered
        pagination={{
          total: labels?.total,
          pageSize: get(queries, "limit", 10),
          current: get(queries, "page", 1),
          onChange: (page, pageSize) => {
            navigate({
              search: {
                ...queries,
                page,
                limit: pageSize,
              },
            });
          },
        }}
      />
    </Card>
  );
};

export default ShippingLabelsListPage;
