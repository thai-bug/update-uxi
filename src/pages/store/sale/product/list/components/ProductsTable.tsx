import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetHsCodesQuery } from "@/hooks/setting";
import { ICategory } from "@/services/sale/category/category.type";
import { IProduct } from "@/services/sale/product/product.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { BUSINESS_TYPE } from "@/utils/enums";
import { convertNumberWithCommas } from "@/utils/string";
import { Link } from "@tanstack/react-router";
import { Image, Table, TableProps, TablePaginationConfig } from "antd";
import convert from "convert-units";
import { get, round } from "lodash";
import { FC, useMemo } from "react";
import { useRecoilValue } from "recoil";
import { useWindowSize } from "usehooks-ts";

interface ProductsTableProps {
  data?: IProduct[];
  pagination?: TablePaginationConfig;
  isLoading?: boolean;
  customColumns?: TableProps["columns"];
}

const ProductsTable: FC<ProductsTableProps> = ({
  data,
  pagination,
  isLoading,
  customColumns,
}) => {
  const { width } = useWindowSize({
    debounceDelay: 100,
  });
  const store = useRecoilValue(CurrentStoreState);

  const { data: hsCodes } = useGetHsCodesQuery({
    enabled: [BUSINESS_TYPE.FULFILLMENT, BUSINESS_TYPE.RETAIL].includes(
      store?.businessType
    ),
    refetchOnWindowFocus: false,
  });

  const columns: TableProps["columns"] = useMemo(() => {
    const initColumns: any[] = [
      {
        title: "Image",
        dataIndex: "image",
        render(value: string) {
          return <Image src={value} alt="" className="!w-[40px] md:w-[50px]" />;
        },
        ...(width >= 768 ? { width: 100 } : {}),
        fixed: "left",
      },
      {
        title: "Name",
        dataIndex: "name",
        render: (value: string, record: any) => {
          return (
            <Link to={`/$slug/sales/products/${record?.id}`} replace>
              {value}
            </Link>
          );
        },
        ...(width >= 768 ? { width: 300 } : {}),
        fixed: "left",
      },
      {
        title: "Category",
        dataIndex: "category",
        render: (value: ICategory) => {
          return !value?.name ? (
            "-"
          ) : (
            <Link
              to={`/${store?.slug}/sales/categories/${value?.id}`}
              target="_blank"
            >
              {value?.name}
            </Link>
          );
        },
      },
    ];

    if (
      [BUSINESS_TYPE.RETAIL, BUSINESS_TYPE.FULFILLMENT].includes(
        store?.businessType as BUSINESS_TYPE
      )
    ) {
      initColumns.push(
        {
          title: `HS Code`,
          dataIndex: "hsCode",
          key: "hsCode",
          render: (value: string) => {
            return (
              (hsCodes || []).find((item: any) => item?.hs_code === value)
                ?.name || "-"
            );
          },
          ...(width >= 768 ? { width: 150 } : { width: 60 }),
        },
        {
          title: `SKU`,
          dataIndex: "sku",
          key: "sku",
          render: (value: string) => {
            return value;
          },
          ...(width >= 768 ? { width: 150 } : { width: 60 }),
        },
        {
          title: `Weight (kg)`,
          dataIndex: "defaultModel",
          key: "weight",
          render: (_: number, record: any) => {
            return round(
              convert(
                get(record, "defaultModel.weight", 0) ||
                  get(record, "models.0.weight", 0)
              )
                .from("g")
                .to("kg"),
              2
            );
          },
          ...(width >= 768 ? { width: 150 } : { width: 60 }),
        }
      );
    }

    if (store?.businessType === BUSINESS_TYPE.RETAIL) {
      initColumns.push(
        {
          title: `Price (${store?.currency || "AUD"})`,
          dataIndex: "price",
          render: (_: number, record: any) => {
            return convertNumberWithCommas(
              round(
                (get(record, "defaultModel.price", 0) ||
                  get(record, "models.0.price", 0)) / 100,
                0
              )
            );
          },
          ...(width >= 768 ? { width: 150 } : { width: 60 }),
        },
        {
          title: `Online price (${store?.currency || "AUD"})`,
          dataIndex: "onlinePrice",
          render: (_: number, record: any) => {
            return convertNumberWithCommas(
              round(
                (get(record, "defaultModel.onlinePrice", 0) ||
                  get(record, "models.0.onlinePrice", 0)) / 100,
                0
              )
            );
          },
          ...(width >= 768 ? { width: 150 } : { width: 60 }),
        }
      );
    }

    if (store?.businessType === BUSINESS_TYPE.RESTAURANT) {
      initColumns.push(
        {
          title: `Price (${store?.currency || "AUD"})`,
          dataIndex: "price",
          render: (value: number) => {
            return convertNumberWithCommas(round((value || 0) / 100, 2));
          },
          ...(width >= 768 ? { width: 150 } : { width: 60 }),
        },
        {
          title: `Online price (${store?.currency || "AUD"})`,
          dataIndex: "onlinePrice",
          render: (value: number) => {
            return convertNumberWithCommas(round((value || 0) / 100, 2));
          },
          ...(width >= 768 ? { width: 150 } : { width: 60 }),
        }
      );
    }

    initColumns.push(
      {
        title: "Status",
        dataIndex: "status",
        render: (value: number, record: IProduct) => {
          return <MerchantStatusTag statusId={value || record?.statusId} />;
        },
      },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render: (value: string) => {
          return dayjs(value).format("DD/MM/YYYY HH:mm:ss");
        },
      }
    );

    return initColumns;
  }, [store?.businessType, store?.currency, store?.slug, width]);

  return (
    <Table
      rowKey={"id"}
      className="[&_.epis-table-cell]:!p-2 md:[&_.epis-table-cell]:!p-4 [&_.epis-table-cell]:!text-[12px] md:[&_.epis-table-cell]:!text-[14px]"
      bordered
      columns={customColumns?.length ? customColumns : columns}
      dataSource={data}
      pagination={pagination}
      loading={isLoading}
      scroll={{ x: "max-content", y: 550 }}
    />
  );
};

export default ProductsTable;
