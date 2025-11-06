import { useGetCategoryDetailQuery } from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Button, Card, Collapse, CollapseProps, Typography } from "antd";
import { useMemo } from "react";
import CategoryGeneralInfo from "./components/CategoryGeneralInfo";
import { ICategory } from "@/services/sale/category/category.type";
import CategoryProducts from "./components/CategoryProducts";
import { EditOutlined, ReloadOutlined } from "@ant-design/icons";

const routeApi = getRouteApi("/_authenticated/$slug/sales/categories/$id/");

const CategoryDetailPage = () => {
  const { slug, id } = routeApi.useParams();

  const { data: store } = useGetStoreDetailQuery(slug, {
    enabled: !!slug,
    refetchOnWindowFocus: false,
  });

  const {
    data: category,
    isLoading,
    refetch,
  } = useGetCategoryDetailQuery(
    id,
    {
      storeId: store?.id,
    },
    {
      enabled: !!store?.id,
      refetchOnWindowFocus: false,
    }
  );

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    return [
      {
        key: "general-info",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: <CategoryGeneralInfo data={category as ICategory} />,
      },
      {
        key: "products",
        label: <Typography.Text strong>Products</Typography.Text>,
        children: <CategoryProducts category={category as ICategory} />,
      },
    ];
  }, [category]);

  return (
    <Card
      title={`Category ${category?.name || ""}`}
      loading={isLoading}
      extra={
        <div className="flex gap-2">
          <Link to={`/$slug/sales/categories/${category?.id}/edit`}>
            <Button icon={<EditOutlined />} type="text" />
          </Link>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => refetch()}
            type="text"
          />
        </div>
      }
    >
      <Collapse
        items={collapseItems}
        defaultActiveKey={["general-info", "products"]}
      />
    </Card>
  );
};

export default CategoryDetailPage;
