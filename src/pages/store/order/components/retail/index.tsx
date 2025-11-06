import { IRetailOrderForm } from "@/services/order/order.type";
import { Button, Divider, message } from "antd";
import { FC, useCallback, useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { CloudUploadOutlined } from "@ant-design/icons";
import RetailProductInfo from "./RetailProductInfo";
import RetailShippingInfo from "./RetailShippingInfo";
import RetailReceiverInfo from "./RetailReceiverInfo";
import { useMutation } from "@tanstack/react-query";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import {
  // createOrder,
  createRetailOrderShipment,
} from "@/services/order/order.api";
// import { ORDER_TYPE } from "@/services/order/order.enum";
// import { toInternational } from "@/utils/string";
import { pick } from "lodash";
import { useGetOrderDetailQuery } from "@/hooks/order";
import PackageInfo from "./PackageInfo/PackageInfo";

type RestaurantOrderPageProps = IRetailOrderForm;

const RetailStoreOrder: FC<RestaurantOrderPageProps> = ({
  isCreate,
  isEdit,
  code,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const methods = useForm();

  const watchedValues = methods.watch();

  const { data: order } = useGetOrderDetailQuery(
    code as string,
    {
      storeSlug: store?.slug,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!code && isEdit && !!store?.slug,
    }
  );

  const createShipmentMutation = useMutation({
    mutationKey: ["create-shipment"],
    mutationFn: createRetailOrderShipment,
    onSuccess: () => {
      message.success("Create shipment successfully");
      window.location.href = `/${store?.slug}/orders/${code}`;
      return;
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Create shipment failed");
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      const amountOfItems = [];
      values?.packages?.forEach((packageItem: any) => {
        packageItem?.items?.forEach((item: any) => {
          amountOfItems.push(item);
        });
      });

      if (amountOfItems?.length < watchedValues?.products?.length) {
        message.error("Please add all products to the package");
        return;
      }

      values.orderCode = code;

      createShipmentMutation.mutate({
        payload: pick(values, [
          "packages",
          "shippingRateCode",
          "shippingQuote",
          "pickupSlotId",
          "shippingCourierId",
          "orderCode",
        ]),
        options: {
          storeSlug: store?.slug,
        },
      });
    },
    [code, createShipmentMutation, store?.slug, watchedValues?.products?.length]
  );

  useEffect(() => {
    if (!order) {
      return;
    }

    methods.setValue("products", order?.retail?.products || []);
    methods.setValue("shippingRateCode", order?.retail?.shippingRateCode);
    methods.setValue("country", order?.retail?.country);
    methods.setValue("buyer", order?.retail?.buyer);
    methods.setValue("shippingQuote", order?.retail?.shippingQuote);
  }, [methods, order]);

  return (
    <>
      <div className="container mx-auto">
        <div className="text-center">
          <span className="text-lg font-semibold ">
            {isEdit ? "Fulfill Item" : "Create Order"}
          </span>
        </div>

        <Divider />

        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} autoComplete="off">
            {/* <RetailOrderCustomerInfo isCreate={isCreate} isEdit={isEdit} /> */}

            <Divider />
            <RetailProductInfo products={order?.retail?.products} />

            <Divider />

            <PackageInfo isEdit name="packages" />
            {/* {watch?.directType && (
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
                  <Card
                    title={<div className="text-lg">Domestic delivery</div>}
                  >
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
            )} */}

            <Divider />

            <RetailShippingInfo />

            <Divider />

            {watchedValues?.shippingZone?.country === "AU" && (
              <>
                <RetailReceiverInfo isCreate={isCreate} isEdit={isEdit} />
                <Divider />
              </>
            )}

            <Button
              icon={<CloudUploadOutlined />}
              htmlType="submit"
              loading={createShipmentMutation?.isPending}
            >
              Create shipment
            </Button>
          </form>
        </FormProvider>
      </div>
    </>
  );
};

export default RetailStoreOrder;
