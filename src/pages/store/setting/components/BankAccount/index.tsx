import { Alert, Button, Divider, List } from "antd";
import AddBankAccountModal from "./AddBankAccountModal";
import { useState } from "react";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { getRouteApi } from "@tanstack/react-router";
import { useGetBankAccountsListQuery } from "@/hooks/finance";
import BankAccountItem from "./BankAccountItem";
import { PlusCircleOutlined, ReloadOutlined } from "@ant-design/icons";

const routeApi = getRouteApi("/_authenticated/$slug/setting/");

const BankAccounts = () => {
  const { slug } = routeApi.useParams();

  const [queries, setQueries] = useState<any>({});

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
    enabled: !!slug,
  });

  const {
    data: bankAccounts,
    isLoading,
    refetch: refetchBankAccounts,
  } = useGetBankAccountsListQuery(
    {
      ...queries,
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
      retry: 3,
    }
  );

  const [open, setOpen] = useState(false);

  if (!store?.setting?.isVerifiedProfile) {
    return (
      <div className="grid gap-2">
        <Alert
          description="Please verify your business account."
          message="Verify Business Account"
          type="warning"
          showIcon
        />

        <div className="text-right">
          <Button
            type="link"
            href={`${store?.slug}/setting?tab=verify`}
            color="default"
            variant="dashed"
            className="text-[12px] md:text-[16px] p:3 md:p-5"
            block={false}
          >
            Verify
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      {(!bankAccounts?.total || bankAccounts?.total === 0) && (
        <>
          <Alert
            message="You don't have a bank account"
            description="Let add your bank account"
            type="warning"
            showIcon
          />
          <br />
        </>
      )}

      <div className="flex justify-between">
        <Button onClick={() => setOpen(true)} icon={<PlusCircleOutlined />}>
          Add bank account
        </Button>

        <div className="flex justify-end gap-2">
          {/* <Input.Search
            placeholder="Search"
            onSearch={(value) => {
              setQueries((prev: any) => ({
                ...prev,
                search: value,
              }));
            }}
          /> */}
          <Button
            onClick={() => refetchBankAccounts()}
            icon={<ReloadOutlined />}
          />
        </div>
      </div>

      <Divider />

      <List
        itemLayout="horizontal"
        dataSource={bankAccounts?.data || []}
        pagination={{
          total: bankAccounts?.total || 0,
          pageSize: queries.limit || 10,
          onChange: (page, limit) => {
            setQueries((prev: any) => ({
              ...prev,
              page,
              limit,
            }));
          },
        }}
        loading={isLoading}
        renderItem={(item) => (
          <List.Item>
            <BankAccountItem data={item} />
          </List.Item>
        )}
      />

      <AddBankAccountModal
        open={open}
        onClose={() => setOpen(false)}
        onSuccess={() => {
          setOpen(false);
          refetchBankAccounts();
        }}
      />
    </>
  );
};

export default BankAccounts;
