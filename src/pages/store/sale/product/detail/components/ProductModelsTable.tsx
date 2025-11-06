import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { BUSINESS_TYPE, MERCHANT_STATUS } from "@/utils/enums";
import {
  Button,
  Divider,
  Input,
  message,
  Table,
  TableProps,
  Typography,
} from "antd";
import { TablePaginationConfig } from "antd/es/table";
import dayjs from "dayjs";
import { FC, useMemo, useState } from "react";
import { convertNumberWithCommas } from "@/utils/string";
import {
  CheckOutlined,
  DeleteOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import CreateModelModal from "../../../components/CreateModelModal";
import { IProduct } from "@/services/sale/product/product.type";
import { useGetModelsQuery } from "@/hooks/sale";
import convert from "convert-units";
import { useMutation } from "@tanstack/react-query";
import { deleteModel } from "@/services/sale/model/model.api";

interface ProductModelsTableProps {
  loading?: boolean;
  pagination?: TablePaginationConfig;
  product?: IProduct;
  deletable?: boolean;
  addable?: boolean;
}

const ProductModelsTable: FC<ProductModelsTableProps> = ({
  product,
  deletable,
  addable,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const [openCreateModelModal, setOpenCreateModelModal] = useState(false);

  const [queries, setQueries] = useState<any>({
    page: 1,
    limit: 5,
  });

  const {
    data: models,
    isLoading: isLoadingModels,
    refetch,
  } = useGetModelsQuery(
    {
      ...queries,
      storeId: store?.id,
      productId: product?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled:
        !!store?.id &&
        !!product?.id &&
        [
          BUSINESS_TYPE.FULFILLMENT,
          BUSINESS_TYPE.RETAIL,
          BUSINESS_TYPE.GROCERY,
        ].includes(store?.businessType),
    }
  );

  const deleteModelMutation = useMutation({
    mutationFn: deleteModel,
    onSuccess: () => {
      refetch();
    },
    onError: (e: any) => {
      message.error(e?.response?.data?.message || "Delete model failed");
    },
  });

  const columns: TableProps["columns"] = useMemo(() => {
    const initColumns: any[] = [
      {
        title: "Name",
        dataIndex: "name",
        render(value: string, record: any) {
          return (
            <Typography.Link
              href={`/${store?.slug}/sales/inventories/${record.id}`}
              target="_blank"
            >
              {value || "<>Empty</>"}
            </Typography.Link>
          );
        },
      },
      {
        title: `Price (${store?.currency || "AUD"})`,
        dataIndex: "price",
        render(value: number) {
          return convertNumberWithCommas((value || 0) / 100);
        },
      },
      {
        title: `SKU`,
        dataIndex: "sku",
        render(value: string) {
          return <Typography.Text copyable>{value}</Typography.Text>;
        },
      },
      {
        title: "Weight (kg)",
        dataIndex: "weight",
        render(value: number) {
          return convert(value || 0)
            .from("g")
            .to("kg");
        },
      },
      {
        title: "Default",
        dataIndex: "isDefault",
        render(value: boolean) {
          return value && <CheckOutlined className="text-green-500 text-lg" />;
        },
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
        render(value: { createdAt: string }) {
          return dayjs(value.createdAt).format("DD/MM/YYYY HH:mm:ss");
        },
      },
    ];

    if (deletable) {
      initColumns.push({
        title: "Action",
        dataIndex: "id",
        key: "actions",
        render(id: string) {
          return (
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={() => {
                deleteModelMutation.mutate({
                  id,
                  options: {
                    storeId: store?.id,
                  },
                });
              }}
            />
          );
        },
      });
    }

    return initColumns;
  }, [deletable, deleteModelMutation, store?.currency, store?.id, store?.slug]);

  return (
    <>
      <div className="flex justify-between items-center">
        <div>
          {store?.businessType === BUSINESS_TYPE.RETAIL && addable && (
            <Button
              icon={<PlusCircleOutlined />}
              onClick={() => setOpenCreateModelModal(true)}
            >
              Create
            </Button>
          )}
        </div>

        <div className="flex justify-end gap-2 items-center">
          <Input.Search
            placeholder="Search..."
            allowClear
            onSearch={(value) => {
              setQueries({
                ...queries,
                search: value,
              });
            }}
          />
          <Button icon={<ReloadOutlined />} onClick={() => refetch()} />
        </div>
      </div>

      <Divider />
      <Table
        rowKey={"id"}
        columns={columns}
        dataSource={models?.data || []}
        loading={isLoadingModels}
        // expandable={{
        //   expandedRowrender: (record) => {
        //     return <VariantOptionsTables data={record?.variant?.options || []} />;
        //   },
        // }}
        pagination={{
          total: models?.total,
          current: queries.page,
          pageSize: queries.limit,
          onChange: (page, pageSize) => {
            setQueries({
              ...queries,
              page,
              limit: pageSize,
            });
          },
        }}
      />

      <CreateModelModal
        open={openCreateModelModal}
        product={product}
        onClose={() => setOpenCreateModelModal(false)}
        onSuccess={() => {
          setOpenCreateModelModal(false);
          refetch?.();
        }}
      />
    </>
  );
};

export default ProductModelsTable;
