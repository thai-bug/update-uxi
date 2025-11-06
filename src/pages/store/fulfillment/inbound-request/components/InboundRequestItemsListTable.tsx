import { FC, useMemo, useState } from "react";
import InboundRequestItemModal from "./InboundRequestItemModal";
import { Button, message, Table, TableProps } from "antd";
import { DeleteOutlined, PlusCircleOutlined } from "@ant-design/icons";

import { Link } from "@tanstack/react-router";
import { IInboundRequest } from "@/services/fulfillment/inbound-requests/inbound-request.type";
import { IModel } from "@/services/sale/model/model.type";
import { dayjs } from "@/utils/dayjs";
import { useMutation } from "@tanstack/react-query";
import { removeInboundRequestItem } from "@/services/fulfillment/inbound-requests/inbound-request.api";
import { FFMStatus } from "@/utils/enums";

interface InboundRequestItemsListTableProps {
  inboundRequest?: IInboundRequest;
  data?: any[];
  isAddable?: boolean;
  isDeletable?: boolean;
  isEditable?: boolean;
  refetch?: () => void;
}

const InboundRequestItemsListTable: FC<InboundRequestItemsListTableProps> = ({
  inboundRequest,
  data,
  isAddable,
  isDeletable,
  isEditable,
  refetch,
}) => {
  const [selectedInboundRequestItem, setSelectedInboundRequestItem] =
    useState<any>(null);

  const removeInboundRequestItemMutation = useMutation({
    mutationFn: removeInboundRequestItem,
    onSuccess: () => {
      refetch?.();
    },
    onError(error: any) {
      message.error(
        error.response?.data?.message || "Delete inbound request item failed"
      );
    },
  });

  const columns: TableProps["columns"] = useMemo(() => {
    const initColumns: any[] = [
      {
        title: "Model",
        dataIndex: "model",
        render(data: IModel) {
          return (
            <Link
              to={`/${inboundRequest?.storeSlug}/sales/inventories/${data?.id}`}
              target="_blank"
            >
              {data?.name}
            </Link>
          );
        },
      },
      {
        title: "Product",
        dataIndex: "model",
        key: "product",
        render(data: IModel) {
          return (
            <Link
              to={`/${inboundRequest?.storeSlug}/sales/products/${data?.product?.id}`}
              target="_blank"
            >
              {data?.product?.name}
            </Link>
          );
        },
      },
      {
        title: "Expected Quantity",
        dataIndex: "expectedQuantity",
        render(data: number) {
          return data;
        },
      },
      {
        title: "Actual Quantity",
        dataIndex: "actualQuantity",
        render(data: number) {
          return data;
        },
      },
      {
        title: "Remained Quantity",
        dataIndex: "remainedQuantity",
        render(data: number) {
          return data;
        },
      },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render(data: string) {
          return dayjs(data).format("HH:mm DD/MM/YYYY");
        },
      },
    ];

    if (isDeletable && inboundRequest?.status === FFMStatus.INITIALIZED) {
      initColumns.push({
        dataIndex: "id",
        title: "",
        key: "action",
        render(id: string) {
          return (
            <Button
              icon={<DeleteOutlined />}
              onClick={(e) => {
                e.stopPropagation();

                removeInboundRequestItemMutation.mutate({
                  id,
                  inboundRequestCode: inboundRequest?.code as string,
                  storeSlug: inboundRequest?.storeSlug as string,
                });
              }}
              danger
            />
          );
        },
      });
    }

    return initColumns;
  }, [
    inboundRequest?.code,
    inboundRequest?.status,
    inboundRequest?.storeSlug,
    isDeletable,
    removeInboundRequestItemMutation,
  ]);

  return (
    <>
      {isAddable && inboundRequest?.status === FFMStatus.INITIALIZED && (
        <div className="my-2">
          <Button
            icon={<PlusCircleOutlined />}
            className="btn btn-primary"
            onClick={() => setSelectedInboundRequestItem({})}
          >
            Add
          </Button>
        </div>
      )}

      <Table
        rowKey={"id"}
        dataSource={data}
        columns={columns}
        onRow={(record) => {
          return {
            onClick: () => {
              if (
                isEditable &&
                inboundRequest?.status === FFMStatus.INITIALIZED
              ) {
                setSelectedInboundRequestItem(record);
                // setSelectedModelConfig(record);
              }
            },
          };
        }}
      />

      <InboundRequestItemModal
        inboundRequest={inboundRequest}
        open={!!selectedInboundRequestItem}
        data={selectedInboundRequestItem}
        onClose={() => setSelectedInboundRequestItem(null)}
        isAddable={isAddable}
        isEditable={!!selectedInboundRequestItem}
        onSuccess={() => {
          setSelectedInboundRequestItem(null);
          refetch?.();
        }}
      />
    </>
  );
};

export default InboundRequestItemsListTable;
