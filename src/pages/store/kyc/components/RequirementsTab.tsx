import { useGetKYCRequirements } from "@/hooks/kyc";
import { CurrentStoreState } from "@/services/store/store.state";
import { StripeAccountMissedRequirements } from "@/utils/string";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import { List, Space, Spin, Typography } from "antd";
import { forwardRef, useImperativeHandle, useMemo } from "react";
import { useRecoilValue } from "recoil";

const RequirementsTab = (_?: any, ref?: any) => {
  const store = useRecoilValue(CurrentStoreState);
  const { data, refetch, isLoading } = useGetKYCRequirements({
    refetchOnWindowFocus: false,
    enabled: !!store?.id,
  });

  const requirements = useMemo(() => {
    return data?.requirements;
  }, [data?.requirements]);

  // Prepare the list of requirements, focusing on past_due for urgency
  const reqList = useMemo(
    () =>
      requirements?.past_due?.map((field: any) => ({
        id: field,
        ...StripeAccountMissedRequirements[field],
        status: "past_due", // All in past_due; adjust logic if needed for other statuses
      })),
    [requirements?.past_due]
  );

  // If there are eventually_due not in past_due, add them as 'pending'
  const pending = useMemo(
    () =>
      requirements?.eventually_due?.filter(
        (f: any) => !requirements?.past_due?.includes(f)
      ),
    [requirements?.eventually_due, requirements?.past_due]
  );
  pending?.forEach((field: any) => {
    reqList.push({
      id: field,
      ...StripeAccountMissedRequirements[field],
      status: "pending",
    });
  });

  // Add any in pending_verification as 'verifying'
  requirements?.pending_verification?.forEach((field: any) => {
    reqList.push({
      id: field,
      ...StripeAccountMissedRequirements[field],
      status: "verifying",
    });
  });

  const getStatusIcon = (status: any) => {
    switch (status) {
      case "completed":
        return <CheckCircleOutlined className="text-green-500 text-xl" />;
      case "past_due":
      case "error":
        return <CloseCircleOutlined className="text-red-500 text-xl" />;
      case "pending":
      case "verifying":
        return (
          <ExclamationCircleOutlined className="text-yellow-500 text-xl" />
        );
      default:
        return <ExclamationCircleOutlined className="text-gray-500 text-xl" />;
    }
  };

  const getStatusColor = (status: any) => {
    switch (status) {
      case "completed":
        return "text-green-500";
      case "past_due":
      case "error":
        return "text-red-500";
      case "pending":
      case "verifying":
        return "text-yellow-500";
      default:
        return "text-gray-500";
    }
  };

  useImperativeHandle(ref, () => ({
    refetch: () => {
      refetch();
    },
  }));

  if (isLoading) {
    return (
      <div className="flex justify-center">
        <Spin />
      </div>
    );
  }

  return (
    <>
      <Typography.Title level={3} className="text-center mb-4">
        Stripe KYC Account Onboarding Requirements
      </Typography.Title>
      <Typography.Text className="block text-center mb-6 text-gray-600">
        Your account is disabled due to past due requirements. Please provide
        the following information.
      </Typography.Text>
      {/* {requirements?.errors?.length > 0 && (
        <div className="mb-6">
          <Typography.Title level={4} className="text-red-500">
            Errors:
          </Typography.Title>
          <List
            dataSource={requirements?.errors}
            renderItem={(error) => (
              <List.Item className="text-red-500">{error?.reason}</List.Item>
            )}
          />
        </div>
      )} */}
      <List
        itemLayout="horizontal"
        dataSource={reqList}
        renderItem={(item: any) => (
          <List.Item className="px-6 py-4 border-b last:border-b-0 hover:bg-gray-100 transition-colors rounded-md">
            <Space className="w-full justify-between items-center">
              <Space size="large">
                {getStatusIcon(item?.status)}
                <div>
                  <Typography.Text strong className="text-lg">
                    {item?.title}
                  </Typography.Text>
                  <br />
                  <Typography.Text className="text-gray-600">
                    {item?.description}
                  </Typography.Text>
                </div>
              </Space>
              <Typography.Text
                className={`capitalize font-semibold ${getStatusColor(
                  item?.status
                )}`}
              >
                {item?.status.replace("_", " ")}
              </Typography.Text>
            </Space>
          </List.Item>
        )}
      />
      {requirements?.current_deadline && (
        <Typography.Text className="block text-center mt-6 text-red-500">
          Deadline:{" "}
          {new Date(requirements.current_deadline * 1000).toLocaleString()}
        </Typography.Text>
      )}
    </>
  );
};

export default forwardRef(RequirementsTab);
