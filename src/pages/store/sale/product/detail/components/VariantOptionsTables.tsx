import { CurrentStoreState } from "@/services/store/store.state";
import { convertNumberWithCommas } from "@/utils/string";
import { Table, TableProps } from "antd";
import { FC, useMemo } from "react";
import { useRecoilValue } from "recoil";

interface VariantOptionsTablesProps {
  data: any[];
}

const VariantOptionsTables: FC<VariantOptionsTablesProps> = ({ data }) => {
  const store = useRecoilValue(CurrentStoreState);

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "Value",
        dataIndex: "value",
      },
      {
        title: `Price (${store?.currency || "AUD"})`,
        dataIndex: "price",
        render(value: number) {
          return convertNumberWithCommas((value || 0) / 100);
        },
      },
      {},
    ];
  }, [store?.currency]);

  return <Table rowKey={"id"} dataSource={data} columns={columns} />;
};

export default VariantOptionsTables;
