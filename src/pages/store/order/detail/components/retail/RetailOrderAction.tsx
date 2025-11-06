import { createRetailOrderShipment } from "@/services/order/order.api";
import { IOrder } from "@/services/order/order.type";
import { RETAIL_STATUS } from "@/utils/enums";
import { CheckCircleOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Button, message, Select, Typography } from "antd";
import { FC, useEffect, useMemo, useState } from "react";
import AUDomesticShipping from "./AUDomesticShipping";
import { get } from "lodash";
import { useGetShippingCourierPickupSlotsQuery } from "@/hooks/shipping";

interface RetailOrderActionProps {
  order?: IOrder;
}

const RetailOrderAction: FC<RetailOrderActionProps> = ({ order }) => {
  const navigate = useNavigate({
    from: "/_authenticated/$slug/orders/",
  });

  const [shippingQuote, setShippingQuote] = useState<any>(null);
  const [pickupSlot, setPickupSlot] = useState<any>(null);

  const {
    data: shippingCourierPickupSlots,
    isLoading: isLoadingShippingCourier,
  } = useGetShippingCourierPickupSlotsQuery(shippingQuote?.service_id, {
    refetchOnWindowFocus: false,
    enabled: !!shippingQuote?.service_id,
  });

  const retailInfo = useMemo(() => {
    return get(order, "retail");
  }, [order]);

  const createShipmentMutation = useMutation({
    mutationKey: ["create-shipment"],
    mutationFn: createRetailOrderShipment,
    onSuccess: () => {
      message.success("Create shipment successfully");
      navigate({
        to: "/$slug/orders/$code",
      });
      return;
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Create shipment failed");
    },
  });

  useEffect(() => {
    if (!retailInfo?.shippingQuote) {
      return;
    }

    setShippingQuote(retailInfo?.shippingQuote);
  }, [retailInfo?.shippingQuote]);

  switch (retailInfo?.status) {
    case RETAIL_STATUS.PREPARING:
      return (
        <div className="grid gap-2">
          {retailInfo?.shippingRate?.shippingZone?.type === "LOCAL" && (
            <>
              <AUDomesticShipping
                destination={{
                  name: retailInfo?.buyer?.name,
                  address: retailInfo?.buyer?.address,
                  state: retailInfo?.buyer?.state,
                  suburb: retailInfo?.buyer?.suburb,
                  postalCode: retailInfo?.buyer?.postalCode,
                  country: retailInfo?.buyer?.country,
                }}
                origin={{
                  name: retailInfo?.retailer?.name,
                  address: retailInfo?.retailer?.address,
                  state: retailInfo?.retailer?.state,
                  suburb: retailInfo?.retailer?.suburb,
                  postalCode: retailInfo?.retailer?.postalCode,
                  country: retailInfo?.retailer?.country,
                }}
                products={retailInfo?.products || []}
                provider={retailInfo?.shippingRate?.shippingProvider}
                onChange={(e) => {
                  setPickupSlot(null);
                  setShippingQuote(e);
                }}
                shippingQuote={shippingQuote}
              />

              <div className="flex flex-col gap-1">
                <Typography.Text strong>Pickup slot:</Typography.Text>
                <Select
                  value={pickupSlot?.pickupSlotId}
                  disabled={!shippingQuote?.service_id}
                  options={shippingCourierPickupSlots?.map(
                    (pickupSlot: any) => {
                      return {
                        ...pickupSlot,
                        value: pickupSlot.id,
                        label: `${pickupSlot.date} | ${pickupSlot.fromTime}-${pickupSlot.toTime} `,
                      };
                    }
                  )}
                  loading={isLoadingShippingCourier}
                  onChange={(_, options: any) => {
                    setPickupSlot({
                      pickupSlotId: options?.id,
                      pickupSlotDate: options?.date,
                      pickupSlotFromTime: options?.fromTime,
                      pickupSlotToTime: options?.toTime,
                      shippingCourierId: shippingQuote?.courier_id,
                    });
                  }}
                  placeholder="Select pickup"
                />
              </div>
            </>
          )}

          <div>
            <Button
              color={"orange"}
              variant="outlined"
              icon={<CheckCircleOutlined />}
              onClick={() => {
                if (
                  retailInfo?.shippingRate?.shippingZone?.type === "LOCAL" &&
                  !shippingQuote
                ) {
                  message.error("Please select shipping quote fees");

                  return;
                }

                createShipmentMutation.mutate({
                  payload: {
                    ...pickupSlot,
                    shippingQuote,
                    code: order?.code as string,
                  },
                  options: {
                    storeId:
                      (order?.storeId as string) ||
                      (order?.slug as string) ||
                      order?.storeSlug,
                  },
                });
              }}
              loading={createShipmentMutation.isPending}
            >
              Package done
            </Button>
          </div>
        </div>
      );

    default:
      return <></>;
  }
};

export default RetailOrderAction;
