import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetPromotionsListQuery } from "@/hooks/discount";
import { useGetSettingValueByKeyQuery } from "@/hooks/setting";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { RoutesState } from "@/states/route.state";
import { dayjs } from "@/utils/dayjs";
import { MERCHANT_STATUS } from "@/utils/enums";
import { PlusCircleOutlined, ReloadOutlined } from "@ant-design/icons";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Button, Card, Divider, Input, Table, TableProps } from "antd";
import { useEffect, useMemo } from "react";
import { useSetRecoilState } from "recoil";

const routeApi = getRouteApi("/_authenticated/$slug/discount/promotions/");

const PromotionsListPage = () => {
  const setRoutesPath = useSetRecoilState(RoutesState);
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const { data: promotionTypes } = useGetSettingValueByKeyQuery(
    "discount.promotion.promotionTypes",
    {
      refetchOnWindowFocus: false,
    }
  );

  const {
    data: promotions,
    isLoading,
    refetch,
  } = useGetPromotionsListQuery(
    {
      ...queries,
      storeSlug: store?.slug,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.slug,
    }
  );

  const columns: TableProps["columns"] = useMemo(
    () => [
      {
        title: "Code",
        dataIndex: "code",
        render: (code: string) => (
          <Link to={`/${slug}/discount/promotions/${code}`}>{code}</Link>
        ),
      },
      {
        title: "Name",
        dataIndex: "name",
      },
      {
        title: "Type",
        dataIndex: "type",
        render: (type: any) =>
          promotionTypes?.find((item: any) => item.value === type)?.label,
      },
      {
        title: "Start date",
        dataIndex: "startedDate",
        render: (date: string) => dayjs(date).format("DD/MM/YYYY"),
      },
      {
        title: "End date",
        dataIndex: "endedDate",
        render: (date: string) =>
          date ? dayjs(date).format("DD/MM/YYYY") : "N/A",
      },
      {
        title: "Status",
        dataIndex: "status",
        render: (status: MERCHANT_STATUS) => (
          <MerchantStatusTag statusId={status} />
        ),
      },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render: (date: string) => dayjs(date).format("DD/MM/YYYY"),
      },
    ],
    [promotionTypes, slug]
  );

  useEffect(() => {
    setRoutesPath([
      {
        name: "Promotions",
      },
    ]);
  }, [setRoutesPath, store?.slug]);

  return (
    <Card title="Promotions">
      <div className="flex flex-col md:flex-row justify-start md:justify-between mt-2">
        <Link to={`/${slug}/discount/promotions/create`}>
          <Button
            className="text-[14px] md:text-[16px] p-2 md:p-4"
            icon={<PlusCircleOutlined />}
          >
            New promotion
          </Button>
        </Link>
        <div className="flex justify-end my-2 gap-2 w-full md:w-1/2">
          <Input.Search
            placeholder={"Search"}
            onSearch={(value) => {
              navigate({ search: { ...queries, search: value } });
            }}
            defaultValue={queries.search}
          />
          <Button onClick={() => refetch()} icon={<ReloadOutlined />} />
        </div>
      </div>

      <Divider />

      <Table
        rowKey="id"
        columns={columns}
        loading={isLoading}
        dataSource={promotions?.data || []}
        pagination={{
          current: queries.page,
          pageSize: queries.limit,
          total: promotions?.total,
          onChange: (page, limit) => {
            navigate({
              search: {
                ...queries,
                page,
                limit,
              },
            });
          },
        }}
      />
    </Card>
  );
};

export default PromotionsListPage;
