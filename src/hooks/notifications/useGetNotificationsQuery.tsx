import { getNotifications } from "@/services/notifications/notification.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetNotificationsQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["notifications", queries],
    queryFn: () => getNotifications(queries),
  });
};
