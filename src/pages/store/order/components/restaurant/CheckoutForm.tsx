import { FC, useState } from "react";
import {
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import * as stripeJs from "@stripe/stripe-js";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";

interface CheckoutFormProps {
  metadata: any;
}

const CheckoutForm: FC<CheckoutFormProps> = ({ metadata }) => {
  const store = useRecoilValue(CurrentStoreState);
  const stripe = useStripe();
  const elements = useElements();

  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js hasn't yet loaded.
      // Make sure to disable form submission until Stripe.js has loaded.
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          payment_method_data: {
            billing_details: {
              name: `${metadata?.name}`,
              email: metadata?.email,
              address: {
                country: store?.setting?.country || "AU",
                line1: metadata?.address,
              },
            },
          },

          return_url: `${window.location.origin}/${store?.slug}/orders`,
        },
      });

      if (error.type === "card_error" || error.type === "validation_error") {
        setMessage(error.message || null);
      } else {
        setMessage("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const paymentElementOptions: stripeJs.StripePaymentElementOptions = {
    layout: "accordion",
    wallets: {
      applePay: "auto",
      googlePay: "auto",
    },
    paymentMethodOrder: ["google_pay", "apple_pay", "card"],
    fields: {
      billingDetails: {
        name: "auto",
        email: "auto",
        phone: "auto",
        address: {
          line1: "auto",
          city: "auto",
          state: "auto",
          postalCode: "auto",
          country: "never",
        },
      },
    },
  };

  return (
    <form id="payment-form" onSubmit={handleSubmit}>
      <PaymentElement id="payment-element" options={paymentElementOptions} />
      {message && <div className="text-red-500 mt-4">{message}</div>}
      <button
        disabled={isLoading || !stripe || !elements}
        id="submit"
        className={`mt-6 w-full rounded-lg py-4 font-medium text-white ${
          isLoading || !stripe || !elements
            ? "bg-[#0074D4]/70 cursor-not-allowed"
            : "bg-[#0074D4] hover:bg-[#1064dc] hover:cursor-pointer"
        }`}
      >
        Pay now
      </button>
      {/* Show any error or success messages */}
    </form>
  );
};

export default CheckoutForm;
