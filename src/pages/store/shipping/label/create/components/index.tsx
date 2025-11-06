import { Button, Card, Divider, message } from "antd";
import { FC, useCallback, useEffect } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";

import PackageInfo from "./PackageInfo/PackageInfo";
import SenderInfo from "./SenderInfo/Sender";
import { IShippingOrderForm } from "@/services/order/order.type";
import ReceiverInfo from "./ReceiverInfo/Receiver";
import { useMutation } from "@tanstack/react-query";
import { CloudUploadOutlined } from "@ant-design/icons";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import { useNavigate } from "@tanstack/react-router";
import EUDomesticShipping from "./DomesticDelivery/EUDomesticDelivery";
import { createShippingLabel } from "@/services/shipping/shipping.api";
import ShippingLabelGeneralInfo from "./ShippingLabelGeneralInfo";
import { SHIPPING_PROVIDER } from "@/services/shipping/shipping.enum";

type ShippingLabelPageProps = IShippingOrderForm;

const ShippingLabelPage: FC<ShippingLabelPageProps> = ({
  isCreate = false,
  isEdit = false,
}) => {
  const navigate = useNavigate({ from: "/_authenticated/$slug/orders" });
  const store = useRecoilValue(CurrentStoreState);

  const methods = useForm();
  const watch = useWatch({ control: methods.control });

  const createLabelMutate = useMutation({
    mutationKey: ["create-label"],
    mutationFn: createShippingLabel,
    onSuccess: (result: any) => {
      message.success("Create label successfully");
      navigate({
        to: `/$slug/shipping/labels/${result?.code}`,
        replace: true,
      });
    },
    onError: () => {
      message.error("Create label failed");
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      // shipping.receiver = {
      //   ...shipping.receiver,
      //   directType: shipping.directType || "AU-AU",
      //   country: shipping.receiver?.country || "AU",
      // };

      // if (values?.directType === "EU-EU") {
      //   shipping.provider = SHIPPING_PROVIDER.EASY_SHIP;
      // } else {
      //   shipping.provider = SHIPPING_PROVIDER.SHIP_ENGINE;
      // }

      // const request = {
      //   shipping,
      //   storeId: order?.storeId || store?.id,
      //   storeSlug: order?.storeSlug || store?.slug,
      //   type: ORDER_TYPE.SHIPPING,
      //   paymentType: "CASH",
      //   code: order?.code,
      //   status: order?.status,
      // };

      values.shippingProvider = SHIPPING_PROVIDER.EASY_SHIP;

      if (isCreate) {
        createLabelMutate.mutate({
          data: values,
          options: {
            storeId: store?.id,
          },
        });

        return;
      }

      // editOrderMutate.mutate({
      //   code: order?.code as string,
      //   data: request,
      //   queries: {
      //     storeSlug: store?.slug,
      //   },
      // });
    },
    [createLabelMutate, isCreate, store?.id]
  );

  // useEffect(() => {
  //   if (!order?.shipping) {
  //     return;
  //   }

  //   methods.setValue("directType", order?.shipping?.directType);
  //   methods.setValue("sender", order?.shipping?.sender);
  //   methods.setValue("receiver", order?.shipping?.receiver);
  //   methods.setValue("rate", order?.shipping?.rate);
  //   methods.setValue("note", order?.shipping?.note);
  //   if (isCreate) {
  //     methods.setValue("packages", order?.shipping?.packages);
  //   } else if (isEdit) {
  //     methods.setValue(
  //       "packages",
  //       order?.shipping?.packages?.map((packageItem) => {
  //         return {
  //           ...packageItem,
  //           weight: convert(packageItem.weight).from("kg").to("g"),
  //           items: packageItem?.items?.map((item) => {
  //             return {
  //               ...item,
  //               weight:
  //                 convert(item?.weight).from("kg").to("g") ||
  //                 item?.model?.product?.weight,
  //             };
  //           }),
  //         };
  //       })
  //     );
  //   }
  // }, [isCreate, isEdit, methods, order?.shipping]);

  useEffect(() => {
    if (!store?.id) {
      return;
    }

    methods.setValue("storeId", store?.id);
  }, [methods, store?.id]);

  return (
    <div className="mx-auto container">
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} autoComplete="off">
          <ShippingLabelGeneralInfo isCreate={isCreate} isEdit={isEdit} />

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

              {watch?.directType === "EU-EU" && (
                <Card title={<div className="text-lg">Domestic delivery</div>}>
                  <div className="col-span-2">
                    <EUDomesticShipping
                      type="EU-EU"
                      isCreate={isCreate}
                      isEdit={isEdit}
                    />
                  </div>
                </Card>
              )}

              <Divider />
              {/* <OrderNote isCreate={isCreate} isEdit={isEdit} /> */}

              <Divider />
              {(isEdit || isCreate) && (
                <Button
                  icon={<CloudUploadOutlined />}
                  htmlType="submit"
                  loading={createLabelMutate.isPending}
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

export default ShippingLabelPage;
