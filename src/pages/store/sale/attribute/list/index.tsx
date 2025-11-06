import { useGetAttributesQuery } from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { PlusCircleOutlined, ReloadOutlined } from "@ant-design/icons";
import { getRouteApi } from "@tanstack/react-router";
import { Button, Card, Divider, Input } from "antd";
import CreateAttributeModal from "../../components/CreateAttributeModal";
import { useState } from "react";
import AttributesListTable from "../components/AttributesListTable";

const routeApi = getRouteApi("/_authenticated/$slug/sales/attributes/");

const AttributesListPage = () => {
  const { slug } = routeApi.useParams();
  const navigate = routeApi.useNavigate();
  const queries: any = routeApi.useSearch();

  const [isOpenCreate, setIsOpenCreate] = useState(false);

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const {
    data: attributes,
    refetch,
    isLoading,
  } = useGetAttributesQuery({
    ...queries,
    storeId: store?.id,
  });

  return (
    <>
      <Card
        title={`Attributes `}
        className="[&_.epis-card-body]:p-4 md:[&_.epis-card-body]:p-6 [&_.epis-card-head]:p-4 md:[&_.epis-card-head]:p-6"
      >
        <div className="flex flex-col md:flex-row justify-start md:justify-between mt-2">
          <Button
            className="text-[14px] md:text-[16px] p-2 md:p-4 mb-2 md:mb-0"
            icon={<PlusCircleOutlined />}
            onClick={() => setIsOpenCreate(true)}
          >
            Add attribute
          </Button>

          <div className="flex gap-2 mb-2 md:mb-0">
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

        <Divider />

        <AttributesListTable
          loading={isLoading}
          data={attributes?.data || []}
          pagination={{
            total: attributes?.total,
            current: queries.page,
            pageSize: queries.limit,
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
        />
      </Card>

      <CreateAttributeModal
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

export default AttributesListPage;
