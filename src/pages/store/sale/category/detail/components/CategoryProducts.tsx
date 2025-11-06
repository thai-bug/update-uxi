import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetProductsQuery } from "@/hooks/sale";
import { ICategory } from "@/services/sale/category/category.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { convertNumberWithCommas } from "@/utils/string";
import { Link } from "@tanstack/react-router";
import { Image, Table, TableProps } from "antd";
import React, { FC, useMemo, useState } from "react";
import { useRecoilValue } from "recoil";

interface CategoryProductsProps {
  category: ICategory;
}

const CategoryProducts: FC<CategoryProductsProps> = ({ category }) => {
  const store = useRecoilValue(CurrentStoreState);

  const [queries, setQueries] = useState({
    categoryId: category?.id,
    page: 1,
    pageSize: 10,
    storeSlug: store?.slug,
    storeId: store?.id,
  });

  const { data: products, isLoading } = useGetProductsQuery(queries, {
    refetchOnWindowFocus: false,
    enabled: !!store?.id,
  });

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "Image",
        dataIndex: "image",
        render(value: string) {
          return <Image src={value} alt="" width={50} />;
        },
        width: 100,
      },
      {
        title: "Name",
        dataIndex: "name",
        render: (value: string, record: any) => {
          return (
            <Link
              to={`/${store?.slug}/sales/products/${record?.id}`}
              target="_blank"
            >
              {value}
            </Link>
          );
        },
        width: 300,
        fixed: "left",
      },
      {
        title: `Price (${store?.currency || "AUD"})`,
        dataIndex: "price",
        render: (value: number) => {
          return convertNumberWithCommas((value || 0) / 100);
        },
        width: 150,
      },
      {
        title: `Online price (${store?.currency || "AUD"})`,
        dataIndex: "onlinePrice",
        render: (value: number) => {
          return convertNumberWithCommas((value || 0) / 100);
        },
        width: 150,
      },
      {
        title: "Status",
        dataIndex: "status",
        render: (value: number) => {
          return <MerchantStatusTag statusId={value} />;
        },
      },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render: (value: string) => {
          return dayjs(value).format("DD/MM/YYYY HH:mm:ss");
        },
      },
    ];
  }, [store?.currency, store?.slug]);

  return (
    <Table
      rowKey={"id"}
      loading={isLoading}
      dataSource={products?.data || []}
      columns={columns}
      pagination={{
        current: queries.page,
        pageSize: queries.pageSize,
        total: products?.total,
        onChange(page, pageSize) {
          setQueries((prev) => ({
            ...prev,
            page,
            pageSize,
          }));
        },
      }}
    />
  );
};

export default CategoryProducts;
