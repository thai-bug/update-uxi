import { CurrentStoreState } from "@/services/store/store.state";
import { Alert, Button } from "antd";
import { FC, useState } from "react";
import { useRecoilValue } from "recoil";

import VerifyProfileFormModal from "./VerifyProfileFormModal";
import { MERCHANT_STATUS } from "@/utils/enums";
import { CloudUploadOutlined, ReloadOutlined } from "@ant-design/icons";
import { Link } from "@tanstack/react-router";

interface VerifiedProfileSettingProps {
  onReload?: () => void;
}
const VerifiedProfileSetting: FC<VerifiedProfileSettingProps> = ({
  onReload,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const [isOpen, setIsOpen] = useState<boolean>();

  // const createAccountLinkMutation = useMutation({
  //   mutationFn: getStoreAccountLink,
  //   onSuccess: (response) => {
  //     const url = get(response, "accountLink.url");

  //     window.open(url, "_blank");
  //   },
  //   onError: (error: any) => {
  //     message.error(error?.response?.data?.message || "Get verify link failed");
  //   },
  // });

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

  return (
    <>
      <div className="flex gap-2 flex-col items-end">
        {store?.statusId === MERCHANT_STATUS.IN_REVIEW && (
          <Alert
            className="
          w-full p-2 md:p-5
          [&_.epis-alert-icon]:text-[20px] md:[&_.epis-alert-icon]:text-[24px]
          [&_.epis-alert-message]:text-[14px] md:[&_.epis-alert-message]:text-[18px]
          [&_.epis-alert-description]:text-[12px] md:[&_.epis-alert-description]:text-[16px]
        "
            message="Verify business profile"
            description="The store's profile is in review."
            type="info"
            showIcon
          />
        )}
        {store?.statusId === MERCHANT_STATUS.REJECTED && (
          <Alert
            className="
          w-full p-2 md:p-5
          [&_.epis-alert-icon]:text-[20px] md:[&_.epis-alert-icon]:text-[24px]
          [&_.epis-alert-message]:text-[14px] md:[&_.epis-alert-message]:text-[18px]
          [&_.epis-alert-description]:text-[12px] md:[&_.epis-alert-description]:text-[16px]
        "
            message="Verify business profile"
            description="The store's profile is rejected. Please try again."
            type="warning"
            showIcon
          />
        )}
        {![MERCHANT_STATUS.REJECTED, MERCHANT_STATUS.IN_REVIEW].includes(
          store?.statusId
        ) && (
          <Alert
            className="
          w-full p-2 md:p-5
          [&_.epis-alert-icon]:text-[20px] md:[&_.epis-alert-icon]:text-[24px]
          [&_.epis-alert-message]:text-[14px] md:[&_.epis-alert-message]:text-[18px]
          [&_.epis-alert-description]:text-[12px] md:[&_.epis-alert-description]:text-[16px]
        "
            message="Verify business profile"
            description="The store's profile is not verified. Please verify it first."
            type="warning"
            showIcon
          />
        )}

        <div className="flex gap-2">
          <Button
            className="text-[12px] md:text-[16px] p:3 md:p-5"
            color={"primary" as any}
            variant="dashed"
            icon={<ReloadOutlined />}
            onClick={onReload}
          >
            Reload
          </Button>{" "}
          {![MERCHANT_STATUS.IN_REVIEW].includes(store?.statusId) && (
            <Link to="/$slug/kyc">
              <Button
                className="text-[12px] md:text-[16px] p:3 md:p-5"
                color="default"
                variant="dashed"
                icon={<CloudUploadOutlined />}
              >
                Verify
              </Button>
            </Link>
          )}
        </div>
      </div>

      <VerifyProfileFormModal
        open={isOpen}
        onClose={() => setIsOpen(false)}
        onSuccess={() => {
          setIsOpen(false);
          onReload?.();
        }}
      />
    </>
  );
};

export default VerifiedProfileSetting;
