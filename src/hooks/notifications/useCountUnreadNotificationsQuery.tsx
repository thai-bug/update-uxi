import { countUnreadNotifications } from "@/services/notifications/notification.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<number>>;

export const useCountUnreadNotificationsQuery = (
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["unread-notifications", queries],
    queryFn: () => countUnreadNotifications(queries),
  });
};
