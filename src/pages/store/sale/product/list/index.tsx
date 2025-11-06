import { Button, Card, Input } from "antd";
import ProductsTable from "./components/ProductsTable";
import { getRouteApi } from "@tanstack/react-router";
import { useGetProductsQuery } from "@/hooks/sale";
import { PlusCircleOutlined, ReloadOutlined } from "@ant-design/icons";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { BUSINESS_TYPE } from "@/utils/enums";
import { useSetRecoilState } from "recoil";
import { RoutesState } from "@/states/route.state";
import { useEffect } from "react";

const routeApi = getRouteApi("/_authenticated/$slug/sales/products/");

const ProductsListPage = () => {
  const setRoutesPath = useSetRecoilState(RoutesState);
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
    enabled: !!slug,
  });

  const {
    data: products,
    isLoading,
    refetch,
  } = useGetProductsQuery(
    {
      ...queries,
      storeSlug: slug,
      isGettingModels: store?.businessType === BUSINESS_TYPE.RETAIL,
      isGettingDefaultModel: store?.businessType === BUSINESS_TYPE.RETAIL,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store,
    }
  );

  useEffect(() => {
    setRoutesPath([
      {
        name: "Products",
      },
    ]);
  }, [setRoutesPath]);

  return (
    <Card
      title="Products"
      className="[&_.epis-card-body]:p-4 md:[&_.epis-card-body]:p-6 [&_.epis-card-head]:p-4 md:[&_.epis-card-head]:p-6"
    >
      <div className="flex flex-col md:flex-row justify-start md:justify-between mt-2">
        <Button
          className="text-[14px] md:text-[16px] p-2 md:p-4"
          icon={<PlusCircleOutlined />}
          href={`/${slug}/sales/products/create`}
        >
          New product
        </Button>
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

      <ProductsTable
        data={products?.data}
        pagination={{
          total: products?.total,
          onChange(page, pageSize) {
            navigate({
              search: {
                ...queries,
                page,
                limit: pageSize,
              },
            });
          },
          onShowSizeChange(_, size) {
            navigate({
              search: {
                ...queries,
                page: 1,
                limit: size,
              },
            });
          },
        }}
        isLoading={isLoading}
      />
    </Card>
  );
};

export default ProductsListPage;
