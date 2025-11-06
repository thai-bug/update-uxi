import { getPermissions } from "@/services/permission/permission.api";
import { IPermission } from "@/services/permission/permission.type";
import { useQuery } from "@tanstack/react-query";

interface IProps {
  queries: any;
  enabled?: boolean;
  refetchOnWindowFocus?: boolean;
}

export const useGetPermissionsQuery = ({
  queries,
  enabled = true,
  refetchOnWindowFocus = true,
}: IProps) => {
  const data = useQuery<{ data: IPermission[]; total: number }>({
    queryKey: ["permissions", queries],
    queryFn: () => getPermissions(queries),
    enabled,
    refetchOnWindowFocus,
  });

  return data;
};
