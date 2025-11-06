import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { IAttribute } from "@/services/sale/attribute/attribute.type";
import { IVariant } from "@/services/sale/variant/variant.type";
import { dayjs } from "@/utils/dayjs";
import { MERCHANT_STATUS } from "@/utils/enums";
import { DeleteOutlined, ReloadOutlined } from "@ant-design/icons";
import { IconCirclePlus } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { Button, Table, TableProps, TablePaginationConfig } from "antd";
import { FC, useMemo, useState } from "react";
import CreateVariantModal from "./CreateVariantModal";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";

interface VariantsListTableProps {
  data?: any[];
  loading?: boolean;
  pagination?: TablePaginationConfig;
  customColumns?: any[];
  slug?: string;
  isEdited?: boolean;
  isAddable?: boolean;
  isDeletable?: boolean;
  onReload?: () => void;
  attribute?: Partial<IAttribute>;
}

const VariantsListTable: FC<VariantsListTableProps> = ({
  data,
  loading,
  pagination,
  customColumns,
  isDeletable,
  isAddable,
  attribute,
  onReload,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const [openCreateVariantModal, setOpenCreateVariantModal] =
    useState<boolean>(false);
  const [selectedVariants, setSelectedVariants] = useState<any[]>([]);

  const columns = useMemo(() => {
    if (customColumns?.length) {
      return customColumns;
    }

    const tempColumns = [
      {
        title: "Value",
        dataIndex: "value",
        render(_: string, record: IVariant) {
          return (
            <Link
              to={`/${store?.slug}/sales/variants/${record?.id}`}
              target="_blank"
            >
              {record?.value}
            </Link>
          );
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
  }, [customColumns, store?.slug]);

  return (
    <>
      <div className="mb-2 flex justify-between items-center">
        <div>
          {isAddable && (
            <Button
              icon={<IconCirclePlus />}
              type="primary"
              onClick={() => setOpenCreateVariantModal(true)}
            >
              Add variant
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
              disabled={!selectedVariants?.length}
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
                  setSelectedVariants(selectedRows);
                },
              }
            : undefined
        }
      />

      <CreateVariantModal
        open={openCreateVariantModal}
        attribute={attribute}
        onClose={() => setOpenCreateVariantModal(false)}
        onSuccess={() => {
          setOpenCreateVariantModal(false);
          onReload?.();
        }}
      />
    </>
  );
};

export default VariantsListTable;
