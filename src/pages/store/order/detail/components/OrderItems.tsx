import NoDataComponent from "@/components/helpers/NoData";
import { IProduct } from "@/services/sale/product/product.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { convertNumberWithCommas } from "@/utils/string";
import { Table, TableProps } from "antd";
import { useMemo } from "react";
import { useRecoilValue } from "recoil";

interface IProps {
  products: IProduct[];
}

function OrderItems({ products }: IProps) {
  const store = useRecoilValue(CurrentStoreState);

  const columns: TableProps<any>["columns"] = useMemo(() => {
    return [
      {
        dataIndex: "name",
        title: "Name",
      },
      {
        dataIndex: "price",
        title: `Price (${store?.currency || "AUD"})`,
        render: (price: number) => {
          return `${convertNumberWithCommas(+(price / 100))}`;
        },
      },
      {
        dataIndex: "quantity",
        title: "Quantity",
        render: (quantity: number) => {
          return `${convertNumberWithCommas(quantity)}`;
        },
      },
      {
        dataIndex: "price",
        key: "total",
        title: <>Total ({store?.currency || "AUD"})</>,
        render: (_: any, record: IProduct) => {
          return `${convertNumberWithCommas(
            +((Number(record?.price) * Number(record?.quantity)) / 100)
          )}`;
        },
      },
    ];
  }, [store?.currency]);

  return (
    <Table
      locale={{ emptyText: <NoDataComponent /> }}
      rowKey={"id"}
      dataSource={products}
      columns={columns}
      // expandable={{
      //   expandedRowrender: (record) => (
      //     <CommonVariantTable variants={record?.variants || []} />
      //   ),
      // }}
    />
  );
}

export default OrderItems;
