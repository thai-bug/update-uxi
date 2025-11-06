import { useMemo } from "react";
import { Alert, Card, Tabs, TabsProps } from "antd";

import { getRouteApi } from "@tanstack/react-router";
import { useGetStoreDetailQuery } from "@/hooks/store";
import SubmitKYCTab from "./components/SubmitKYCTab";

const routeApi = getRouteApi("/_authenticated/$slug/kyc/");

const KYCPage = () => {
  const { slug } = routeApi.useParams();
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const { data: store, refetch: refetchStore } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const tabsItems: TabsProps["items"] = useMemo(() => {
    const initItems: TabsProps["items"] = [
      // {
      //   key: "requirements",
      //   label: "Requirements",
      //   children: <RequirementsTab ref={requirementsTabRef} />,
      // },
      {
        key: "submit-kyc",
        label: "Submit KYC",
        children: (
          <SubmitKYCTab
            refetchStore={refetchStore}
            onSuccess={() => {
              refetchStore?.();
              navigate({
                to: `/$slug/setting`,
              });
            }}
          />
        ),
      },
    ];

    return initItems;
  }, [navigate, refetchStore]);

  if (store?.setting?.kycStatus === "VERIFIED") {
    return (
      <Alert
        className="
          p-2 md:p-5
          [&_.epis-alert-icon]:text-[20px] md:[&_.epis-alert-icon]:text-[24px]
          [&_.epis-alert-message]:text-[14px] md:[&_.epis-alert-message]:text-[18px]
          [&_.epis-alert-description]:text-[12px] md:[&_.epis-alert-description]:text-[16px]
        "
        type="success"
        message="Verified"
        description="Your store profile is verified"
        showIcon
      />
    );
  }

  if (store?.setting?.kycStatus === "IN_REVIEW") {
    return (
      <Alert
        className="
          p-2 md:p-5
          [&_.epis-alert-icon]:text-[20px] md:[&_.epis-alert-icon]:text-[24px]
          [&_.epis-alert-message]:text-[14px] md:[&_.epis-alert-message]:text-[18px]
          [&_.epis-alert-description]:text-[12px] md:[&_.epis-alert-description]:text-[16px]
        "
        type="warning"
        message="In Review"
        description="Your store profile is in review"
        showIcon
      />
    );
  }

  if (store?.setting?.kycStatus === "REJECTED") {
    return (
      <Alert
        className="
          p-2 md:p-5
          [&_.epis-alert-icon]:text-[20px] md:[&_.epis-alert-icon]:text-[24px]
          [&_.epis-alert-message]:text-[14px] md:[&_.epis-alert-message]:text-[18px]
          [&_.epis-alert-description]:text-[12px] md:[&_.epis-alert-description]:text-[16px]
        "
        type="error"
        message="Rejected"
        description={
          <div
            dangerouslySetInnerHTML={{
              __html: store?.setting?.profileStatusReason || "",
            }}
          />
        }
        showIcon
      />
    );
  }

  return (
    <Card title="KYC">
      <div></div>
      <Tabs
        items={tabsItems}
        activeKey={search?.tab || "submit-kyc"}
        onChange={(tab) => {
          navigate({
            search: {
              ...search,
              tab,
            },
          });
        }}
      />
    </Card>
  );
};

export default KYCPage;
