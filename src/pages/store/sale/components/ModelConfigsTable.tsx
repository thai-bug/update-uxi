import { IVariant } from "@/services/sale/variant/variant.type";
import { dayjs } from "@/utils/dayjs";
import {
  DeleteOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { Link } from "@tanstack/react-router";
import { Button, Table, TablePaginationConfig } from "antd";
import { FC, useMemo, useState } from "react";
import { IModel } from "@/services/sale/model/model.type";
import { IModelConfig } from "@/services/sale/model-config/model-config.type";
import AddModelConfigModal from "../model/components/AddModelConfigModal";

interface ModelConfigsTableProps {
  data?: any[];
  customColumns?: any[];
  loading?: boolean;
  pagination?: TablePaginationConfig;
  slug: string;
  isAddable?: boolean;
  isDeletable?: boolean;
  isEditable?: boolean;
  addText?: string;
  model?: IModel;
  onAddedSuccess?: () => void;
  onReload?: () => void;
}

const ModelConfigsTable: FC<ModelConfigsTableProps> = ({
  data,
  customColumns,
  loading,
  pagination,
  slug,
  isAddable,
  isDeletable,
  isEditable,
  addText,
  model,
  onAddedSuccess,
  onReload,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedModelConfig, setSelectedModelConfig] =
    useState<IModelConfig>();

  const columns = useMemo(() => {
    if (customColumns?.length) {
      return customColumns;
    }

    return [
      {
        title: "Attribute",
        dataIndex: "variant",
        key: "attribute",
        render(variant: IVariant) {
          return (
            <Link
              to={`/${slug}/sales/attributes/${variant?.attribute?.id}`}
              target="_blank"
            >
              {variant?.attribute?.name}
            </Link>
          );
        },
      },
      {
        title: "Variant",
        dataIndex: "variant",
        key: "value",
        render(variant: IVariant) {
          return (
            <Link to={`/${slug}/sales/variants/${variant?.id}`} target="_blank">
              {variant?.value}{" "}
              {variant?.attribute?.unit && `(${variant?.attribute?.unit})`}
            </Link>
          );
        },
      },
      {
        title: "Model",
        dataIndex: "model",
        key: "value",
        render(model: IModel) {
          return (
            <Link
              to={`/${slug}/sales/inventories/${model?.id}`}
              target="_blank"
            >
              {model?.name}
            </Link>
          );
        },
      },
      // {
      //   title: "Price (store?.currency || 'AUD')",
      //   dataIndex: "price",
      //   render(value: number) {
      //     return convertNumberWithCommas((value || 0) / 100);
      //   },
      // },
      // {
      //   title: "Online Price (store?.currency || 'AUD')",
      //   dataIndex: "onlinePrice",
      //   render(value: number) {
      //     return convertNumberWithCommas((value || 0) / 100);
      //   },
      // },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render(value: string) {
          return dayjs(value).format("DD/MM/YYYY HH:mm:ss");
        },
      },
    ];
  }, [customColumns, slug]);

  return (
    <>
      <div className="mb-2 flex justify-between items-center">
        <div>
          {isAddable && (
            <Button
              icon={<PlusCircleOutlined />}
              type="primary"
              onClick={() => setIsOpen(true)}
            >
              {addText || "Add option"}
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
              // disabled={!selectedOptions?.length}
            />
          )}
        </div>
      </div>

      <Table
        rowKey={"id"}
        loading={loading}
        columns={columns}
        dataSource={data}
        pagination={pagination}
        onRow={(record) => {
          return {
            onClick: () => {
              if (isEditable) {
                setSelectedModelConfig(record);
              }
            },
          };
        }}
      />

      <AddModelConfigModal
        model={model}
        open={isOpen || !!selectedModelConfig}
        data={selectedModelConfig}
        slug={slug}
        onClose={() => {
          setIsOpen(false);
          setSelectedModelConfig(undefined);
        }}
        onSuccess={() => {
          setIsOpen(false);
          setSelectedModelConfig(undefined);
          onAddedSuccess?.();
        }}
      />
    </>
  );
};

export default ModelConfigsTable;
