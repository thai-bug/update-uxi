import { DeleteOutlined, PlusCircleOutlined } from "@ant-design/icons";
import { Link } from "@tanstack/react-router";
import { Button, Divider, message, Table, Tag, Typography } from "antd";
import { get } from "lodash";
import { FC, useState } from "react";
import AddCustomDomainModal from "./AddCustomDomainModal";
import { useMutation } from "@tanstack/react-query";
import { removeCustomDomain } from "@/services/sdui/template.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { useRecoilValue } from "recoil";

interface CustomDomainsProps {
  theme?: any;
  domains?: any[];
  refetch?: () => void;
}

const CustomDomains: FC<CustomDomainsProps> = ({ theme, domains, refetch }) => {
  const store = useRecoilValue(CurrentStoreState);
  const [openAddModal, setOpenAddModal] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState<any>(null);

  const removeDomainMutation = useMutation({
    mutationFn: removeCustomDomain,
    onSuccess: () => {
      refetch?.();
    },
    onError: (error: any) => {
      message.error(
        error?.response?.data?.message || "Remove custom domain failed"
      );
    },
  });

  return (
    <>
      <Button
        icon={<PlusCircleOutlined />}
        onClick={() => setOpenAddModal(true)}
      >
        Add domain
      </Button>

      <Divider />
      <Table
        dataSource={domains || []}
        columns={[
          {
            title: "Domain",
            dataIndex: "customDomain",
            key: "url",
            render(item: any) {
              const customDomainUrl = get(item, "name");

              return (
                <Link to={`https://${customDomainUrl}`} target="_blank">
                  <Typography.Link copyable>{customDomainUrl}</Typography.Link>
                </Link>
              );
            },
          },
          {
            title: "Status",
            dataIndex: "customDomain",
            key: "status",
            render(item: any) {
              const verificationStatus = get(item, "verificationStatus");
              return (
                <Tag
                  color={verificationStatus === "verified" ? "green" : "red"}
                >
                  {verificationStatus}
                </Tag>
              );
            },
          },
          {
            title: "Action",
            dataIndex: "action",
            key: "action",
            render(_: any, record: any) {
              const customDomainUrl = get(record, "customDomain.name");
              const verificationStatus = get(
                record,
                "customDomain.verificationStatus"
              );

              let isDisabled = false;
              if (customDomainUrl?.includes("onmonmi.com")) {
                isDisabled = true;
              }
              const id = get(record, "customDomain.id");

              return (
                <div className="flex gap-2">
                  {verificationStatus === "unverified" && (
                    <Button
                      onClick={() => {
                        setOpenAddModal(true);
                        setSelectedDomain(customDomainUrl);
                      }}
                    >
                      Verify
                    </Button>
                  )}
                  <Button
                    disabled={isDisabled}
                    loading={removeDomainMutation?.isPending}
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => {
                      removeDomainMutation.mutate({
                        id,
                        code: theme?.code,
                        options: {
                          storeId: store?.id,
                        },
                      });
                    }}
                  />
                </div>
              );
            },
          },
        ]}
      />

      <AddCustomDomainModal
        theme={theme}
        open={openAddModal}
        onClose={() => {
          setOpenAddModal(false);
          setSelectedDomain(null);
        }}
        onSuccess={() => {
          setOpenAddModal(false);
          refetch?.();
        }}
        domains={domains}
        selectedDomain={selectedDomain}
      />
    </>
  );
};

export default CustomDomains;
