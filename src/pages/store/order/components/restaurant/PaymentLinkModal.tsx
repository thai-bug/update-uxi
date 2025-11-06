import { Modal } from "antd";
import { FC, useMemo } from "react";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "./CheckoutForm.tsx";
import { loadStripe } from "@stripe/stripe-js";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state.ts";

const res_retStripePromise = loadStripe(
  import.meta.env.VITE_RES_RET_STRIPE_PUBLISH_KEY as string
);

const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLIC_KEY as string
);

interface PaymentLinkModalProps {
  open?: boolean;
  clientSecret?: string;
  onSuccess?: () => void;
  onError?: (error: any) => void;
  onClose?: () => void;
  metadata?: any;
}

const PaymentLinkModal: FC<PaymentLinkModalProps> = ({
  clientSecret,
  open,
  onClose,
  metadata,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const loader = "auto";
  const appearance: any = {
    // labels: 'floating',
    variables: {
      fontFamily: "Work Sans, sans-serif",
      colorPrimary: "#0074D4",
      // colorText: '#252525',
    },
    rules: {
      ".Label": {
        opacity: 0,
      },
      ".Input": {
        backgroundColor: "#F7FAFF",
        fontSize: "16px",
        border: "1px solid #E1E1E1",
        borderRadius: "8px",
      },
    },
  };

  const stripeInstance = useMemo(() => {
    switch (store?.stripeType) {
      case "res_ret":
        return res_retStripePromise;

      default:
        return stripePromise;
    }
  }, [store?.stripeType]);

  return (
    <Modal
      title="Payment link"
      footer={null}
      onCancel={onClose}
      open={open}
      centered
    >
      {clientSecret && open && (
        <Elements
          options={{ clientSecret, appearance, loader }}
          stripe={stripeInstance}
        >
          <CheckoutForm metadata={metadata} />
        </Elements>
      )}
    </Modal>
  );
};

export default PaymentLinkModal;
