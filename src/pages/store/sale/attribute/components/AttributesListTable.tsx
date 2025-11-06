import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { IAttribute } from "@/services/sale/attribute/attribute.type";
import { dayjs } from "@/utils/dayjs";
import { MERCHANT_STATUS } from "@/utils/enums";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Table, TableProps, TablePaginationConfig } from "antd";
import { FC, useMemo } from "react";
import { useWindowSize } from "usehooks-ts";

interface AttributesListTableProps {
  data: IAttribute[];
  pagination?: TablePaginationConfig;
  customColumns?: [];
  loading?: boolean;
}

const routeApi = getRouteApi("/_authenticated/$slug/sales/attributes/");

const AttributesListTable: FC<AttributesListTableProps> = ({
  data,
  pagination,
  customColumns,
  loading,
}) => {
  const { slug } = routeApi.useParams();
  const { width } = useWindowSize({
    debounceDelay: 100,
  });
  const columns = useMemo(() => {
    if (customColumns?.length) {
      return customColumns;
    }

    return [
      {
        title: "Name",
        dataIndex: "name",
        render(_: string, record: any) {
          return (
            <Link
              to={`/${slug}/sales/attributes/${record?.id}`}
              target="_blank"
            >
              {record?.name}
            </Link>
          );
        },
      },
      {
        title: "Unit",
        dataIndex: "unit",
        render(value: string) {
          return value || "-";
        },
        ...(width >= 768 ? {} : { width: 60 }),
      },
      {
        title: "Status",
        dataIndex: "status",
        render(value: MERCHANT_STATUS) {
          return <MerchantStatusTag statusId={value} />;
        },
      },
      {
        title: "Created At",
        dataIndex: "created_at",
        render(value: string) {
          return dayjs(value).format("DD/MM/YYYY HH:mm:ss");
        },
      },
    ];
  }, [customColumns, slug]);

  return (
    <Table
      className="[&_.epis-table-cell]:!p-2 md:[&_.epis-table-cell]:!p-4 [&_.epis-table-cell]:!text-[12px] md:[&_.epis-table-cell]:!text-[14px]"
      rowKey={"id"}
      loading={loading}
      pagination={pagination}
      dataSource={data}
      columns={columns}
      scroll={{ x: "max-content", y: 550 }}
    />
  );
};

export default AttributesListTable;
