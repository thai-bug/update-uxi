import { useGetTransferInfoQuery, useGetTransfersQuery } from "@/hooks/store";
import { EyeFilled, PlusCircleOutlined } from "@ant-design/icons";
import {
  Button,
  Input,
  Popover,
  Spin,
  Table,
  TableProps,
  Typography,
} from "antd";
import dayjs from "dayjs";
import { useMemo, useState } from "react";
import { CurrentStoreState } from "@/services/store/store.state";
import { useRecoilValue } from "recoil";
import AddTransferModal from "./AddTransferModal";
import TransferInfo from "./TransferInfo";

export const TransferList = () => {
  const store = useRecoilValue(CurrentStoreState);
  const [queries, setQueries] = useState<any>({
    page: 1,
    limit: 10,
  });

  const [isShow, setIsShow] = useState(false);

  const [selectedShowInfoCode, setSelectedShowInfoCode] = useState<string>("");

  const {
    data: transfer,
    isLoading,
    refetch,
  } = useGetTransfersQuery(
    {
      ...queries,
      storeId: store?.id as string,
      limit: 10,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const { data: transferInfo, isLoading: isLoadingTransferInfo } =
    useGetTransferInfoQuery(
      selectedShowInfoCode,
      {
        storeId: store?.id as string,
      },
      {
        enabled: !!selectedShowInfoCode,
      }
    );

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "Code",
        dataIndex: "code",
        render(value: any) {
          return <Typography.Text copyable>{value}</Typography.Text>;
        },
        fixed: "left",
      },
      {
        title: "Email",
        dataIndex: "email",
        key: "email",
        render(data: any) {
          return data && <Typography.Text copyable>{data}</Typography.Text>;
        },
      },
      {
        title: "Phone number",
        dataIndex: "phoneNumber",
        render(data: any) {
          return data && <Typography.Text copyable>{data}</Typography.Text>;
        },
      },
      {
        title: "Currency",
        dataIndex: "currency",
        key: "amount",
      },
      {
        title: "Country",
        dataIndex: "country",
      },
      {
        title: "Created At",
        dataIndex: "createdAt",
        render(value: string) {
          return dayjs(value).format("DD/MM/YYYY HH:mm:ss");
        },
      },
      {
        title: "",
        key: "action",
        dataIndex: "code",
        render(value: string) {
          return (
            <Popover
              trigger="click"
              title="Transfer info"
              content={
                <>
                  {isLoadingTransferInfo && <Spin />}
                  {!isLoadingTransferInfo && (
                    <TransferInfo data={transferInfo?.bank_transfer} />
                  )}
                </>
              }
            >
              <Button
                type="link"
                icon={<EyeFilled />}
                onClick={() => setSelectedShowInfoCode(value)}
              />
            </Popover>
          );
        },
      },
    ];
  }, [isLoadingTransferInfo, transferInfo?.bank_transfer]);

  return (
    <>
      <div className="flex justify-between mb-2">
        <Button
          type="primary"
          icon={<PlusCircleOutlined />}
          onClick={() => setIsShow(true)}
        >
          Add customer transfer
        </Button>
        <Input.Search
          className="w-1/3"
          allowClear
          onSearch={(value) => {
            setQueries((prev: any) => ({
              ...prev,
              search: value,
              page: 1,
            }));
            // navigate({
            //   search: {
            //     ...queries,
            //     email: value,
            //     page: 1,
            //   },
            // });
          }}
          value={queries.search}
          placeholder="Search ..."
        />
      </div>

      <Table
        rowKey={"id"}
        columns={columns}
        loading={isLoading}
        dataSource={transfer?.data || []}
        pagination={{
          current: queries.page,
          total: transfer?.total,
          onChange: (page) => {
            setQueries((prev: any) => ({
              ...prev,
              page,
            }));
          },
        }}
        scroll={{ x: "max-content" }}
      />

      <AddTransferModal
        open={isShow}
        onClose={() => setIsShow(false)}
        onSuccess={() => {
          refetch();
          setIsShow(false);
        }}
      />
    </>
  );
};
