import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { IModelConfig } from "@/services/sale/model-config/model-config.type";
import { IModel } from "@/services/sale/model/model.type";
import { dayjs } from "@/utils/dayjs";
import { MERCHANT_STATUS } from "@/utils/enums";
import { ReloadOutlined } from "@ant-design/icons";
import { Link } from "@tanstack/react-router";
import { Button, Table, TableProps, TablePaginationConfig } from "antd";
import { FC, useMemo } from "react";

interface VariantModelConfigsTableProps {
  data: IModelConfig[];
  pagination?: TablePaginationConfig;
  loading?: boolean;
  customColumns?: any[];
  onReload?: () => void;
  slug?: string;
}

const VariantModelConfigsTable: FC<VariantModelConfigsTableProps> = ({
  data,
  customColumns,
  loading,
  pagination,
  onReload,
  slug,
}) => {
  const columns: TableProps["columns"] = useMemo(() => {
    if (customColumns?.length) {
      return customColumns;
    }

    return [
      {
        title: "ID",
        dataIndex: "id",
        render(value: string) {
          return (
            <Link to={`/${slug}/sales/model-configs/${value}`} target="_blank">
              {value}
            </Link>
          );
        },
      },
      {
        title: "Model",
        dataIndex: "model",
        render(value: IModel) {
          return (
            <Link
              to={`/${slug}/sales/inventories/${value?.name}`}
              target="_blank"
            >
              {value?.name}
            </Link>
          );
        },
      },
      // {
      //   title: `Price (${store?.currency || "AUD"})`,
      //   dataIndex: "price",
      //   render(value: number) {
      //     return convertNumberWithCommas((value || 0) / 100);
      //   },
      // },
      // {
      //   title: `Online Price (${store?.currency || "AUD"})`,
      //   dataIndex: "onlinePrice",
      //   render(value: number) {
      //     return convertNumberWithCommas((value || 0) / 100);
      //   },
      // },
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
        render(value: MERCHANT_STATUS) {
          return dayjs(value).format("YYYY-MM-DD");
        },
      },
    ];
  }, [customColumns, slug]);

  return (
    <>
      <div className="mb-2 flex justify-between items-center">
        <div>
          {/* {isAddable && (
            <Button
              icon={<PlusCircleOutlined />}
              type="primary"
              href={`/${slug}/sales/options/create?variantId=${variant?.id}`}
              target="_blank"
            >
              Add option
            </Button>
          )} */}
        </div>

        <div className="flex gap-2">
          <Button
            icon={<ReloadOutlined />}
            loading={loading}
            onClick={onReload}
          />
          {/* {isDeletable && (
            <Button
              icon={<DeleteOutlined />}
              danger
              disabled={!selectedOptions?.length}
            />
          )} */}
        </div>
      </div>
      <Table
        rowKey={"id"}
        columns={columns}
        loading={loading}
        dataSource={data}
        pagination={pagination}
      />
    </>
  );
};

export default VariantModelConfigsTable;
