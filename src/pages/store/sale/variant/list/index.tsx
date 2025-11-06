import { Button, Card, Input } from "antd";
import VariantsListTable from "../components/VariantsListTable";
import { getRouteApi } from "@tanstack/react-router";
import { useGetVariantsQuery } from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { useState } from "react";
import { PlusCircleOutlined, ReloadOutlined } from "@ant-design/icons";
import CreateVariantModal from "../../components/CreateVariantModal";

const routeApi = getRouteApi("/_authenticated/$slug/sales/variants/");

const VariantsListPage = () => {
  const { slug } = routeApi.useParams();
  const navigate = routeApi.useNavigate();
  const queries: any = routeApi.useSearch();

  const [isOpenCreate, setIsOpenCreate] = useState(false);

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const {
    data: variants,
    refetch,
    isLoading,
  } = useGetVariantsQuery(
    { ...queries, storeId: store?.id },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  return (
    <>
      <Card
        title="Variants"
        className="[&_.epis-card-body]:p-4 md:[&_.epis-card-body]:p-6 [&_.epis-card-head]:p-4 md:[&_.epis-card-head]:p-6"
      >
        <div className="flex flex-col md:flex-row justify-start md:justify-between mb-2">
          <Button
            className="text-[14px] md:text-[16px] p-2 md:p-4 mb-2 md:mb-0"
            icon={<PlusCircleOutlined />}
            onClick={() => setIsOpenCreate(true)}
          >
            Add variant
          </Button>

          <div className="flex gap-2">
            <Input.Search
              defaultValue={queries?.search}
              placeholder="Search..."
              onSearch={(value) => {
                navigate({
                  search: {
                    ...queries,
                    search: value,
                    page: 1,
                  },
                });
              }}
            />
            <Button icon={<ReloadOutlined />} onClick={() => refetch()} />
          </div>
        </div>

        <VariantsListTable
          loading={isLoading}
          data={variants?.data || []}
          pagination={{
            total: variants?.total,
            current: Number(queries?.page) || 1,
            pageSize: Number(queries?.limit) || 10,

            onChange(page, pageSize) {
              navigate({
                search: {
                  ...queries,
                  page: page || 1,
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
        />
      </Card>

      <CreateVariantModal
        open={isOpenCreate}
        onClose={() => setIsOpenCreate(false)}
        onSuccess={() => {
          refetch();
          setIsOpenCreate(false);
        }}
      />
    </>
  );
};

export default VariantsListPage;
