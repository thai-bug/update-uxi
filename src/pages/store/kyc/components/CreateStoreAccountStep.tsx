import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import { Button, message, Typography } from "antd";
import { useMutation } from "@tanstack/react-query";
import { FC } from "react";
import { updateKYCProfile } from "@/services/store/store.api";

interface CreateStoreAccountStepProps {
  onSuccess?: () => void;
}

const CreateStoreAccountStep: FC<CreateStoreAccountStepProps> = ({
  onSuccess,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const updateMutation = useMutation({
    mutationFn: updateKYCProfile,
    onSuccess: () => {
      onSuccess?.();
    },
    onError(e: any) {
      message.error(e?.response?.data?.message || "Create account failed. ");
    },
  });

  return (
    <div>
      <Typography.Text>
        The store <Typography.Text strong>{store?.name}</Typography.Text> is not
        created the account.{" "}
      </Typography.Text>
      <Button
        type="link"
        className="p-0"
        size="middle"
        loading={updateMutation.isPending}
        onClick={() =>
          updateMutation.mutate({
            storeId: store?.id as string,
            payload: {},
            options: {
              type: "account",
            },
          })
        }
      >
        Let create the account
      </Button>
    </div>
  );
};

export default CreateStoreAccountStep;
