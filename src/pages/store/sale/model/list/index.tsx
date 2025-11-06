import { useGetStoreDetailQuery } from "@/hooks/store";
import { ReloadOutlined } from "@ant-design/icons";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Button, Card, Input, Table, TableProps } from "antd";
import { useMemo, useState } from "react";
import CreateModelModal from "../../components/CreateModelModal";
import { useGetModelsQuery } from "@/hooks/sale";
import { IModel } from "@/services/sale/model/model.type";
// import { convertNumberWithCommas } from "@/utils/string";
import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { BUSINESS_TYPE, MERCHANT_STATUS } from "@/utils/enums";
import { dayjs } from "@/utils/dayjs";
import { useWindowSize } from "usehooks-ts";
import { convertNumberWithCommas } from "@/utils/string";
import { round } from "lodash";

const routeApi = getRouteApi("/_authenticated/$slug/sales/inventories/");

const ModelsListPage = () => {
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const [isOpenCreate, setIsOpenCreate] = useState(false);
  const { width } = useWindowSize({
    debounceDelay: 100,
  });
  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
    enabled: !!slug,
  });

  const {
    data: models,
    refetch,
    isLoading,
  } = useGetModelsQuery(
    { ...queries, isGettingProduct: true, storeId: store?.id },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const columns: TableProps<any>["columns"] = useMemo(() => {
    const initColumns: any[] = [
      {
        title: "Name",
        dataIndex: "name",
        render(value: string, record: IModel) {
          return (
            <Link to={`/$slug/sales/inventories/${record?.id}`}>{value}</Link>
          );
        },
        width: 200,
      },
      {
        title: "Product",
        dataIndex: "product",
        key: "productName",
        render(value: any) {
          return (
            <Link to={`/$slug/sales/products/${value?.id}`}>{value?.name}</Link>
          );
        },
      },
    ];

    if (store?.businessType === BUSINESS_TYPE.RETAIL) {
      initColumns.push({
        title: "Price",
        dataIndex: "price",
        render(value: number) {
          return convertNumberWithCommas(round((value || 0) / 100, 2));
        },
      });
    }

    initColumns.push(
      {
        title: "Remained Stock",
        dataIndex: "remainedStock",
        render(value: number) {
          return value === null ? "-" : value;
        },
        ...(width >= 768 ? { width: 150 } : { width: 80 }),
      },
      {
        title: "Status",
        dataIndex: "status",
        render(value: MERCHANT_STATUS) {
          return <MerchantStatusTag statusId={value} />;
        },
      },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render(value: string) {
          return dayjs(value).format("DD/MM/YYYY HH:mm:ss");
        },
      }
    );

    return initColumns;
  }, [store?.businessType, width]);

  return (
    <>
      <Card
        title={`Inventories `}
        className="[&_.epis-card-body]:p-4 md:[&_.epis-card-body]:p-6 [&_.epis-card-head]:p-4 md:[&_.epis-card-head]:p-6"
      >
        <div className="flex justify-end items-center mb-2">
          {/* <Button
            type="primary"
            icon={<PlusCircleOutlined />}
            onClick={() => setIsOpenCreate(true)}
          >
            Add model
          </Button> */}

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

        <Table
          className="[&_.epis-table-cell]:!p-2 md:[&_.epis-table-cell]:!p-4 [&_.epis-table-cell]:!text-[12px] md:[&_.epis-table-cell]:!text-[14px]"
          rowKey={"id"}
          loading={isLoading}
          columns={columns}
          dataSource={models?.data || []}
          pagination={{
            current: queries?.page,
            pageSize: queries?.limit,
            total: models?.total,
            onChange: (page, limit) => {
              navigate({
                search: {
                  ...queries,
                  page,
                  limit,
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
          scroll={{ x: "max-content", y: 550 }}
        />
      </Card>

      <CreateModelModal
        open={isOpenCreate}
        onClose={() => setIsOpenCreate(false)}
        onSuccess={() => {
          setIsOpenCreate(false);
          refetch();
        }}
      />
    </>
  );
};

export default ModelsListPage;
