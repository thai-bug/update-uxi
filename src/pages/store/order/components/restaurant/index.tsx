/* eslint-disable @typescript-eslint/no-empty-object-type */
import { IRestaurantOrderForm } from "@/services/order/order.type";
import { Button, Divider, message } from "antd";
import { FC, useCallback, useEffect, useRef, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import RestaurantOrderGeneralInfo from "./RestaurantOrderGeneralInfo";
import { useMutation } from "@tanstack/react-query";
import { createOrderV2 } from "@/services/order/order.api";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import RestaurantProducts from "./RestaurantProducts";
import { ORDER_TYPE } from "@/services/order/order.enum";
import OrderFees from "./OrderFees";
import PaymentLinkModal from "./PaymentLinkModal";
import { socket } from "@/client/socket";
import { toInternational } from "@/utils/string";
import { SaveOutlined } from "@ant-design/icons";
import OrderNote from "./OrderNote";

interface RestaurantOrderPageProps extends IRestaurantOrderForm {}

const RestaurantOrderPage: FC<RestaurantOrderPageProps> = ({
  isCreate,
  isEdit,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const methods = useForm();
  const watchedValues = useWatch({ control: methods.control });
  const [isShowPaymentLink, setIsShowPaymentLink] = useState(false);

  const [paymentSecret, setPaymentSecret] = useState<string>();
  const [newOrderCode, setNewOrderCode] = useState<string>();
  const [metadata, setMetadata] = useState<any>({});
  const socketRef = useRef<any>(null);

  // useGetOrderDetailQuery(
  //   code as string,
  //   {
  //     storeSlug: store?.slug,
  //   },
  //   {
  //     enabled: !!code && !isCreate,
  //   }
  // );

  const createOrderMutation = useMutation({
    mutationKey: ["createOrder"],
    mutationFn: createOrderV2,
    onSuccess: ({ order, transaction }) => {
      message.success("Create order successfully");

      setNewOrderCode(order?.code);

      if (transaction?.clientSecret) {
        setPaymentSecret(transaction?.clientSecret);
        setIsShowPaymentLink(true);
        setMetadata({
          name: order?.customerName,
          phoneNumber: order?.phoneNumber,
          address: order?.delivery?.to?.address,
        });

        return;
      }

      window.location.href = `/${store?.slug}/orders`;
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Create order failed");
    },
  });

  const onSubmit = useCallback(
    (data: any) => {
      if (isCreate) {
        let delivery = null;
        if (data?.type === ORDER_TYPE.DELIVERY) {
          delivery = {
            ...data.buyer,
            provider: "UBER",
            name: data?.buyer?.name || data?.customerName,
            phoneNumber: toInternational(
              data?.buyer?.phoneNumber || data?.phoneNumber,
              ``
            ),
            dialCode: `+61`,
            address: data?.delivery?.address,
          };
        }

        const request = {
          type: "FOOD",
          paymentType: "CARD",
          paymentProvider: "STRIPE",
          storeId: store?.id,
          paymentOption: data?.paymentOption,
          food: {
            products: data?.products?.map((product: any) => ({
              id: product?.id,
              quantity: product?.quantity,
              note: product?.note,
              options: product?.options,
            })),
            type: watchedValues?.type,
            delivery:
              watchedValues?.type === ORDER_TYPE.DELIVERY
                ? delivery
                : undefined,
            buyer: {
              ...watchedValues.buyer,
              phoneNumber: toInternational(
                data?.buyer?.phoneNumber || data?.phoneNumber,
                ``
              ),
              dialCode: "+61",
            },
          },
        };

        createOrderMutation.mutate({
          data: request,
        });

        return;
      }
    },
    [createOrderMutation, isCreate, store?.id, watchedValues]
  );

  useEffect(() => {
    if (!store?.slug) return;

    if (!socketRef.current) {
      socketRef.current = socket({ channel: [store?.id] });

      socketRef.current.on(`order.waiting.confirm`, (data: any) => {
        const { code } = data;
        if (code !== newOrderCode) {
          return;
        }

        message.success("Order has been paid successfully");
        setIsShowPaymentLink(false);
        window.location.href = `/${store?.slug}/orders`;
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [newOrderCode, store?.id, store?.slug]);

  return (
    <>
      <div className="container mx-auto">
        <div className="text-center">
          <span className="text-lg font-semibold ">
            {isEdit ? "Edit" : "Create"} Order
          </span>
        </div>

        <Divider />
        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} autoCapitalize="off">
            <RestaurantOrderGeneralInfo />
            {/* 
            {watchedValues?.type === ORDER_TYPE.DELIVERY && (
              <>
                <Divider />
                <RestaurantOrderDeliveryInfo />
              </>
            )} */}

            <Divider />
            <RestaurantProducts />

            <Divider />
            <OrderNote />

            <Divider />
            <OrderFees />

            <Divider />
            <Button
              htmlType="submit"
              icon={<SaveOutlined />}
              loading={createOrderMutation.isPending}
              disabled={!watchedValues?.isCreatable}
            >
              Create
            </Button>
          </form>
        </FormProvider>
      </div>

      <PaymentLinkModal
        open={isShowPaymentLink}
        clientSecret={paymentSecret}
        metadata={metadata}
        onClose={() => {
          setIsShowPaymentLink(false);
          window.location.href = `/${store?.slug}/orders`;
        }}
      />
    </>
  );
};

export default RestaurantOrderPage;
