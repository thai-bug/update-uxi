import { getUserDetail } from "@/services/user/user.api";
import { IUser } from "@/utils/models";
import { useQuery } from "@tanstack/react-query";

interface IProps {
  id?: string;
  enabled?: boolean;
  refetchOnWindowFocus?: boolean;
}

export const useGetUserDetailQuery = ({
  id,
  enabled = true,
  refetchOnWindowFocus = true,
}: IProps) => {
  const data = useQuery<{ data: IUser[]; total: number }>({
    queryKey: ["user-detail", id],
    queryFn: () => getUserDetail(id),
    enabled,
    refetchOnWindowFocus,
  });

  return data;
};
