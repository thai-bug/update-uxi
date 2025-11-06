import SDUIStatusTag from "@/components/helpers/SDUIStatugTag";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { useGetTemplatesListQuery } from "@/hooks/theme";
import { dayjs } from "@/utils/dayjs";
import { TEMPLATE_STATUS } from "@/utils/enums/sdui";
import { ReloadOutlined } from "@ant-design/icons";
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
import { useMemo } from "react";

const routeApi = getRouteApi("/_authenticated/$slug/online-store/themes/");

const ThemesListPage = () => {
  const { slug } = routeApi.useParams();
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const {
    data: templates,
    isLoading,
    isRefetching,
    isFetching,
    refetch,
  } = useGetTemplatesListQuery(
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
        title: "Name",
        dataIndex: "name",
        key: "name",
        render: (value: string, { code }: any) => {
          return (
            <Link to={`/$slug/online-store/themes/${code}`}>
              <Typography.Link> {value}</Typography.Link>
            </Link>
          );
        },
      },
      {
        title: "Status",
        dataIndex: "status",
        render: (value: TEMPLATE_STATUS) => {
          return <SDUIStatusTag status={value} />;
        },
      },
      {
        title: "Created at",
        dataIndex: "created_at",
        render: (value: string) => {
          return dayjs(value).format("DD/MM/YYYY HH:mm:ss");
        },
      },
    ];
  }, []);

  return (
    <Card title="Themes">
      <div className="flex justify-end gap-2">
        <Input.Search
          placeholder="Search by name"
          onSearch={(value) => {
            navigate({
              search: {
                ...search,
                search: value,
                page: 1,
              },
            });
          }}
        />
        <Button
          icon={<ReloadOutlined />}
          onClick={() => refetch()}
          loading={isRefetching || isFetching || isLoading}
        />
      </div>
      <Divider />

      <Table
        rowKey={"_id"}
        loading={isLoading}
        columns={columns}
        dataSource={templates?.data}
        pagination={{
          total: templates?.total,
          onChange(page, pageSize) {
            navigate({
              search: {
                ...search,
                page,
                pageSize,
              },
            });
          },
        }}
      />
      {/* 
      <TemplateModal
        data={selectedTemplate}
        open={true}
        onClose={() => {
          setIsOpenModal(false);
          setSelectedTemplate(null);
        }}
      /> */}
    </Card>
  );
};

export default ThemesListPage;
