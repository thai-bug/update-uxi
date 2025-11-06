import { useGetProfileQuery } from "@/hooks/user";
import { MERCHANT_STATUS } from "@/utils/enums";
import { Spin } from "antd";
import { FC } from "react";
import VerifyAccount from "../helpers/VerifyAccount";
import Forbidden from "../helpers/Forbidden";

interface AuthLayoutProps {
  children?: React.ReactNode;
}
const AuthLayout: FC<AuthLayoutProps> = ({ children }) => {
  const { data, isLoading, refetch } = useGetProfileQuery();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center w-full">
        <Spin />
      </div>
    );
  }

  switch (data?.statusId) {
    case 1:
      return <>{children}</>;

    case MERCHANT_STATUS.UNVERIFIED:
      return <VerifyAccount onVerified={refetch} />;

    default:
      return <Forbidden />;
  }

  return;
};

export default AuthLayout;
