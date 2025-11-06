/* eslint-disable @typescript-eslint/no-explicit-any */
import { ShoppingCartOutlined } from "@ant-design/icons";
import { Button, Table, TableProps, Tag } from "antd";
import { FC, useMemo, useState } from "react";
import ModifyContactModal from "./ModifyContactModal";
import emitter from "@/services/base/base.event";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";

interface PhoneNumbersTableProps {
  data?: any[];
  loading?: boolean;
  refetch?: () => void;
  slug: string;
}

const PhoneNumbersTable: FC<PhoneNumbersTableProps> = ({
  data = [],
  loading = false,
  refetch,
  slug,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const [selectedPhoneNumber, setSelectedPhoneNumber] = useState(null);

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "Phone number",
        dataIndex: "phoneNumber",
        key: "phoneNumber",
      },
      {
        title: "Alias",
        dataIndex: "friendlyName",
        key: "friendlyName",
      },
      {
        title: `Price (${store?.currency || "AUD"} )`,
        dataIndex: "price",
        key: "price",
        render: () => {
          return "12.00";
        },
      },
      {
        title: "Country",
        dataIndex: "isoCountry",
        key: "isoCountry",
      },
      {
        title: "Services",
        dataIndex: "services",
        key: "services",
        render: (_: any, { capabilities }: any) => {
          return (
            <div className="flex items-center gap-x-2">
              {capabilities?.MMS && <Tag color="blue">MMS</Tag>}
              {capabilities?.SMS && <Tag color="lime">SMS</Tag>}
              {capabilities?.voice && <Tag color="yellow-inverse">voice</Tag>}
            </div>
          );
        },
      },

      {
        title: "",
        dataIndex: "actions",
        key: "actions",
        render: (_: any, { phoneNumber }: any) => {
          return (
            <Button
              icon={<ShoppingCartOutlined />}
              onClick={() => setSelectedPhoneNumber(phoneNumber)}
              type="primary"
            >
              Buy (12$/month)
            </Button>
          );
        },
      },
    ];
  }, [store?.currency]);

  return (
    <>
      <Table
        dataSource={data}
        columns={columns}
        rowKey={"phoneNumber"}
        loading={loading}
      />

      <ModifyContactModal
        slug={slug}
        open={!!selectedPhoneNumber}
        onClose={() => setSelectedPhoneNumber(null)}
        onOk={() => {
          setSelectedPhoneNumber(null);
          refetch?.();
          emitter.emit("contact.modified");
        }}
        selectedPhoneNumber={selectedPhoneNumber}
      />
    </>
  );
};

export default PhoneNumbersTable;
