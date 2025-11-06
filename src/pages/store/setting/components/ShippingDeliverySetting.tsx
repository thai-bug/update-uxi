import { CurrentStoreState } from "@/services/store/store.state";
import { PlusCircleOutlined, ReloadOutlined } from "@ant-design/icons";
import { Button, Collapse, CollapseProps, Typography } from "antd";
import { useMemo, useRef, useState } from "react";
import { useRecoilValue } from "recoil";
import AddShippingZoneModal from "./ShippingDelivery/AddShippingZoneModal";
import ShippingZonesList from "./ShippingDelivery/ShippingZonesList";

const ShippingDeliverySetting = () => {
  const store = useRecoilValue(CurrentStoreState);

  const [openAddShippingZone, setOpenAddShippingZone] =
    useState<boolean>(false);

  const shippingZonesListRef = useRef<any>(null);

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    return [
      {
        key: "store-location",
        label: <Typography.Text strong>Fulfillment location</Typography.Text>,
        children: (
          <div className="grid gap-2">
            <Typography.Text>Store location</Typography.Text>{" "}
            <Typography.Text className="text-gray-400">
              {store?.address}
            </Typography.Text>
          </div>
        ),
      },
      {
        key: "shipping-zones",
        label: (
          <Typography.Text strong className="">
            Shipping zones
          </Typography.Text>
        ),
        children: <ShippingZonesList ref={shippingZonesListRef} />,
        extra: (
          <div className="flex gap-2 items-center">
            <Button
              size="small"
              icon={<PlusCircleOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                setOpenAddShippingZone(true);
              }}
            >
              Add shipping zone
            </Button>
            <Button
              size="small"
              icon={<ReloadOutlined />}
              loading={shippingZonesListRef?.current?.isLoading}
              onClick={(e) => {
                e.stopPropagation();
                shippingZonesListRef?.current?.refetch();
              }}
            />
          </div>
        ),
      },
    ];
  }, [store?.address]);

  return (
    <>
      <Collapse
        items={collapseItems}
        activeKey={["store-location", "shipping-zones"]}
      />

      <AddShippingZoneModal
        open={openAddShippingZone}
        onClose={() => setOpenAddShippingZone(false)}
        onSuccess={() => {
          setOpenAddShippingZone(false);
          shippingZonesListRef.current?.refetch();
        }}
      />
    </>
  );
};

export default ShippingDeliverySetting;
