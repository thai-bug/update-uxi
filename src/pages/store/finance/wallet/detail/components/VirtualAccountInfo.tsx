import { IconBuildingBank } from "@tabler/icons-react";

import { Button, Typography } from "antd";
import { FC, useState } from "react";
import CreateVirtualAccountModal from "./CreateVirtualAccountModal";

interface VirtualAccountInfoProps {
  wallet?: any;
  refetch?: () => void;
}

const VirtualAccountInfo: FC<VirtualAccountInfoProps> = ({
  wallet,
  refetch,
}) => {
  const [openCreate, setOpenCreate] = useState(false);

  if (!wallet?.virtualAccountId) {
    return (
      <>
        <Button icon={<IconBuildingBank />} onClick={() => setOpenCreate(true)}>
          Create Virtual Account
        </Button>
        <CreateVirtualAccountModal
          open={openCreate}
          onClose={() => setOpenCreate(false)}
          onSuccess={() => {
            setOpenCreate(false);
            refetch?.();
          }}
          wallet={wallet}
        />
      </>
    );
  }

  return (
    <div className="grid gap-2">
      <div className="flex gap-1">
        <Typography.Text strong>Bank name:</Typography.Text>
        <Typography.Text copyable>
          {wallet?.virtualAccount?.payCode?.bank_name}:
        </Typography.Text>
      </div>

      <div className="flex gap-1">
        <Typography.Text strong>Bank address:</Typography.Text>
        <Typography.Text copyable>
          {wallet?.virtualAccount?.payCode?.bank_address}:
        </Typography.Text>
      </div>

      <div className="flex gap-1">
        <Typography.Text strong>Bank country:</Typography.Text>
        <Typography.Text copyable>
          {wallet?.virtualAccount?.payCode?.bank_country}:
        </Typography.Text>
      </div>

      {wallet?.virtualAccount?.payCode?.account_name && (
        <div className="flex gap-1">
          <Typography.Text strong>Bank account number:</Typography.Text>
          <Typography.Text copyable>
            {wallet?.virtualAccount?.payCode?.account_number}:
          </Typography.Text>
        </div>
      )}
      {wallet?.virtualAccount?.payCode?.account_holder_name && (
        <div className="flex gap-1">
          <Typography.Text strong>Bank account holder name:</Typography.Text>
          <Typography.Text copyable>
            {wallet?.virtualAccount?.payCode?.account_holder_name}:
          </Typography.Text>
        </div>
      )}

      {wallet?.virtualAccount?.payCode?.account_number && (
        <div className="flex gap-1">
          <Typography.Text strong>Bank account number:</Typography.Text>
          <Typography.Text copyable>
            {wallet?.virtualAccount?.payCode?.account_number}
          </Typography.Text>
        </div>
      )}

      {wallet?.virtualAccount?.payCode?.bic_swift && (
        <div className="flex gap-1">
          <Typography.Text strong>BIC Swift:</Typography.Text>
          <Typography.Text copyable>
            {wallet?.virtualAccount?.payCode?.bic_swift}:
          </Typography.Text>
        </div>
      )}

      {wallet?.virtualAccount?.payCode?.iban && (
        <div className="flex gap-1">
          <Typography.Text strong>IBAN:</Typography.Text>
          <Typography.Text copyable>
            {wallet?.virtualAccount?.payCode?.iban}:
          </Typography.Text>
        </div>
      )}

      {wallet?.virtualAccount?.payCode?.bsb && (
        <div className="flex gap-1">
          <Typography.Text strong>BSB:</Typography.Text>
          <Typography.Text copyable>
            {wallet?.virtualAccount?.payCode?.bsb}:
          </Typography.Text>
        </div>
      )}

      {wallet?.virtualAccount?.payCode?.reference_id && (
        <div className="flex gap-1">
          <Typography.Text strong>Reference ID:</Typography.Text>
          <Typography.Text copyable>
            {wallet?.virtualAccount?.payCode?.reference_id}:
          </Typography.Text>
        </div>
      )}
    </div>
  );
};

export default VirtualAccountInfo;
