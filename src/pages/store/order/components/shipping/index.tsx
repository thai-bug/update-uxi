import { Button, Card, Divider, message } from "antd";
import { FC, useCallback, useEffect } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";

import ShippingOrderGeneralInfo from "./ShippingOrderGeneralInfo";
import PackageInfo from "./PackageInfo/PackageInfo";
import SenderInfo from "./SenderInfo/Sender";
import { IOrder, IShippingOrderForm } from "@/services/order/order.type";
import ReceiverInfo from "./ReceiverInfo/Receiver";
import { useGetOrderDetailQuery } from "@/hooks/order";
import { useMutation } from "@tanstack/react-query";
import AUDomesticDelivery from "./DomesticDelivery/AUDomesticDelivery";
import { createOrder, updateOrder } from "@/services/order/order.api";
import OrderNote from "./OrderNote";
import { CloudUploadOutlined } from "@ant-design/icons";
import convert from "convert-units";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import { ORDER_TYPE } from "@/services/order/order.enum";
import { cloneDeep, get } from "lodash";
import { useNavigate } from "@tanstack/react-router";
import { SHIPPING_PROVIDER } from "@/services/shipping/shipping.enum";
import USDomesticShipping from "./DomesticDelivery/USDomesticDelivery";

type ShippingOrderPageProps = IShippingOrderForm;

const ShippingOrderPage: FC<ShippingOrderPageProps> = ({
  isCreate = false,
  isEdit = false,
  code,
}) => {
  const navigate = useNavigate({ from: "/_authenticated/$slug/orders" });
  const store = useRecoilValue(CurrentStoreState);

  const methods = useForm();
  const watch = useWatch({ control: methods.control });

  const { data: order } = useGetOrderDetailQuery(
    code as string,
    {
      storeSlug: store?.slug,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!code,
    }
  );

  const createOrderMutate = useMutation({
    mutationKey: ["createOrder"],
    mutationFn: createOrder,
    onSuccess: (result: any) => {
      message.success("Create order successfully");
      navigate({
        to: `/${store?.slug}/orders/${result?.order?.code}`,
        replace: true,
      });
    },
    onError: () => {
      message.error("Create order failed");
    },
  });

  const editOrderMutate = useMutation({
    mutationKey: ["editOrder"],
    mutationFn: updateOrder,
    onSuccess: (result: IOrder) => {
      message.success({
        content: "Update order successfully",
      });
      navigate({
        to: `/${store?.slug}/orders/${result?.code}`,
        replace: true,
      });
    },
    onError: () => {
      message.error({
        content: "Update order failed",
      });
    },
  });

  const onSubmit = useCallback(
    (e: any) => {
      const shipping = cloneDeep(get(order, "shipping", e));

      shipping.receiver = {
        ...shipping.receiver,
        directType: shipping.directType || "AU-AU",
        country: shipping.receiver?.country || "AU",
      };

      switch (shipping.directType) {
        case "US-US":
        case "EU-EU":
        case "VN-AU": {
          shipping.provider = SHIPPING_PROVIDER.EASY_SHIP;

          break;
        }

        default: {
          shipping.provider = SHIPPING_PROVIDER.SHIP_ENGINE;

          break;
        }
      }

      const request = {
        shipping,
        storeId: order?.storeId || store?.id,
        storeSlug: order?.storeSlug || store?.slug,
        type: ORDER_TYPE.SHIPPING,
        paymentType: "CASH",
        code: order?.code,
        status: order?.status,
      };

      if (isCreate) {
        createOrderMutate.mutate({
          data: request,
        });

        return;
      }

      editOrderMutate.mutate({
        code: order?.code as string,
        data: request,
        queries: {
          storeSlug: store?.slug,
        },
      });
    },
    [
      createOrderMutate,
      editOrderMutate,
      isCreate,
      order,
      store?.id,
      store?.slug,
    ]
  );

  useEffect(() => {
    if (!order?.shipping) {
      return;
    }

    methods.setValue("directType", order?.shipping?.directType);
    methods.setValue("sender", order?.shipping?.sender);
    methods.setValue("receiver", order?.shipping?.receiver);
    methods.setValue("rate", order?.shipping?.rate);
    methods.setValue("note", order?.shipping?.note);
    if (isCreate) {
      methods.setValue("packages", order?.shipping?.packages);
    } else if (isEdit) {
      methods.setValue(
        "packages",
        order?.shipping?.packages?.map((packageItem) => {
          return {
            ...packageItem,
            weight: convert(packageItem.weight).from("kg").to("g"),
            items: packageItem?.items?.map((item) => {
              return {
                ...item,
                weight:
                  convert(item?.weight).from("kg").to("g") ||
                  item?.model?.product?.weight,
              };
            }),
          };
        })
      );
    }
  }, [isCreate, isEdit, methods, order?.shipping]);

  useEffect(() => {
    if (!store?.id) {
      return;
    }
    methods.setValue("storeId", store?.id);
  }, [methods, store?.id]);

  return (
    <div className="mx-auto container">
      <div className="text-center">
        <span className="text-lg font-semibold ">
          {isEdit ? "Edit" : "Create"} Order
        </span>
      </div>

      <Divider />

      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} autoComplete="off">
          <ShippingOrderGeneralInfo isCreate={isCreate} isEdit={isEdit} />

          {watch?.directType && (
            <>
              <Divider />
              <PackageInfo
                name="packages"
                isCreate={isCreate}
                isEdit={isEdit}
              />

              <Divider />
              <SenderInfo isCreate={isCreate} isEdit={isEdit} />

              <Divider />
              <ReceiverInfo isCreate={isCreate} isEdit={isEdit} />

              <Divider />
              {watch?.directType === "AU-AU" && (
                <Card title={<div className="text-lg">Domestic delivery</div>}>
                  <div className="col-span-2">
                    <AUDomesticDelivery
                      type="AU-AU"
                      order={order}
                      isCreate={isCreate}
                      isEdit={isEdit}
                    />
                  </div>
                </Card>
              )}

              {watch?.directType === "US-US" && (
                <Card title={<div className="text-lg">Domestic delivery</div>}>
                  <div className="col-span-2">
                    <USDomesticShipping
                      type="US-US"
                      isCreate={isCreate}
                      isEdit={isEdit}
                    />
                  </div>
                </Card>
              )}

              <Divider />
              <OrderNote isCreate={isCreate} isEdit={isEdit} />

              <Divider />
              {(isEdit || isCreate) && (
                <Button
                  icon={<CloudUploadOutlined />}
                  htmlType="submit"
                  loading={
                    createOrderMutate.isPending || editOrderMutate?.isPending
                  }
                >
                  {isEdit ? "Update" : "Create"}
                </Button>
              )}
            </>
          )}
        </form>
      </FormProvider>
    </div>
  );
};

export default ShippingOrderPage;
