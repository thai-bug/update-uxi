import { useGetShippingZonesQuery } from "@/hooks/shipping";
import { CurrentStoreState } from "@/services/store/store.state";
import {
  Button,
  Collapse,
  CollapseProps,
  Pagination,
  Skeleton,
  Tag,
  Typography,
} from "antd";
import {
  forwardRef,
  Ref,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRecoilValue } from "recoil";
import ShippingZoneItem from "./ShippingZoneItem";
import { capitalize } from "lodash";
import NoDataComponent from "@/components/helpers/NoData";
import { ReloadOutlined } from "@ant-design/icons";

const ShippingZonesList = (_?: any, ref?: Ref<any>) => {
  const store = useRecoilValue(CurrentStoreState);
  const shippingZoneItemRef = useRef<any>(null);

  const [queries, setQueries] = useState<any>({
    page: 1,
    limit: 5,
  });

  const {
    data: shippingZones,
    isLoading: isLoadingShippingZones,
    isRefetching: isRefetchingShippingZones,
    isFetching: isFetchingShippingZones,
    refetch,
  } = useGetShippingZonesQuery(
    {
      ...queries,
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const collapseItem: CollapseProps["items"] = useMemo(() => {
    return shippingZones?.data.map((zone) => ({
      key: zone.id,
      label: (
        <div className="grid gap-1 place-items-start">
          <Typography.Text strong>{zone.name}</Typography.Text>
          <div>
            <Tag color={zone?.type === "LOCAL" ? "blue" : "green"}>
              {capitalize(zone?.type)}
            </Tag>
          </div>
        </div>
      ),
      children: <ShippingZoneItem data={zone} ref={shippingZoneItemRef} />,
      extra: (
        <div className="flex gap-2 items-center">
          <Button
            size="small"
            icon={<ReloadOutlined />}
            loading={shippingZoneItemRef?.current?.isLoading}
            onClick={(e) => {
              e.stopPropagation();
              shippingZoneItemRef?.current?.refetch();
            }}
          />
        </div>
      ),
    }));
  }, [shippingZones?.data]);

  const activeKeys = useMemo(() => {
    return shippingZones?.data?.map((zone) => zone.id);
  }, [shippingZones?.data]);

  useImperativeHandle(ref, () => ({
    refetch: () => {
      refetch();
    },
    isLoading:
      isLoadingShippingZones ||
      isFetchingShippingZones ||
      isRefetchingShippingZones,
  }));

  if (isLoadingShippingZones) {
    return <Skeleton active />;
  }

  return (
    <>
      {!shippingZones?.data?.length ? (
        <NoDataComponent />
      ) : (
        <>
          <Collapse items={collapseItem} activeKey={activeKeys} />

          <br />

          <Pagination
            size="small"
            current={queries.page}
            pageSize={queries.limit}
            total={shippingZones?.total}
            onChange={(page, limit) =>
              setQueries((prev: any) => ({ ...prev, page, limit }))
            }
          />

          <Button
            className="hidden"
            hidden
            ref={ref}
            onClick={() => refetch()}
            disabled={
              isFetchingShippingZones ||
              isRefetchingShippingZones ||
              isLoadingShippingZones
            }
          />
        </>
      )}
    </>
  );
};

export default forwardRef(ShippingZonesList);
