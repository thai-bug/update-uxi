import { useGetStoreDetailQuery } from "@/hooks/store";
import { useGetTransactionDetailQuery } from "@/hooks/transaction";
import { ReloadOutlined } from "@ant-design/icons";
import { getRouteApi } from "@tanstack/react-router";
import {
  Button,
  Card,
  Collapse,
  CollapseProps,
  Divider,
  message,
  Typography,
} from "antd";
import { useMemo, useState } from "react";
import OnlinePaymentGeneralInfo from "../../components/OnlinePaymentGeneralInfo";
import { useMutation } from "@tanstack/react-query";
import { createRefund } from "@/services/finance/refund/refund.api";
import { MERCHANT_STATUS } from "@/utils/enums";
import ListRefundTable from "../../components/ListRefundTable";
import CreateRefundModal from "./components/CreateRefundModal";

const routeApi = getRouteApi(
  "/_authenticated/$slug/finance/monmi-payments/$code/"
);

const MonmiPaymentDetailPage = () => {
  const { slug, code } = routeApi.useParams();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const [openCreateRefundModal, setOpenCreateRefundModal] =
    useState<boolean>(false);

  const {
    data: transactionDetail,
    isLoading,
    isRefetching,
    isFetching,
    refetch,
  } = useGetTransactionDetailQuery(
    code,
    {
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const createRefundMutation = useMutation({
    mutationFn: createRefund,
    onSuccess() {
      message.success("Create refund successfully");
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Create refund failed");
    },
  });

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    return [
      {
        key: "general-info",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: <OnlinePaymentGeneralInfo data={transactionDetail} />,
      },
      {
        key: "refunds",
        label: <Typography.Text strong>Refunds</Typography.Text>,
        children: <ListRefundTable paymentId={transactionDetail?.paymentId} />,
      },
    ];
  }, [transactionDetail]);

  return (
    <>
      <Card
        title={`Monmi Payment ${transactionDetail?.code || ""}`}
        loading={isLoading || isRefetching || isFetching}
        extra={
          <Button
            size="small"
            onClick={() => refetch()}
            icon={<ReloadOutlined />}
            loading={isLoading || isRefetching || isFetching}
          />
        }
      >
        <div className="flex justify-end">
          <Button
            disabled={transactionDetail?.status !== MERCHANT_STATUS.PAID}
            onClick={() => {
              setOpenCreateRefundModal(true);
            }}
            loading={createRefundMutation.isPending}
            color="orange"
            variant="filled"
          >
            Refund
          </Button>
        </div>

        <Divider className="my-2" />

        <Collapse
          items={collapseItems}
          defaultActiveKey={["general-info", "refunds"]}
        />
      </Card>

      <CreateRefundModal
        transactionCode={transactionDetail?.code}
        onSuccess={() => {
          setOpenCreateRefundModal(false);
          refetch();
        }}
        open={openCreateRefundModal}
        onClose={() => setOpenCreateRefundModal(false)}
      />
    </>
  );
};

export default MonmiPaymentDetailPage;
