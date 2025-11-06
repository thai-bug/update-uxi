import FFMStatusTag from "@/components/helpers/FFMStatusTag";
import { useGetStorageLabelsQuery } from "@/hooks/fulfillment";
import { IModel } from "@/services/sale/model/model.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { FFMStatus } from "@/utils/enums";
import { Table, TableProps, Typography } from "antd";
import dayjs from "dayjs";
import { FC, useMemo, useState } from "react";
import { useRecoilValue } from "recoil";

interface ModelStorageLabelsProps {
  data: IModel;
}

const ModelStorageLabels: FC<ModelStorageLabelsProps> = ({ data }) => {
  const currentStore = useRecoilValue(CurrentStoreState);

  const [queries, setQueries] = useState({});

  const { data: storageLabels, isLoading } = useGetStorageLabelsQuery(
    { ...queries, storeSlug: currentStore?.slug, modelId: data?.id as string },
    { refetchOnWindowFocus: false, enabled: !!currentStore?.slug }
  );

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "code",
        dataIndex: "code",
        render(value: string) {
          return (
            <Typography.Link
              href={`/${currentStore?.slug}/fulfillment/storage-labels/${value}`}
              copyable
              target="_blank"
            >
              {value}
            </Typography.Link>
          );
        },
      },
      {
        title: "Remained quantity",
        dataIndex: "quantity",
      },
      {
        title: "Status",
        dataIndex: "status",
        render(value: FFMStatus) {
          return <FFMStatusTag status={value} />;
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
      dataSource={storageLabels?.data || []}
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

export default ModelStorageLabels;
