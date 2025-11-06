import { getUserPermissions } from "@/services/auth/auth.api";
import {
  IGroup,
  IPermission,
  IRole,
} from "@/services/permission/permission.type";
import { useQuery } from "@tanstack/react-query";

export const useGetUserPermissionsQuery = () => {
  const data = useQuery<{
    role: IRole;
    groups: IGroup[];
    permissions: IPermission[];
  }>({
    queryKey: ["user-permissions"],
    queryFn: getUserPermissions,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  return data;
};
