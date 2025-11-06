import { getRoles } from "@/services/permission/permission.api";
import { IRole } from "@/services/permission/permission.type";
import { useQuery } from "@tanstack/react-query";

interface IProps {
  queries: any;
  enabled?: boolean;
  refetchOnWindowFocus?: boolean;
}

export const useGetRolesQuery = ({
  queries,
  enabled = true,
  refetchOnWindowFocus = true,
}: IProps) => {
  const data = useQuery<{ data: IRole[]; total: number }>({
    queryKey: ["roles", queries],
    queryFn: () => getRoles(queries),
    enabled,
    refetchOnWindowFocus,
  });

  return data;
};
