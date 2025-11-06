import { getUsers } from "@/services/user/user.api";
import { IUser } from "@/utils/models";
import { useQuery } from "@tanstack/react-query";

interface IProps {
  queries: any;
  enabled?: boolean;
  refetchOnWindowFocus?: boolean;
}

export const useGetUsersQuery = ({
  queries,
  enabled = true,
  refetchOnWindowFocus = true,
}: IProps) => {
  const data = useQuery<{ data: IUser[]; total: number }>({
    queryKey: ["users", queries],
    queryFn: () => getUsers(queries),
    enabled,
    refetchOnWindowFocus,
  });

  return data;
};
