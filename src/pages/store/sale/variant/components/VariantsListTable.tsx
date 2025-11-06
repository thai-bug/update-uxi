import { getRouteApi, Link } from "@tanstack/react-router";
import { Table, TablePaginationConfig } from "antd";
import { FC, useMemo } from "react";

import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { IAttribute } from "@/services/sale/attribute/attribute.type";
import { dayjs } from "@/utils/dayjs";
import { MERCHANT_STATUS } from "@/utils/enums";
import { IVariant } from "@/services/sale/variant/variant.type";
import { useWindowSize } from "usehooks-ts";

interface VariantsListTableProps {
  data: any[];
  pagination?: TablePaginationConfig;
  customColumns?: [];
  loading?: boolean;
}

const routeApi = getRouteApi("/_authenticated/$slug/sales/variants/");

const VariantsListTable: FC<VariantsListTableProps> = ({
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
        title: "Value",
        dataIndex: "value",
        render(value: string, record: IVariant) {
          return (
            <Link to={`/${slug}/sales/variants/${record.id}`} target="_blank">
              {value}
            </Link>
          );
        },
      },
      {
        title: "Attribute",
        dataIndex: "attribute",
        render(value: IAttribute) {
          return (
            <Link to={`/${slug}/sales/attributes/${value?.id}`} target="_blank">
              {value?.name}
            </Link>
          );
        },
        ...(width >= 768 ? {} : { width: 70 }),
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
  }, [customColumns, slug, width]);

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

export default VariantsListTable;
