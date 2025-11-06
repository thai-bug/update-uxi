import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { IProduct } from "@/services/sale/product/product.type";
import { IVariant } from "@/services/sale/variant/variant.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { MERCHANT_STATUS } from "@/utils/enums";
import { convertNumberWithCommas } from "@/utils/string";
import {
  DeleteOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { Link } from "@tanstack/react-router";
import { Button, Table, TablePaginationConfig } from "antd";
import { FC, useMemo, useState } from "react";
import { useRecoilValue } from "recoil";

interface OptionsListTableProps {
  data?: any[];
  loading?: boolean;
  pagination?: TablePaginationConfig;
  customColumns?: any[];
  slug?: string;
  isEdited?: boolean;
  isAddable?: boolean;
  isDeletable?: boolean;
  onReload?: () => void;
  variant?: IVariant;
}

const OptionsListTable: FC<OptionsListTableProps> = ({
  data,
  loading,
  pagination,
  customColumns,
  slug,
  isDeletable,
  isAddable,
  variant,
  onReload,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const [selectedOptions, setSelectedOptions] = useState<any[]>([]);

  const columns = useMemo(() => {
    if (customColumns?.length) {
      return customColumns;
    }

    const tempColumns = [
      {
        title: "Product",
        dataIndex: "product",
        render(value: IProduct) {
          return (
            <Link to={`/${slug}/sales/products/${value?.id}`}>
              {value?.name}
            </Link>
          );
        },
      },
      {
        title: "Variant",
        dataIndex: "variant",
        render(value: IVariant) {
          return (
            <Link to={`/${slug}/sales/variants/${value?.id}`}>
              {value?.value}
            </Link>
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
      },
    ];

    return tempColumns;
  }, [customColumns, slug, store?.currency]);

  return (
    <>
      <div className="mb-2 flex justify-between items-center">
        <div>
          {isAddable && (
            <Button
              icon={<PlusCircleOutlined />}
              type="primary"
              href={`/${slug}/sales/options/create?variantId=${variant?.id}`}
              target="_blank"
            >
              Add option
            </Button>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            icon={<ReloadOutlined />}
            loading={loading}
            onClick={onReload}
          />
          {isDeletable && (
            <Button
              icon={<DeleteOutlined />}
              danger
              disabled={!selectedOptions?.length}
            />
          )}
        </div>
      </div>

      <Table
        rowKey={"id"}
        dataSource={data || []}
        loading={loading}
        columns={columns}
        pagination={pagination}
        rowSelection={
          isDeletable
            ? {
                type: "checkbox",
                onChange: (
                  _selectedRowKeys: React.Key[],
                  selectedRows: any[]
                ) => {
                  setSelectedOptions(selectedRows);
                },
              }
            : undefined
        }
      />
    </>
  );
};

export default OptionsListTable;
