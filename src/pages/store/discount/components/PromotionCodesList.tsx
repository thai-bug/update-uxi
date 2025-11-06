import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetPromotionCodesQuery } from "@/hooks/discount";
import { useGetSettingValueByKeyQuery } from "@/hooks/setting";
import { dayjs } from "@/utils/dayjs";
import { PlusCircleOutlined, ReloadOutlined } from "@ant-design/icons";
import { Link } from "@tanstack/react-router";
import { Button, Divider, Input, Table, TableProps, Typography } from "antd";
import { round } from "lodash";
import { FC, useMemo } from "react";

interface PromotionCodesListProps {
  queries?: any;
  onChange?: (page: number, pageSize: number) => void;
  onSearch?: (value: string) => void;
}

const PromotionCodesList: FC<PromotionCodesListProps> = ({
  queries,
  onChange,
  onSearch,
}) => {
  const {
    data: promotionCodes,
    isLoading,
    isFetching,
    refetch,
  } = useGetPromotionCodesQuery(queries, {
    refetchOnWindowFocus: false,
    enabled: !!queries?.storeId || !!queries?.storeSlug,
  });

  const { data: discountTypes } = useGetSettingValueByKeyQuery(
    "discount.promotion.promotionCodeTypes",
    {
      refetchOnWindowFocus: false,
    }
  );

  const columns: TableProps["columns"] = useMemo(() => {
    const items: TableProps["columns"] = [
      {
        title: "Code",
        dataIndex: "code",
        render(value: string, record: any) {
          return (
            <Link to={`/$slug/discount/promotion-codes/${record?.id}`}>
              <Typography.Link
                copyable
                onCopy={(e) => {
                  e.preventDefault();
                  navigator.clipboard.writeText(value);
                }}
              >
                {value}
              </Typography.Link>
            </Link>
          );
        },
        fixed: "left",
        width: 200,
      },
      {
        title: "Promotion",
        dataIndex: "promotion",
        render(value: any) {
          return (
            <Link to={`/$slug/discount/promotions/${value?.code}`}>
              {value?.name}
            </Link>
          );
        },
        fixed: "left",
        width: 150,
      },
      {
        title: "Status",
        dataIndex: "status",
        render(value: any) {
          return <MerchantStatusTag statusId={value} />;
        },
      },
      {
        title: "Discount type",
        dataIndex: "type",
        render(value: string) {
          const type = discountTypes?.find((item: any) => item.value === value);

          return type?.label;
        },
      },
      {
        title: "Discount value",
        dataIndex: "discountValue",
        render(value: number, record: any) {
          switch (record.type) {
            case "PERCENTAGE":
              return `${value || "-"}%`;

            case "FIXED_AMOUNT":
              return `$${round(value / 100, 2)}`;
          }

          return "";
        },
      },
      {
        title: "Usage",
        dataIndex: "usageLimitType",
        render(value: string, record: any) {
          switch (value) {
            case "LIMITED":
              return `${record.usageLimit} times | ${record.availableUsageLimit} remained`;
          }

          return "No limit";
        },
      },
      {
        title: "Available date",
        dataIndex: "startedDate",
        render(value: number, record: any) {
          return `${dayjs(value).format("DD/MM/YYYY")} - ${record?.endedDate && dayjs(record?.endedDate).format("DD/MM/YYYY")}`;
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

    return items;
  }, [discountTypes]);

  return (
    <>
      <div className="flex justify-between items-center">
        <Link
          to={`/$slug/discount/promotion-codes/create?promotionCode=${queries?.promotionCode || ""}`}
          params={{
            slug: queries?.storeSlug,
          }}
          target="_blank"
        >
          <Button icon={<PlusCircleOutlined />}>Create</Button>
        </Link>

        <div className="flex gap-2">
          <Input.Search
            onSearch={(value) => {
              onSearch?.(value);
            }}
            placeholder="Search ..."
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={() => refetch()}
            loading={isLoading || isFetching}
          />
        </div>
      </div>

      <Divider />

      <Table
        rowKey="id"
        columns={columns}
        loading={isLoading}
        dataSource={promotionCodes?.data || []}
        pagination={{
          total: promotionCodes?.total,
          current: queries?.page || 1,
          pageSize: queries?.limit || 10,
          onChange: onChange,
        }}
        scroll={{
          x: "max-content",
        }}
      />
    </>
  );
};

export default PromotionCodesList;
