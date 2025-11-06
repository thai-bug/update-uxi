import { useGetCategoriesQuery } from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { getRouteApi } from "@tanstack/react-router";
import {
  Button,
  Card,
  Input,
  Table,
  TableColumnProps,
  TableProps,
  Typography,
} from "antd";
import { useMemo, useState } from "react";
import CreateCategoryModal from "./components/CreateCategoryModal";
import { dayjs } from "@/utils/dayjs";
import { ICategory } from "@/services/sale/category/category.type";
import { PlusCircleOutlined } from "@ant-design/icons";

const routeApi = getRouteApi("/_authenticated/$slug/sales/categories/");

const CategoriesListPage = () => {
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const [openCreateModal, setOpenCreateModal] = useState(false);

  const { data: store } = useGetStoreDetailQuery(slug, {
    enabled: !!slug,
  });

  const {
    data: categories,
    isLoading,
    refetch,
  } = useGetCategoriesQuery(
    { ...queries, storeId: store?.id },
    {
      enabled: !!store?.id,
      refetchOnWindowFocus: false,
    }
  );

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "Name",
        dataIndex: "name",
        render(value: string, record: any) {
          return (
            <Typography.Link
              href={`/${slug}/sales/categories/${record.id}`}
              target="_blank"
            >
              {value}
            </Typography.Link>
          );
        },
      },
      {
        title: "Index",
        dataIndex: "sortIndex",
      },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render(value: string) {
          return dayjs(value).format("DD/MM/YYYY HH:mm:ss");
        },
      },
    ];
  }, [slug]);

  return (
    <Card title="Categories">
      <div className="md:flex justify-between mb-2">
        <div className="md:w-1/5 mb-2 md:mb-0">
          <Button
            color="primary"
            variant="outlined"
            icon={<PlusCircleOutlined />}
            onClick={() => setOpenCreateModal(true)}
          >
            Add Categories
          </Button>
        </div>

        <div className="md:w-1/4 mb-2 md:mb-0">
          <Input.Search
            type="text"
            placeholder="Search categories"
            className="w-full"
            defaultValue={queries.search}
            onSearch={(value) => {
              navigate({
                search: {
                  ...queries,
                  search: value,
                },
              });
            }}
          />
        </div>
      </div>

      <Table
        rowKey={"id"}
        loading={isLoading}
        columns={columns}
        dataSource={categories?.data || []}
        pagination={{
          total: categories?.total,
          current: queries.page,
          pageSize: queries.pageSize,
          onChange: (page, pageSize) => {
            navigate({
              search: {
                ...queries,
                page,
                pageSize,
              },
            });
          },
        }}
      />

      <CreateCategoryModal
        open={openCreateModal}
        onClose={() => setOpenCreateModal(false)}
        onSuccess={() => {
          setOpenCreateModal(false);
          refetch();
        }}
      />
    </Card>
  );
};

export default CategoriesListPage;
