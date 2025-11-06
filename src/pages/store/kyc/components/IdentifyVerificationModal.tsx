import { getVerificationSession } from "@/services/store/store.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { loadStripe } from "@stripe/stripe-js";
import { useMutation } from "@tanstack/react-query";
import { Button, message } from "antd";
import { FC, useEffect, useMemo, useState } from "react";
import { useRecoilValue } from "recoil";

interface IdentifyVerificationModalProps {
  actionText?: string;
  type?: string;
  onSubmitted?: () => void;
}

const IdentifyVerificationModal: FC<IdentifyVerificationModalProps> = ({
  actionText,
  type,
  onSubmitted,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const [verificationSessionKey, setVerificationSessionKey] = useState("");

  const stripePromise = useMemo(() => {
    switch (store?.stripeType) {
      case "res_ret":
        return loadStripe(import.meta.env.VITE_RES_RET_STRIPE_PUBLISH_KEY);
    }
  }, [store?.stripeType]);

  const createVerificationSessionMutation = useMutation({
    mutationFn: getVerificationSession,
    onSuccess(data) {
      setVerificationSessionKey(data?.client_secret);
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Generate verification link failed"
      );
    },
  });

  useEffect(() => {
    if (!stripePromise || !verificationSessionKey) {
      return;
    }

    stripePromise
      ?.then((stripe) => {
        stripe
          ?.verifyIdentity(verificationSessionKey as string)
          .then((result) => {
            if (!result.error) {
              onSubmitted?.();
            }
          });
      })
      .finally(() => {
        setVerificationSessionKey("");
      });

    return () => {
      setVerificationSessionKey("");
    };
  }, [onSubmitted, stripePromise, verificationSessionKey]);

  return (
    <Button
      onClick={() => {
        createVerificationSessionMutation.mutate({
          storeId: store?.id,
          type,
        });
      }}
      loading={createVerificationSessionMutation.isPending}
      color="primary"
      variant="filled"
    >
      {actionText || "Verify document"}
    </Button>
  );
};

export default IdentifyVerificationModal;
