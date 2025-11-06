import FFMStatusTag from "@/components/helpers/FFMStatusTag";
import { useGetStorageLabelHistoriesQuery } from "@/hooks/fulfillment";
import { IModel } from "@/services/sale/model/model.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { FFMStatus } from "@/utils/enums";
import { Link } from "@tanstack/react-router";
import { Table, TableProps, Typography } from "antd";
import dayjs from "dayjs";
import { FC, useMemo, useState } from "react";
import { useRecoilValue } from "recoil";

interface ModelStorageLabelHistoriesProps {
  data: IModel;
}

const ModelStorageLabelHistories: FC<ModelStorageLabelHistoriesProps> = ({
  data,
}) => {
  const currentStore = useRecoilValue(CurrentStoreState);

  const [queries, setQueries] = useState({});

  const { data: storageLabelHistories, isLoading } =
    useGetStorageLabelHistoriesQuery(
      {
        ...queries,
        storeSlug: currentStore?.slug,
        modelId: data?.id as string,
      },
      { refetchOnWindowFocus: false, enabled: false }
    );

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "ID",
        dataIndex: "id",
        key: "id",
      },
      {
        title: "Quantity",
        dataIndex: "quantity",
        key: "quantity",
        render: (value: number) => {
          return (
            <Typography.Text type={value > 0 ? "success" : "danger"}>
              {value > 0 ? `+${value}` : `${value}`}
            </Typography.Text>
          );
        },
      },
      {
        title: "Storage Label",
        dataIndex: "storageLabel",
        render(value: any) {
          return (
            <Typography.Link
              href={`/${currentStore?.slug}/fulfillment/storage-labels/${value?.code}`}
              copyable
              target="_blank"
            >
              {value?.code}
            </Typography.Link>
          );
        },
      },
      {
        title: "Status",
        dataIndex: "status",
        render(value: FFMStatus, record: any) {
          if (record?.storageLabel?.status === FFMStatus.ACTIVE) {
            return <FFMStatusTag status={value} />;
          }
          return <FFMStatusTag status={record?.storageLabel?.status} />;
        },
      },
      {
        title: "Reason",
        dataIndex: "reason",
        render(_: string, record: any) {
          if (record?.status === FFMStatus.PICKED) {
            return (
              <Link
                to="/$slug/orders/$code"
                params={{
                  code: record?.pickingJob?.packingJob?.orderCode,
                  slug: currentStore?.slug,
                }}
                target="_blank"
              >
                Stock for order: {record?.pickingJob?.packingJob?.orderCode}
              </Link>
            );
          }

          return record?.reason;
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
  }, [currentStore?.slug]);

  return (
    <Table
      rowKey={"id"}
      dataSource={storageLabelHistories?.data || []}
      columns={columns}
      loading={isLoading}
      pagination={{
        pageSize: 10,
        onChange: (page: number) => {
          setQueries((prev) => ({ ...prev, page }));
        },
      }}
    />
  );
};

export default ModelStorageLabelHistories;
