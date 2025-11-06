import {
  useCountUnreadNotificationsQuery,
  useGetNotificationsQuery,
} from "@/hooks/notifications";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { BellOutlined } from "@ant-design/icons";
import { Badge, Button } from "antd";
import { FC } from "react";

interface NotificationsProps {
  storeSlug?: string;
}

const Notifications: FC<NotificationsProps> = ({ storeSlug }) => {
  const { data: store } = useGetStoreDetailQuery(storeSlug as string, {
    refetchOnWindowFocus: false,
    enabled: !!storeSlug,
  });

  const { data } = useGetNotificationsQuery({
    entityId: store?.id,
    entityType: "STORE",
  });

  const { data: totalUnread } = useCountUnreadNotificationsQuery({
    entityId: data?.id,
    entityType: "STORE",
  });

  return (
    <>
      <Badge count={totalUnread} size="small">
        <Button icon={<BellOutlined />} type="text" />
      </Badge>
    </>
  );
};

export default Notifications;
